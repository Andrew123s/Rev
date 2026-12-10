// Plan geometry helpers. Plan coordinates are local metres (x east, y north).
// World coordinates for three.js: X = x, Y = height, Z = -y.
import * as THREE from 'three';

export const W = (x, y, h = 0) => new THREE.Vector3(x, h, -y);

export class Poly {
  constructor(pts) {
    this.pts = pts;
    this.cum = [0];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      this.cum.push(this.cum[i - 1] + Math.hypot(bx - ax, by - ay));
    }
    this.length = this.cum[this.cum.length - 1];
  }
  edge(i) {
    const [ax, ay] = this.pts[i], [bx, by] = this.pts[i + 1];
    const m = Math.hypot(bx - ax, by - ay) || 1;
    const tx = (bx - ax) / m, ty = (by - ay) / m;
    return { tx, ty, nx: -ty, ny: tx }; // n = left normal
  }
  edgeIndex(s) {
    let i = 0;
    while (i < this.cum.length - 2 && this.cum[i + 1] < s) i++;
    return i;
  }
  // position, tangent and left normal at station s
  at(s) {
    s = Math.max(0, Math.min(this.length, s));
    const i = this.edgeIndex(s);
    const e = this.edge(i);
    const d = s - this.cum[i];
    const [ax, ay] = this.pts[i];
    return { x: ax + e.tx * d, y: ay + e.ty * d, ...e };
  }
  // stations from s0 to s1 including inner vertices, with mitred normals
  stations(s0, s1) {
    const out = [];
    const push = (s, vtx) => {
      if (vtx !== undefined && vtx > 0 && vtx < this.pts.length - 1) {
        const a = this.edge(vtx - 1), b = this.edge(vtx);
        let nx = a.nx + b.nx, ny = a.ny + b.ny;
        const m = Math.hypot(nx, ny) || 1;
        nx /= m; ny /= m;
        const sc = 1 / Math.max(0.5, nx * b.nx + ny * b.ny);
        const [x, y] = this.pts[vtx];
        out.push({ s, x, y, nx: nx * sc, ny: ny * sc, tx: b.tx, ty: b.ty });
      } else {
        out.push({ s, ...this.at(s) });
      }
    };
    push(s0);
    for (let i = 1; i < this.pts.length - 1; i++) {
      if (this.cum[i] > s0 + 0.05 && this.cum[i] < s1 - 0.05) push(this.cum[i], i);
    }
    push(s1);
    return out;
  }
}

// Strip between lateral offsets a..b (left positive), from station s0 to s1.
// top: height of upper surface; base: height of lower surface (sides drawn if top != base)
export function ribbon(poly, s0, s1, a, b, top = 0, base = top) {
  const st = poly.stations(s0, s1);
  const pos = [], idx = [];
  const add = (v) => { pos.push(v.x, v.y, v.z); return pos.length / 3 - 1; };
  const rows = st.map((p) => ({
    A: W(p.x + p.nx * a, p.y + p.ny * a, top),
    B: W(p.x + p.nx * b, p.y + p.ny * b, top),
    A0: W(p.x + p.nx * a, p.y + p.ny * a, base),
    B0: W(p.x + p.nx * b, p.y + p.ny * b, base),
  }));
  for (let i = 0; i < rows.length - 1; i++) {
    const r = rows[i], q = rows[i + 1];
    const quad = (p1, p2, p3, p4) => {
      const i1 = add(p1), i2 = add(p2), i3 = add(p3), i4 = add(p4);
      idx.push(i1, i2, i3, i1, i3, i4);
    };
    quad(r.A, r.B, q.B, q.A); // top
    if (top !== base) {
      quad(r.A0, r.A, q.A, q.A0);
      quad(r.B, r.B0, q.B0, q.B);
    }
  }
  if (top !== base) {
    const f = rows[0], l = rows[rows.length - 1];
    const quad = (p1, p2, p3, p4) => {
      const i1 = add(p1), i2 = add(p2), i3 = add(p3), i4 = add(p4);
      idx.push(i1, i2, i3, i1, i3, i4);
    };
    quad(f.A0, f.B0, f.B, f.A);
    quad(l.A, l.B, l.B0, l.A0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // ensure faces point the right way for single-sided materials
  return g;
}

// Matrix that places an object at station s, offset o, height h, aligned with the street
export function placeMatrix(poly, s, o, h = 0, scale = 1, yaw = 0) {
  const p = poly.at(s);
  const pos = W(p.x + p.nx * o, p.y + p.ny * o, h);
  const ang = Math.atan2(p.ty, p.tx) + yaw; // local +X follows the tangent, local +Z points to the right-hand side
  const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ang);
  const sc = typeof scale === 'number' ? new THREE.Vector3(scale, scale, scale) : scale;
  return new THREE.Matrix4().compose(pos, q, sc);
}
