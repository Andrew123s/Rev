import '@fontsource/archivo/400.css';
import '@fontsource/archivo/600.css';
import '@fontsource/archivo-black/400.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import './style.css';

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Poly, W, ribbon, placeMatrix } from './geometry.js';
import { sectionSVG } from './section.js';

// ---------------------------------------------------------------- palette
const C = {
  ink: 0x10231c, blue: 0x2a6fdb, moss: 0x3f8f4e, sand: 0xd9b98c, signal: 0xff6b35, paper: 0xf4efe6,
  asphalt: 0x4a4d50, asphaltNew: 0x3f4245, paving: 0xb9b2a6, cobble: 0x8d877d, kerb: 0xd6d1c7,
  soil: 0x5b4632, ground: 0xd2cbbd, wood: 0xa0703f, water: 0x3f86e0,
};
const ZONE = { ped: 0xf2c14e, park: 0x8e7cc3, car: 0x6c7a89, green: 0x3f8f4e, nopark: 0x9aa5b1 };
const SHORT = { ped: 'sidewalk', park: 'parking lane', car: 'carriageway', green: 'sponge strip', nopark: 'kerb lane (no parking)' };

const isMobile = matchMedia('(max-width: 760px)').matches || /Mobi|Android/i.test(navigator.userAgent);

// ---------------------------------------------------------------- renderer & scene
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.75 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.localClippingEnabled = true;

const labelRenderer = new CSS2DRenderer({ element: document.getElementById('labels') });

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe9e3d6);
scene.fog = new THREE.Fog(0xe9e3d6, 380, 900);

const camera = new THREE.PerspectiveCamera(45, 1, 0.3, 3000);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.495;
controls.minDistance = 4;
controls.maxDistance = 700;
controls.screenSpacePanning = true;

scene.add(new THREE.HemisphereLight(0xfff6e5, 0x6b6250, 1.15));
const sun = new THREE.DirectionalLight(0xfff1d8, 2.3);
sun.position.set(-160, 260, 120);
sun.castShadow = true;
sun.shadow.mapSize.set(isMobile ? 2048 : 4096, isMobile ? 2048 : 4096);
const sc = sun.shadow.camera;
sc.left = -260; sc.right = 260; sc.top = 260; sc.bottom = -260; sc.near = 50; sc.far = 700;
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.6;
scene.add(sun, sun.target);

// clipping plane for the section cut (parked far away when off)
const cutPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), 1e6);
const clip = [cutPlane];

const mats = {};
function mat(key, color, extra = {}) {
  if (!mats[key]) {
    mats[key] = new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, clippingPlanes: clip, side: THREE.DoubleSide, ...extra });
    mats[key].userData.base = color;
  }
  return mats[key];
}

// ---------------------------------------------------------------- facade texture
function facadeTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#e6d3b0'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = 'rgba(120,90,50,0.10)'; g.fillRect(0, 118, 128, 10); // string course
  g.fillStyle = '#4b5966'; g.fillRect(38, 26, 52, 70);               // window
  g.fillStyle = '#f3ead8'; g.fillRect(34, 22, 60, 5); g.fillRect(36, 96, 56, 6); // lintel, sill
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(62, 26, 4, 70);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / 3.6, 1 / 3.5);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function textTexture(draw, w = 256, h = 256) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// seeded random so the scene is identical on every load
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---------------------------------------------------------------- state
const state = {
  mode: 'proposed',
  layers: { trees: true, sponge: true, underground: false, cars: true, bikes: true, agents: true, zones: false, labels: true, rain: false, buildings: true },
};
const params = new URLSearchParams(location.search);
if (['existing', 'pilot', 'proposed'].includes(params.get('mode'))) state.mode = params.get('mode');

let M, segs, totalLen;
const modeGroups = {};
const clickables = [];
const laneLabelObjs = [];
const laneAnchor = new THREE.Vector3();

// ---------------------------------------------------------------- load
fetch('/data/hospitalstrasse_model.json')
  .then((r) => r.json())
  .then((data) => { M = data; build(); })
  .catch((e) => {
    document.getElementById('loading').innerHTML = 'Could not load model data. ' + e.message;
  });

function lanesFor(seg, mode) {
  const S = M.sections;
  let sec = mode === 'proposed' ? S.A_proposed : mode === 'pilot' && seg.key === 'S3' ? S.A_pilot : S.A_existing;
  sec = sec.map((l) => ({ ...l }));
  if (seg.key === 'S1' && sec[1].use === 'park') {
    sec[1] = { label: 'Kerb lane, no parking (OSM: parking:left = no)', width: 2.0, use: 'nopark' };
  }
  const total = sec.reduce((a, l) => a + l.width, 0);
  const delta = seg.L + seg.R - total; // fit to OSM-derived facade-to-facade width
  sec[0].width += delta / 2;
  sec[sec.length - 1].width += delta / 2;
  let cur = seg.L;
  return sec.map((l, i) => {
    const o = { ...l, i, b: cur, a: cur - l.width };
    cur -= l.width;
    return o;
  });
}

function usable(seg) {
  const A = M.parking.assumptions;
  let u0 = A.junction_clear_m, u1 = seg.poly.length - A.junction_clear_m;
  if (seg.key === 'S2') u1 -= A.tram_zone_m;
  if (seg.key === 'S3') u0 += A.tram_zone_m;
  return [u0, u1];
}

function build() {
  const ids = ['1174890399', '4269483', '1175762034'];
  let s0 = 0;
  segs = ids.map((id, k) => {
    const info = M.segments[k];
    const poly = new Poly(M.segment_lines[id]);
    const seg = { key: 'S' + (k + 1), id, info, poly, L: info.left_median_m, R: info.right_median_m, s0 };
    s0 += poly.length;
    return seg;
  });
  totalLen = s0;

  buildContext();
  for (const mode of ['existing', 'pilot', 'proposed']) buildMode(mode);
  buildLandmarkLabels();
  buildRain();
  buildAgents();
  wireUI();
  setMode(state.mode);
  applyLayers();
  setView('overview', true);
  resize();
  document.getElementById('loading').remove();
  renderer.setAnimationLoop(tick);
}

// ---------------------------------------------------------------- context: ground, buildings, tram
const contextGroup = new THREE.Group();
const buildingGroup = new THREE.Group();
let groundMesh;
scene.add(contextGroup, buildingGroup);

function buildContext() {
  groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), mat('ground', C.ground, { side: THREE.FrontSide, transparent: true, clippingPlanes: [] }));
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(30, -0.03, 0);
  groundMesh.receiveShadow = true;
  contextGroup.add(groundMesh);

  const facade = facadeTexture();
  const facadeMat = new THREE.MeshStandardMaterial({ map: facade, roughness: 0.92, clippingPlanes: clip, side: THREE.DoubleSide });
  const facadeMatHosp = new THREE.MeshStandardMaterial({ map: facade, color: 0xfff4e0, roughness: 0.9, clippingPlanes: clip, side: THREE.DoubleSide });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x8c5a48, roughness: 0.85, clippingPlanes: clip, side: THREE.DoubleSide });

  for (const b of M.buildings) {
    const shape = new THREE.Shape(b.poly.map(([x, y]) => new THREE.Vector2(x, y)));
    const h = (b.levels || 4) * 3.5 + 1.2;
    const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2); // extrude along +Y, plan y -> world -Z
    const hosp = b.street === 'Hospitalstraße';
    const m = new THREE.Mesh(geo, [roofMat, hosp ? facadeMatHosp : facadeMat]);
    m.castShadow = true;
    m.receiveShadow = true;
    const addr = b.street ? `${b.street} ${b.no || ''}`.trim() : 'Building (no address in OSM)';
    m.userData.info = {
      title: addr,
      status: 'data',
      body: `${b.levels} storeys in OpenStreetMap, shown ${h.toFixed(1)} m high (levels × 3.5 m, an assumption). ` +
        (b.heritage ? `Tagged as a heritage building in OSM (heritage=${b.heritage}). Listing status to confirm in the Saxon monument list; any change to the street in front of a monument needs a permit under §12 SächsDSchG.` : 'No heritage tag in OSM.'),
    };
    clickables.push(m);
    buildingGroup.add(m);
  }

  // tram tracks (metre gauge)
  const railMat = new THREE.MeshStandardMaterial({ color: 0x8a8f94, metalness: 0.6, roughness: 0.4, clippingPlanes: clip });
  for (const line of M.tram) {
    const p = new Poly(line);
    for (const off of [-0.5, 0.5]) {
      const g = ribbon(p, 0, p.length, off - 0.04, off + 0.04, 0.06);
      contextGroup.add(new THREE.Mesh(g, railMat));
    }
    const bed = new THREE.Mesh(ribbon(p, 0, p.length, -1.1, 1.1, 0.025), mat('trambed', 0x6f6a62));
    bed.receiveShadow = true;
    contextGroup.add(bed);
  }
}

// ---------------------------------------------------------------- per-mode street
function buildMode(mode) {
  const G = new THREE.Group();
  const L = {};
  for (const k of ['surface', 'trees', 'sponge', 'underground', 'cars', 'bikes', 'labels', 'gutter']) {
    L[k] = new THREE.Group();
    G.add(L[k]);
  }
  G.userData.layers = L;
  modeGroups[mode] = G;
  scene.add(G);

  const stallPos = []; // {seg, s, o}
  const treePos = [];
  const beds = [];     // {seg, s0, s1, a, b}
  const pilotZones = [];
  const bikeStands = [];
  const A = M.parking.assumptions;
  const lay = M.parking.layout;

  for (const seg of segs) {
    const lanes = lanesFor(seg, mode);
    seg[mode] = lanes;
    const len = seg.poly.length;

    // surfaces
    for (const lane of lanes) {
      const h = lane.use === 'ped' ? 0.14 : 0;
      const col = lane.use === 'ped' ? C.paving : lane.use === 'car' ? (mode === 'proposed' ? C.asphaltNew : C.asphalt) : C.cobble;
      const key = `${lane.use}-${mode === 'proposed' && lane.use === 'car' ? 'new' : 'old'}`;
      const m = new THREE.Mesh(ribbon(seg.poly, 0, len, lane.a, lane.b, h, h > 0 ? 0 : h), mat('lane-' + key, col, { transparent: true }));
      m.receiveShadow = true;
      m.userData.zone = lane.use;
      m.userData.info = laneInfo(seg, lane, mode);
      clickables.push(m);
      L.surface.add(m);
      if (lane.use === 'ped') {
        const kerbO = lane.i === 0 ? lane.a : lane.b; // kerb stone on the carriageway side
        const kerb = new THREE.Mesh(ribbon(seg.poly, 0, len, kerbO - 0.15, kerbO + 0.15, 0.145, 0), mat('kerb', C.kerb));
        kerb.receiveShadow = true;
        L.surface.add(kerb);
        // gutter water during rain (today's drainage: kerb gutter to gully to combined sewer)
        const gIn = lane.i === 0 ? kerbO - 0.15 : kerbO + 0.15;
        const gw = new THREE.Mesh(ribbon(seg.poly, 0, len, Math.min(gIn, gIn + (lane.i === 0 ? -0.45 : 0.45)), Math.max(gIn, gIn + (lane.i === 0 ? -0.45 : 0.45)), 0.012),
          mat('gutter', C.water, { transparent: true, opacity: 0.55, roughness: 0.1 }));
        L.gutter.add(gw);
      }
    }

    // parking + green layout
    const [u0, u1] = usable(seg);
    const right = lanes[3], left = lanes[1];
    const rc = (right.a + right.b) / 2, lc = (left.a + left.b) / 2;
    const nR = lay.stalls_per_side[seg.key];
    for (let i = 0; i < nR; i++) stallPos.push({ seg, s: u0 + (u1 - u0) / nR * (i + 0.5), o: rc });

    const leftUse = left.use;
    if (leftUse === 'park') {
      for (let i = 0; i < nR; i++) stallPos.push({ seg, s: u0 + (u1 - u0) / nR * (i + 0.5), o: lc });
    } else if (leftUse === 'green' && seg.key !== 'S1') {
      const m = lay.modules[seg.key];
      const slot = (u1 - u0) / m;
      for (let i = 0; i < m; i++) {
        const st = u0 + slot * i + (slot - A.module_m) / 2;
        const z0 = st, z1 = st + 6.6;
        if (mode === 'proposed') {
          beds.push({ seg, s0: z0, s1: z1, a: left.a, b: left.b });
          treePos.push({ seg, s: z0 + 2.2, o: lc });
        } else {
          pilotZones.push({ seg, s0: z0, s1: z1, o: lc, i });
        }
        stallPos.push({ seg, s: z1 + A.stall_m / 2, o: lc });
        stallPos.push({ seg, s: z1 + A.stall_m * 1.5, o: lc });
      }
      if (mode === 'proposed') {
        // bike stands in the junction clearance zones at the non-tram end
        const sEnd = seg.key === 'S2' ? 0.6 : len - 4.4;
        for (let k = 0; k < 4; k++) bikeStands.push({ seg, s: sEnd + k * 1.0, o: lc });
      }
    } else if (leftUse === 'green' && seg.key === 'S1') {
      // continuous sponge strip where no parking exists today
      const gaps = [u0 + (u1 - u0) / 3, u0 + 2 * (u1 - u0) / 3];
      const cuts = [u0, gaps[0] - 0.75, gaps[0] + 0.75, gaps[1] - 0.75, gaps[1] + 0.75, u1];
      for (let k = 0; k < cuts.length; k += 2) beds.push({ seg, s0: cuts[k], s1: cuts[k + 1], a: left.a, b: left.b });
      const n = lay.trees_S1;
      for (let i = 0; i < n; i++) {
        let s = u0 + (u1 - u0) / n * (i + 0.5);
        for (const g of gaps) if (Math.abs(s - g) < 1.6) s += 2.4;
        treePos.push({ seg, s, o: lc });
      }
      for (const sEnd of [0.6, len - 4.4]) for (let k = 0; k < 4; k++) bikeStands.push({ seg, s: sEnd + k * 1.0, o: lc });
    }

    // painted bike pictograms on the new carriageway (bicycle-street option)
    if (mode === 'proposed') {
      const car = lanes[2];
      for (let s = 20; s < len - 10; s += 45) {
        for (const dir of [1, -1]) {
          const o = (car.a + car.b) / 2 + (dir > 0 ? -1 : 1) * car.width / 4;
          const m = new THREE.Mesh(bikeSymbolGeo(), bikeSymbolMat());
          m.applyMatrix4(placeMatrix(seg.poly, s + (dir > 0 ? 0 : 6), o, 0.015, 1, dir > 0 ? 0 : Math.PI));
          L.surface.add(m);
        }
      }
    }
  }

  // cars (instanced): one per stall = estimated capacity, not counted occupancy
  const carGeo = makeCarGeo();
  const cars = new THREE.InstancedMesh(carGeo, new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.1, vertexColors: true, clippingPlanes: clip }), stallPos.length);
  const carCols = [0x4a5258, 0xc9ccd0, 0x8a96a0, 0xa83a32, 0x2f5f9a, 0xf0eee9, 0x6b7f68, 0x7a7168, 0xe8e2d0, 0x9aa3ab];
  stallPos.forEach((p, i) => {
    cars.setMatrixAt(i, placeMatrix(p.seg.poly, p.s, p.o, 0, 1, rnd() < 0.5 ? 0 : Math.PI));
    cars.setColorAt(i, new THREE.Color(carCols[Math.floor(rnd() * carCols.length)]));
  });
  cars.castShadow = true;
  cars.userData.info = {
    title: `Parking: ${stallPos.length} spaces in this scenario`,
    status: mode === 'existing' ? 'assump' : 'prop',
    body: `Today: paid parking on both sides (Mon to Sat 9:00 to 19:00, max. 4 h, residents exempt; OSM tags). Capacity is our estimate: usable kerb length minus 5 m junction clearance (StVO §12), minus 10 % for gates and driveways and 15 m per side at the tram crossing, divided by 5.7 m per stall. Each space is shown with a car; real occupancy has not been counted yet (planned survey).`,
  };
  clickables.push(cars);
  L.cars.add(cars);
  G.userData.counts = { parking: stallPos.length, trees: treePos.length, stands: 0 };
  // stall markings
  const markGeo = new THREE.PlaneGeometry(0.08, 2.0).rotateX(-Math.PI / 2);
  const marks = new THREE.InstancedMesh(markGeo, mat('mark', 0xf1efe9), stallPos.length);
  stallPos.forEach((p, i) => marks.setMatrixAt(i, placeMatrix(p.seg.poly, p.s - M.parking.assumptions.stall_m / 2, p.o, 0.012)));
  L.surface.add(marks);

  // sponge beds: kerb ring, soil, planting, water, underground volume
  const soilMat = mat('soil', C.soil);
  const plantGeo = new THREE.IcosahedronGeometry(0.32, 0);
  const plantMat = new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true, clippingPlanes: clip });
  const plantSpots = [];
  for (const bd of beds) {
    const { seg, s0, s1, a, b } = bd;
    const k = 0.14;
    const parts = [
      ribbon(seg.poly, s0, s1, a, a + k, 0.16, 0), ribbon(seg.poly, s0, s1, b - k, b, 0.16, 0),
      ribbon(seg.poly, s0, s0 + k, a, b, 0.16, 0), ribbon(seg.poly, s1 - k, s1, a, b, 0.16, 0),
    ];
    for (const g of parts) L.sponge.add(new THREE.Mesh(g, mat('kerb', C.kerb)));
    const soil = new THREE.Mesh(ribbon(seg.poly, s0 + k, s1 - k, a + k, b - k, 0.04), soilMat);
    soil.receiveShadow = true;
    const len = s1 - s0;
    soil.userData.info = {
      title: seg.key === 'S1' ? 'Continuous sponge strip (S1)' : 'Sponge module: tree pit and rain garden',
      status: 'prop',
      body: `Planted, slightly sunken bed ${len.toFixed(1)} m × ${(b - a).toFixed(2)} m. Rainwater from the carriageway and sidewalk enters through kerb openings, soaks into the bed and the structural soil below, and only overflows to the sewer in heavy rain. Below ground: tree pit with at least 12 m³ root space (FLL guidance), here about ${(len * (b - a + 1.2) * 1.5).toFixed(0)} m³ by extending under the sidewalk (Stockholm method). Exact build-up depends on the utility survey (cables, pipes).`,
    };
    clickables.push(soil);
    L.sponge.add(soil);
    const water = new THREE.Mesh(ribbon(seg.poly, s0 + k, s1 - k, a + k, b - k, 0.05), mat('pond', C.water, { transparent: true, opacity: 0.0, roughness: 0.05 }));
    water.userData.pond = true;
    L.sponge.add(water);
    for (let s = s0 + 0.5; s < s1 - 0.4; s += 0.55) {
      for (const f of [0.28, 0.5, 0.72]) {
        if (rnd() < 0.72) plantSpots.push({ seg, s: s + rnd() * 0.3, o: a + (b - a) * f + (rnd() - 0.5) * 0.2, sc: 0.6 + rnd() * 0.7 });
      }
    }
    // underground sponge volume (X-ray)
    const ug = new THREE.Mesh(ribbon(seg.poly, s0, s1, a, b + 1.2, -0.12, -1.6),
      mat('ug', 0x6fb3ff, { transparent: true, opacity: 0.35, depthWrite: false }));
    ug.userData.info = soil.userData.info;
    clickables.push(ug);
    L.underground.add(ug);
  }
  if (plantSpots.length) {
    const plants = new THREE.InstancedMesh(plantGeo, plantMat, plantSpots.length);
    const pc = [0x4f8a3c, 0x6c9a3f, 0x8aa856, 0x3f7a4a, 0xa3a14e];
    plantSpots.forEach((p, i) => {
      plants.setMatrixAt(i, placeMatrix(p.seg.poly, p.s, p.o, 0.12, new THREE.Vector3(p.sc, p.sc * (0.8 + rnd()), p.sc)));
      plants.setColorAt(i, new THREE.Color(pc[Math.floor(rnd() * pc.length)]));
    });
    plants.castShadow = true;
    L.sponge.add(plants);
  }

  // trees
  if (treePos.length) {
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.16, 3.0, 7).translate(0, 1.5, 0), mat('trunk', 0x5a4636), treePos.length);
    const crownGeo = new THREE.IcosahedronGeometry(1.9, 1).scale(1, 1.2, 1).translate(0, 4.6, 0);
    const crown = new THREE.InstancedMesh(crownGeo, new THREE.MeshStandardMaterial({ roughness: 0.85, flatShading: true, clippingPlanes: clip }), treePos.length);
    treePos.forEach((p, i) => {
      const s = 0.85 + rnd() * 0.3;
      const m = placeMatrix(p.seg.poly, p.s, p.o, 0.04, s, rnd() * 6);
      trunk.setMatrixAt(i, m);
      crown.setMatrixAt(i, m);
      crown.setColorAt(i, new THREE.Color().setHSL(0.27 + rnd() * 0.05, 0.42, 0.33 + rnd() * 0.08));
    });
    trunk.castShadow = crown.castShadow = true;
    crown.userData.info = {
      title: `New street trees: ${treePos.length}`,
      status: 'prop',
      body: 'Today OpenStreetMap shows no street trees on Hospitalstraße. Proposed: medium-sized, climate-tolerant species (to choose with the city\'s green space office, e.g. from the GALK street tree list) in the sponge strip, about 6 to 8 m tall when shown. Shade on sidewalks and facades reduces heat stress; canopy evaporates stored water. Positions avoid the 3 m fire access and the tram clearance; aerial-ladder set-up areas must stay free of trees, to agree with the fire brigade.',
    };
    clickables.push(crown);
    L.trees.add(trunk, crown);
  }

  // pilot elements: movable planters, benches, bike corrals in the S3 parking lane
  if (pilotZones.length) {
    const planterGeo = new THREE.BoxGeometry(1.8, 0.8, 0.9).translate(0, 0.4, 0);
    const foliageGeo = new THREE.IcosahedronGeometry(0.55, 0).scale(1.4, 0.8, 0.7).translate(0, 1.0, 0);
    const benchGeo = mergeGeometries([new THREE.BoxGeometry(1.8, 0.08, 0.45).translate(0, 0.45, 0), new THREE.BoxGeometry(1.6, 0.42, 0.3).translate(0, 0.21, 0)]);
    const planterM = [], foliageM = [], benchM = [];
    for (const z of pilotZones) {
      const mid = (z.s0 + z.s1) / 2;
      if (z.i % 2 === 0) {
        planterM.push(placeMatrix(z.seg.poly, z.s0 + 1.1, z.o)); planterM.push(placeMatrix(z.seg.poly, z.s1 - 1.1, z.o));
        benchM.push(placeMatrix(z.seg.poly, mid, z.o + 0.2));
      } else {
        planterM.push(placeMatrix(z.seg.poly, z.s0 + 1.1, z.o));
        for (let k = 0; k < 4; k++) bikeStands.push({ seg: z.seg, s: z.s0 + 2.6 + k * 0.95, o: z.o });
      }
    }
    planterM.forEach((m) => foliageM.push(m));
    const planters = inst(planterGeo, mat('wood', C.wood), planterM);
    const foliage = inst(foliageGeo, new THREE.MeshStandardMaterial({ color: 0x5d8f3e, flatShading: true, roughness: 0.9, clippingPlanes: clip }), foliageM);
    const benches = inst(benchGeo, mat('wood2', 0x8a5a2b), benchM);
    planters.userData.info = {
      title: 'Pilot 2027: movable planters and benches',
      status: 'prop',
      body: 'Tactical first step on the S3 block (Salomonstraße to Jakobstraße): the future tree-pit positions are marked with movable planters, benches and bike corrals for 6 to 12 months. No construction, fully reversible, needs a special use permit for public space (Sondernutzung) and a traffic order, not a building permit. We count parking occupancy, pedestrians and opinions before, during and after.',
    };
    clickables.push(planters, benches);
    L.trees.add(planters, foliage, benches);
  }

  if (bikeStands.length) {
    const standGeo = new THREE.TorusGeometry(0.4, 0.03, 6, 16, Math.PI).scale(1, 2, 1);
    const stands = inst(standGeo, new THREE.MeshStandardMaterial({ color: 0x9aa0a6, metalness: 0.7, roughness: 0.3, clippingPlanes: clip }), bikeStands.map((p) => placeMatrix(p.seg.poly, p.s, p.o, 0, 1, Math.PI / 2)));
    stands.userData.info = {
      title: `Bike parking: ${bikeStands.length} stands (${bikeStands.length * 2} bikes)`,
      status: 'prop',
      body: 'No public bike stands are mapped on Hospitalstraße today. Stands go into the 5 m junction zones where cars may not park anyway (StVO §12), which also keeps sight lines open at crossings.',
    };
    clickables.push(stands);
    L.bikes.add(stands);
    G.userData.counts.stands = bikeStands.length;
  }

  // lane labels at a station in S2
  const seg2 = segs[1];
  const sLab = 110;
  for (const lane of seg2[mode]) {
    const div = document.createElement('div');
    div.className = 'lane-label zone-' + lane.use;
    div.innerHTML = `<b>${lane.width.toFixed(2)} m</b><span>${mode === 'pilot' && lane.use === 'green' ? 'pilot: planters' : SHORT[lane.use]}</span>`;
    const p = seg2.poly.at(sLab + lane.i * 7);
    const o = (lane.a + lane.b) / 2;
    const obj = new CSS2DObject(div);
    obj.position.copy(W(p.x + p.nx * o, p.y + p.ny * o, lane.use === 'ped' ? 2.2 : 1.6));
    L.labels.add(obj);
    laneLabelObjs.push(obj);
    laneAnchor.copy(obj.position).setY(0);
  }
}

function inst(geo, material, matrices) {
  const m = new THREE.InstancedMesh(geo, material, Math.max(1, matrices.length));
  matrices.forEach((mx, i) => m.setMatrixAt(i, mx));
  m.count = matrices.length;
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

let _bikeGeo, _bikeMat;
function bikeSymbolGeo() { return _bikeGeo || (_bikeGeo = new THREE.PlaneGeometry(1.6, 1.0).rotateX(-Math.PI / 2)); }
function bikeSymbolMat() {
  if (_bikeMat) return _bikeMat;
  const t = textTexture((g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(245,245,240,0.92)'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.arc(62, 92, 30, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(194, 92, 30, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(62, 92); g.lineTo(108, 44); g.lineTo(160, 44); g.lineTo(194, 92); g.moveTo(108, 44); g.lineTo(128, 92); g.lineTo(62, 92);
    g.moveTo(160, 44); g.lineTo(150, 26); g.moveTo(100, 30); g.lineTo(118, 30); g.stroke();
  }, 256, 128);
  _bikeMat = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, clippingPlanes: clip });
  return _bikeMat;
}

function makeCarGeo() {
  // vertex colours: body takes the instance colour, glass and tyres stay dark
  const tint = (g, c) => {
    const col = new THREE.Color(c), n = g.attributes.position.count, arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) col.toArray(arr, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    return g;
  };
  const parts = [
    tint(new THREE.BoxGeometry(4.3, 0.7, 1.74).translate(0, 0.6, 0), 0xffffff),
    tint(new THREE.BoxGeometry(2.2, 0.5, 1.5).translate(-0.25, 1.2, 0), 0x2b3136),
    tint(new THREE.BoxGeometry(2.0, 0.08, 1.52).translate(-0.25, 1.49, 0), 0xffffff),
  ];
  for (const x of [-1.35, 1.35]) for (const z of [-0.78, 0.78]) {
    parts.push(tint(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 12).rotateX(Math.PI / 2).translate(x, 0.32, z), 0x1a1a1a));
  }
  return mergeGeometries(parts.map((g) => g.toNonIndexed()));
}

function laneInfo(seg, lane, mode) {
  const w = lane.width.toFixed(2);
  const base = `${seg.info.name}. Facade to facade about ${(seg.L + seg.R).toFixed(1)} m (from OSM footprints, range ${seg.info.width_min_m} to ${seg.info.width_max_m} m).`;
  const T = {
    ped: { title: `Sidewalk, ${w} m`, status: mode === 'existing' ? 'assump' : 'prop',
      body: `${base} ${mode === 'existing' ? 'Today\'s split is our assumption until we tape-measure it. ' : ''}Standard: 2.50 m regular width (RASt 06); at least 1.80 m clear so two wheelchairs can pass (DIN 18040-3); kerb 12 to 14 cm.` },
    park: { title: `Parking lane, ${w} m`, status: mode === 'existing' ? 'assump' : 'prop',
      body: `${base} Paid parking, Mon to Sat 9:00 to 19:00, max 4 h, residents exempt (OSM). Parallel stalls are 2.0 m wide (RASt 06).` },
    car: { title: `Carriageway, ${w} m, two-way, Zone 30`, status: mode === 'proposed' ? 'prop' : 'assump',
      body: `${base} ${mode === 'proposed'
        ? '4.75 m lets two cars pass at low speed and a truck pass a car with waiting at the gaps between tree pits (RASt 06 access streets: 4.50 to 5.50 m). Cyclists ride in mixed traffic; below 5.75 m a car cannot overtake a cyclist with the legal 1.5 m distance, so cars follow at cyclist speed. Option: designate a bicycle street (Fahrradstraße). Fire brigade access of at least 3.00 m stays clear.'
        : 'No cycling infrastructure today (OSM). With parked cars on both sides a car cannot overtake a cyclist with the legal 1.5 m distance either.'}` },
    green: { title: mode === 'pilot' ? `Pilot lane, ${w} m` : `Sponge strip, ${w} m`, status: 'prop',
      body: mode === 'pilot'
        ? `${base} Former parking lane on the S3 block, used for 6 to 12 months by planters, benches and bike corrals placed exactly where the tree pits would go.`
        : `${base} Tree pits and rain gardens alternate with pairs of parking bays (one 18 m module = 6.6 m bed + 2 × 5.7 m stalls).` },
    nopark: { title: `Kerb lane, no parking, ${w} m`, status: 'data',
      body: `${base} OSM tags this side as no parking. In the proposal this is where a continuous sponge strip with ${M.parking.layout.trees_S1} trees fits without losing any parking.` },
  };
  return T[lane.use];
}

// ---------------------------------------------------------------- landmarks
function buildLandmarkLabels() {
  const g = new THREE.Group();
  g.name = 'landmarks';
  const add = (text, x, y, h, cls = '') => {
    const d = document.createElement('div');
    d.className = 'landmark ' + cls;
    d.textContent = text;
    const o = new CSS2DObject(d);
    o.position.copy(W(x, y, h));
    g.add(o);
  };
  const c = M.centreline;
  const s1 = segs[0], s2 = segs[1], s3 = segs[2];
  add('Krölstraße', c[0][0] - 8, c[0][1] + 6, 4);
  const pD = s2.poly.at(0); add('Dresdener Straße', pD.x, pD.y, 4);
  const pS = s3.poly.at(0); add('Salomonstraße · tram stop Hospitalstraße', pS.x + 4, pS.y + 6, 5, 'tram');
  const pJ = s3.poly.at(s3.poly.length); add('Jakobstraße', pJ.x + 6, pJ.y - 4, 4);
  for (const s of segs) {
    const p = s.poly.at(s.poly.length / 2);
    add(s.key, p.x, p.y, 20, 'seg');
  }
  scene.add(g);
  modeGroups._landmarks = g;
}

// ---------------------------------------------------------------- rain
let rain;
function buildRain() {
  const n = isMobile ? 2500 : 6000;
  const pos = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) {
    const seg = segs[Math.floor(rnd() * 3)];
    const p = seg.poly.at(rnd() * seg.poly.length);
    const o = (rnd() - 0.4) * 22;
    const x = p.x + p.nx * o, y = p.y + p.ny * o, h = rnd() * 40;
    pos.set([x, h, -y, x + 0.05, h + 0.9, -y], i * 6);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x9fb8d6, transparent: true, opacity: 0.55 }));
  rain.visible = false;
  scene.add(rain);
}

// ---------------------------------------------------------------- agents
const agents = [];
const agentGroup = new THREE.Group();
scene.add(agentGroup);

function segAt(S) {
  S = ((S % totalLen) + totalLen) % totalLen;
  for (const s of segs) if (S <= s.s0 + s.poly.length) return { seg: s, s: S - s.s0 };
  return { seg: segs[2], s: segs[2].poly.length };
}

function laneOffset(seg, kind, dir, lat) {
  const lanes = seg[state.mode];
  if (kind === 'ped') {
    const l = dir > 0 ? lanes[lanes.length - 1] : lanes[0]; // walk on the right-hand sidewalk
    const mid = (l.a + l.b) / 2;
    return mid + lat * Math.max(0, (l.b - l.a) / 2 - 0.55);
  }
  const c = lanes[2];
  const mid = (c.a + c.b) / 2;
  const q = c.width / 4;
  if (kind === 'bike') return mid - dir * (q + 0.35);
  return mid - dir * q;
}

function offsetAt(S, kind, dir, lat) {
  const { seg, s } = segAt(S);
  const o = laneOffset(seg, kind, dir, lat);
  const k = segs.indexOf(seg);
  const blend = 8;
  if (s < blend && k > 0) {
    const t = 0.5 + s / blend / 2;
    return o * t + laneOffset(segs[k - 1], kind, dir, lat) * (1 - t);
  }
  if (seg.poly.length - s < blend && k < 2) {
    const t = 0.5 + (seg.poly.length - s) / blend / 2;
    return o * t + laneOffset(segs[k + 1], kind, dir, lat) * (1 - t);
  }
  return o;
}

function buildAgents() {
  const pedGeo = new THREE.CapsuleGeometry(0.24, 1.05, 3, 8).translate(0, 0.78, 0);
  const pedCols = [0x2a6fdb, 0xff6b35, 0x10231c, 0x9c4f96, 0xd9a441, 0x3f8f4e, 0x7d8a96, 0xb8473d];
  const nPed = isMobile ? 24 : 40;
  for (let i = 0; i < nPed; i++) {
    const m = new THREE.Mesh(pedGeo, new THREE.MeshStandardMaterial({ color: pedCols[i % pedCols.length], roughness: 0.7, clippingPlanes: clip }));
    m.castShadow = true;
    agents.push({ kind: 'ped', mesh: m, S: rnd() * totalLen, dir: rnd() < 0.5 ? 1 : -1, v: 1.1 + rnd() * 0.5, lat: (rnd() - 0.5) * 1.6, phase: rnd() * 6 });
    agentGroup.add(m);
  }
  // a wheelchair user, to check clear widths
  const wc = new THREE.Group();
  const wcMat = new THREE.MeshStandardMaterial({ color: 0x2a6fdb, roughness: 0.6, clippingPlanes: clip });
  const wheel = new THREE.TorusGeometry(0.3, 0.04, 6, 16);
  const w1 = new THREE.Mesh(wheel, mat('wheel', 0x222222)); w1.position.set(0, 0.3, 0.33);
  const w2 = w1.clone(); w2.position.z = -0.33;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.6), wcMat); seat.position.set(0, 0.52, 0);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.55, 3, 8), wcMat); body.position.set(-0.05, 0.98, 0);
  wc.add(w1, w2, seat, body);
  wc.traverse((o) => (o.castShadow = true));
  wc.children.forEach((c) => (c.userData.info = { title: 'Wheelchair user (about 0.70 m wide)', status: 'data', body: 'DIN 18040-3: 1.50 m lets a wheelchair user and a pedestrian pass; 1.80 m lets two wheelchairs pass; turning space 1.50 × 1.50 m. Check against the sidewalk width shown in each scenario.' }));
  clickables.push(...wc.children);
  agents.push({ kind: 'ped', mesh: wc, S: 30, dir: 1, v: 0.9, lat: 0, phase: 0 });
  agentGroup.add(wc);

  // cyclists
  const nBike = isMobile ? 5 : 8;
  for (let i = 0; i < nBike; i++) {
    const g = new THREE.Group();
    const wm = mat('wheel', 0x222222);
    const a = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 6, 18), wm); a.position.set(0.52, 0.34, 0);
    const b = a.clone(); b.position.x = -0.52;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.06), mat('frame', C.signal)); frame.position.set(0, 0.62, 0);
    const rider = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.62, 3, 8), new THREE.MeshStandardMaterial({ color: pedCols[(i + 3) % pedCols.length], clippingPlanes: clip }));
    rider.position.set(-0.1, 1.25, 0); rider.rotation.z = -0.25;
    g.add(a, b, frame, rider);
    g.traverse((o) => (o.castShadow = true));
    g.children.forEach((c) => (c.userData.info = { title: 'Cyclist', status: 'data', body: 'Hospitalstraße has no cycle lanes today (OSM); cyclists share the carriageway at Zone 30. Typical speed shown: 15 to 18 km/h.' }));
    clickables.push(...g.children);
    agents.push({ kind: 'bike', mesh: g, S: rnd() * totalLen, dir: i % 2 ? 1 : -1, v: 4.2 + rnd() * 0.8 });
    agentGroup.add(g);
  }
  // moving cars
  const carGeo = makeCarGeo();
  for (let i = 0; i < (isMobile ? 3 : 4); i++) {
    const m = new THREE.Mesh(carGeo, new THREE.MeshStandardMaterial({ color: [0x3b6fb0, 0xe2ded5, 0xb23b30, 0x5d6870][i], roughness: 0.4, metalness: 0.1, vertexColors: true, clippingPlanes: clip }));
    m.castShadow = true;
    m.userData.info = { title: 'Car at Zone 30', status: 'data', body: 'Speed limit 30 km/h (OSM: maxspeed=30). The car slows down behind cyclists because the carriageway is too narrow for a legal overtake (1.5 m distance, StVO §5).' };
    clickables.push(m);
    agents.push({ kind: 'car', mesh: m, S: rnd() * totalLen, dir: i % 2 ? 1 : -1, v: 8.3, vMax: 8.3 });
    agentGroup.add(m);
  }
}

const _q = new THREE.Quaternion();
const _up = new THREE.Vector3(0, 1, 0);
function updateAgents(dt, t) {
  for (const a of agents) {
    if (a.kind === 'car') {
      // follow the slowest road user ahead in the same direction
      let v = a.vMax;
      for (const b of agents) {
        if (b === a || b.kind === 'ped' || b.dir !== a.dir) continue;
        let d = (b.S - a.S) * a.dir;
        if (d < 0) d += totalLen;
        if (d < 12) v = Math.min(v, b.kind === 'bike' ? b.v : b.v * 0.9);
      }
      a.v += (v - a.v) * Math.min(1, dt * 2);
    }
    a.S = (a.S + a.dir * a.v * dt + totalLen) % totalLen;
    const { seg, s } = segAt(a.S);
    const p = seg.poly.at(s);
    const o = offsetAt(a.S, a.kind, a.dir, a.lat || 0);
    const h = a.kind === 'ped' ? 0.14 : 0;
    a.mesh.position.copy(W(p.x + p.nx * o, p.y + p.ny * o, h));
    const ang = Math.atan2(p.ty, p.tx) + (a.dir > 0 ? 0 : Math.PI);
    a.mesh.quaternion.copy(_q.setFromAxisAngle(_up, ang));
    if (a.kind === 'ped' && a.mesh.isMesh) a.mesh.position.y += Math.abs(Math.sin(t * 6 + a.phase)) * 0.04;
  }
}

// ---------------------------------------------------------------- UI
const STATS = {
  existing: { tag: 'Today (2026)', unsealed: '0', water: '0', note: 'Existing layout. Street width from OSM building footprints; the lane split is assumed until we measure it on site.' },
  pilot: { tag: 'Pilot (6 to 12 months)', unsealed: '0', water: 'n/a', note: 'Reversible test on the S3 block: planters, benches and bike corrals stand where the tree pits would go.' },
  proposed: { tag: 'Proposed sponge street', unsealed: '~239', water: '~1,188', note: 'Planning estimate. Water: 693 mm/yr × ~2,016 m² draining to beds × 0.85 runoff coefficient. Sidewalks narrower than 2.50 m where the street is narrowest (S2).' },
};

function renderStats() {
  const s = STATS[state.mode];
  const cnt = modeGroups[state.mode].userData.counts;
  const l2 = segs[1][state.mode];
  const sw = `${l2[0].width.toFixed(2)} / ${l2[l2.length - 1].width.toFixed(2)}`;
  const sh = state.mode === 'proposed' ? M.shares.proposed : M.shares.existing;
  const bar = Object.entries(sh).map(([k, v]) => `<i class="zone-bg-${k}" style="width:${v}%" title="${SHORT[k]} ${v}%"></i>`).join('');
  const legend = Object.entries(sh).map(([k, v]) => `<span><i class="zone-bg-${k}"></i>${SHORT[k]} ${v}%</span>`).join('');
  document.getElementById('stats').innerHTML = `
    <div class="stats-head"><span class="tag">${s.tag}</span></div>
    <div class="kpis">
      <div><b>${cnt.parking}</b><span>parking spaces<em>est. capacity</em></span></div>
      <div><b>${cnt.trees}</b><span>street trees</span></div>
      <div><b>${sw}</b><span>sidewalks, m<em>S2, left / right</em></span></div>
      <div><b>${cnt.stands * 2}</b><span>bike parking spaces</span></div>
      <div><b>${s.unsealed}</b><span>unsealed m²</span></div>
      <div><b>${s.water}</b><span>m³/yr kept out of sewer</span></div>
    </div>
    <div class="share"><div class="bar">${bar}</div><div class="legend">${legend}</div><small>Share of street width, typical section (S2)</small></div>
    <p class="stats-note">${s.note}</p>`;
}

function setMode(mode) {
  state.mode = mode;
  for (const m of ['existing', 'pilot', 'proposed']) modeGroups[m].visible = m === mode;
  document.querySelectorAll('.modes button').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  const u = new URL(location.href);
  u.searchParams.set('mode', mode);
  history.replaceState(null, '', u);
  renderStats();
  applyLayers();
  hideInfo();
  placeCutLabels();
}

function applyLayers() {
  const Ly = state.layers;
  for (const m of ['existing', 'pilot', 'proposed']) {
    const L = modeGroups[m].userData.layers;
    L.trees.visible = Ly.trees;
    L.sponge.visible = Ly.sponge;
    L.underground.visible = Ly.underground;
    L.cars.visible = Ly.cars;
    L.bikes.visible = Ly.bikes;
    L.labels.visible = Ly.labels;
    cutLabels.visible = Ly.labels;
    L.gutter.visible = Ly.rain && m !== 'proposed';
    L.surface.traverse((o) => {
      if (!o.isMesh || !o.userData.zone) return;
      const z = o.userData.zone;
      o.material = Ly.zones ? zoneMat(z) : o.userData.baseMat || o.material;
    });
  }
  // store base materials once
  agentGroup.visible = Ly.agents;
  buildingGroup.visible = Ly.buildings;
  modeGroups._landmarks.visible = Ly.labels;
  rain.visible = Ly.rain;
  const xray = Ly.underground;
  for (const k of Object.keys(mats)) {
    if (k.startsWith('lane-') || k === 'ground' || k === 'kerb' || k === 'soil' || k === 'mark') {
      mats[k].transparent = xray || k.startsWith('lane-') || k === 'ground';
      mats[k].opacity = xray ? 0.28 : 1;
      mats[k].depthWrite = !xray;
      mats[k].needsUpdate = true;
    }
  }
  controls.maxPolarAngle = xray ? Math.PI * 0.62 : Math.PI * 0.495;
  document.querySelectorAll('[data-layer]').forEach((el) => (el.checked = Ly[el.dataset.layer]));
}

const zoneMats = {};
function zoneMat(z) {
  return zoneMats[z] || (zoneMats[z] = new THREE.MeshStandardMaterial({ color: ZONE[z], roughness: 0.95, clippingPlanes: clip, side: THREE.DoubleSide }));
}

function hideInfo() { document.getElementById('info').hidden = true; }
function showInfo(info) {
  if (!info) return;
  const badge = { data: ['From data', 'b-data'], assump: ['Assumption', 'b-assump'], prop: ['Proposal', 'b-prop'] }[info.status] || ['', ''];
  document.getElementById('infoBody').innerHTML = `<span class="badge ${badge[1]}">${badge[0]}</span><h3>${info.title}</h3><p>${info.body}</p>`;
  document.getElementById('info').hidden = false;
}

const views = {
  overview: () => ({ pos: W(-178, 120, 92), target: W(45, -8, 0) }),
  axis: () => ({ pos: W(255, -150, 60), target: W(10, 30, 0) }),
  aerial: () => { const c = W(37, 3, 0); return { pos: c.clone().add(new THREE.Vector3(0, 400, 0.6)), target: c }; },
  street: () => {
    const seg = segs[1], lanes = seg[state.mode], l = lanes[lanes.length - 1];
    const o = (l.a + l.b) / 2 + 0.4, p = seg.poly.at(30), q = seg.poly.at(75);
    return { pos: W(p.x + p.nx * o, p.y + p.ny * o, 1.7), target: W(q.x + q.nx * (o + 6), q.y + q.ny * (o + 6), 1.2) };
  },
  bike: () => {
    const seg = segs[2], c = seg[state.mode][2], mid = (c.a + c.b) / 2, o = mid - c.width / 4 - 0.35;
    const p = seg.poly.at(18), q = seg.poly.at(60);
    return { pos: W(p.x + p.nx * o, p.y + p.ny * o, 1.6), target: W(q.x + q.nx * mid, q.y + q.ny * mid, 1.2) };
  },
};
let camAnim = null;
function setView(name, instant = false) {
  const v = views[name]();
  document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === name));
  if (instant) { camera.position.copy(v.pos); controls.target.copy(v.target); controls.update(); return; }
  camAnim = { p0: camera.position.clone(), t0: controls.target.clone(), p1: v.pos, t1: v.target, k: 0, start: performance.now() };
}

const cutFrame = new THREE.Group();
const cutLabels = new THREE.Group();
scene.add(cutLabels);
let cutInfo = null;
function placeCutLabels() {
  cutLabels.clear();
  if (!cutInfo) return;
  const { seg, s } = cutInfo;
  const p = seg.poly.at(s + 0.5);
  for (const lane of seg[state.mode]) {
    const div = document.createElement('div');
    div.className = 'lane-label zone-' + lane.use;
    div.innerHTML = `<b>${lane.width.toFixed(2)} m</b><span>${state.mode === 'pilot' && lane.use === 'green' ? 'pilot: planters' : SHORT[lane.use]}</span>`;
    const o = (lane.a + lane.b) / 2;
    const obj = new CSS2DObject(div);
    obj.position.copy(W(p.x + p.nx * o, p.y + p.ny * o, lane.i % 2 ? 0.4 : 3.2));
    cutLabels.add(obj);
  }
  const t = document.createElement('div');
  t.className = 'landmark tram';
  t.textContent = `Section ${seg.key} · ${(seg.L + seg.R).toFixed(1)} m facade to facade`;
  const o = new CSS2DObject(t);
  o.position.copy(W(p.x, p.y, 9));
  cutLabels.add(o);
}
{
  const w = 30, h = 24;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2 - 2, 0), new THREE.MeshBasicMaterial({ color: C.signal, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }));
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(w, h).translate(0, h / 2 - 2, 0)), new THREE.LineBasicMaterial({ color: C.signal }));
  cutFrame.add(face, edge);
  cutFrame.visible = false;
  scene.add(cutFrame);
}
function setCut(pct) {
  if (pct <= 0) { cutPlane.constant = 1e6; cutPlane.normal.set(1, 0, 0); cutFrame.visible = false; cutInfo = null; cutLabels.clear(); return; }
  const S = (pct / 100) * totalLen * 0.98 + 1;
  const { seg, s } = segAt(S);
  const p = seg.poly.at(s);
  const n = new THREE.Vector3(p.tx, 0, -p.ty);
  const pt = W(p.x, p.y, 0);
  cutPlane.setFromNormalAndCoplanarPoint(n, pt);
  cutFrame.visible = true;
  cutInfo = { seg, s };
  placeCutLabels();
  cutFrame.position.copy(pt);
  cutFrame.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
  // look at the cut face from the removed side
  const back = pt.clone().addScaledVector(n, -30).add(new THREE.Vector3(0, 9, 0));
  camAnim = { p0: camera.position.clone(), t0: controls.target.clone(), p1: back, t1: pt.clone().add(new THREE.Vector3(0, 3, 0)), k: 0, start: performance.now() };
}

function wireUI() {
  // remember base materials for zone switching
  for (const m of ['existing', 'pilot', 'proposed']) modeGroups[m].userData.layers.surface.traverse((o) => { if (o.isMesh) o.userData.baseMat = o.material; });

  document.querySelectorAll('.modes button').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
  document.querySelectorAll('[data-layer]').forEach((el) => el.addEventListener('change', () => { state.layers[el.dataset.layer] = el.checked; applyLayers(); }));
  document.getElementById('cut').addEventListener('input', (e) => setCut(+e.target.value));
  document.getElementById('infoClose').addEventListener('click', hideInfo);
  const panel = document.getElementById('panel');
  const pt = document.getElementById('panelToggle');
  if (isMobile) { panel.classList.add('collapsed'); pt.setAttribute('aria-expanded', 'false'); }
  pt.addEventListener('click', () => { const c = panel.classList.toggle('collapsed'); pt.setAttribute('aria-expanded', String(!c)); });

  const open = (id) => (document.getElementById(id).hidden = false);
  document.getElementById('sectionBtn').addEventListener('click', () => {
    const S = M.sections;
    const fit = (sec) => sec.map((l) => ({ ...l }));
    document.getElementById('sectionSvg').innerHTML =
      sectionSVG(fit(S.A_existing), 'Today (assumed split, to verify on site)', 'existing') +
      sectionSVG(fit(S.A_pilot), 'Pilot on the S3 block (no construction)', 'pilot') +
      sectionSVG(fit(S.A_proposed), 'Proposed sponge street', 'proposed');
    open('sectionModal');
  });
  document.getElementById('aboutBtn').addEventListener('click', () => open('aboutModal'));
  document.querySelectorAll('.modal').forEach((m) => m.addEventListener('click', (e) => { if (e.target === m || e.target.hasAttribute('data-close')) m.hidden = true; }));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { document.querySelectorAll('.modal').forEach((m) => (m.hidden = true)); hideInfo(); } });

  // picking
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let down = null;
  renderer.domElement.addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]));
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(clickables.filter((o) => isShown(o)), false)
      .filter((h) => cutPlane.distanceToPoint(h.point) >= 0);
    if (hits.length) showInfo(hits[0].object.userData.info);
    else hideInfo();
  });
  addEventListener('resize', resize);
}

function isShown(o) {
  for (let p = o; p; p = p.parent) if (!p.visible) return false;
  return true;
}

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  labelRenderer.setSize(w, h);
  camera.aspect = w / h;
  camera.fov = w < h ? 60 : 45;
  camera.updateProjectionMatrix();
}

// ---------------------------------------------------------------- loop
const timer = new THREE.Timer();
timer.connect(document);
let pond = 0;
function tick() {
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.05);
  const t = timer.getElapsed();
  // lane labels only when close enough to read them
  const near = camera.position.distanceTo(laneAnchor) < 150 && !cutInfo;
  for (const m of ['existing', 'pilot', 'proposed']) modeGroups[m].userData.layers.labels.visible = state.layers.labels && near;
  if (camAnim) {
    camAnim.k = Math.min(1, (performance.now() - camAnim.start) / 1400);
    const e = camAnim.k < 0.5 ? 2 * camAnim.k ** 2 : 1 - (-2 * camAnim.k + 2) ** 2 / 2;
    camera.position.lerpVectors(camAnim.p0, camAnim.p1, e);
    controls.target.lerpVectors(camAnim.t0, camAnim.t1, e);
    if (camAnim.k >= 1) camAnim = null;
  }
  controls.update();
  if (state.layers.agents) updateAgents(dt, t);
  if (rain.visible) {
    const a = rain.geometry.attributes.position;
    for (let i = 0; i < a.count; i += 2) {
      let y = a.getY(i) - dt * 24;
      if (y < 0) y += 40;
      a.setY(i, y); a.setY(i + 1, y + 0.9);
    }
    a.needsUpdate = true;
  }
  pond += ((state.layers.rain ? 1 : 0) - pond) * Math.min(1, dt * 0.6);
  if (mats.pond) { mats.pond.opacity = pond * 0.7; mats.pond.visible = pond > 0.01; }
  modeGroups.proposed.userData.layers.sponge.children.forEach((o) => { if (o.userData.pond) o.position.y = pond * 0.08; });
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}
