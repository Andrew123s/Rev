# Go-Görlitz-Go

Interactive 3D simulation of a **sponge street and sustainable mobility concept for Hospitalstraße, Görlitz** (Gründerzeit district west of the old town).

Student project, module *Ecological and Revitalizing Urban Transformation* (UWMRN 2.7 / ESS 2.27), TU Dresden / IHI Zittau, winter semester 2026/27. Interim stage (presentation 15 December 2026): designs are concepts, not approved plans.

## What the simulation shows

| Scenario | What changes | Parking (est. capacity) | Street trees |
|---|---|---|---|
| Today | Paid parking on both sides, Zone 30, no cycle lanes, no street trees | 95 | 0 |
| Pilot (6 to 12 months) | S3 block only: movable planters, benches and bike corrals where tree pits would go | 87 | 0 |
| Proposed | One-sided sponge strip: tree pits and rain gardens alternating with parking bays; 4.75 m carriageway; wider sidewalks | 77 | 18 |

Features: orbit, zoom and pan; Today / Pilot / Proposed switch; layer toggles (trees, rain gardens, underground sponge volume, cars, bike parking, moving people, road-space colours, labels, rain, buildings); click any element for an info card marked *From data*, *Assumption* or *Proposal*; dimensioned cross-sections; a section-cut slider; pedestrian, cyclist, axis and plan views. Works on desktop and mobile. `?mode=existing|pilot|proposed` opens a scenario directly.

## Data and what is assumed

- **From data:** street centreline, segment lengths (S1 82.0 m, S2 177.6 m, S3 139.2 m), building footprints, storeys and heritage tags, tram line, parking and speed tags: © OpenStreetMap contributors (ODbL), Overpass extract of 10 Dec 2026 (`analysis/osm/`).
- **Derived:** facade-to-facade widths from footprints, rays every 4 m (`analysis/build_model.py`): S1 13.7 m, S2 13.9 m, S3 14.7 m (medians; about ±0.5 to 1 m).
- **Assumed until measured on site:** today's split into sidewalk / parking / carriageway (2.30 / 2.00 / 5.50 / 2.00 / 2.30 m), building heights (storeys × 3.5 m), parking capacity rules (5.7 m per stall, 5 m junction clearance, 10 % kerb lost to gates and driveways, 15 m per side kept free at the tram crossing). Parked cars shown = capacity, not counted occupancy.
- **Standards used:** RASt 06 (sidewalk 2.50 m regular width, access streets 4.50 to 5.50 m), DIN 18040-3 (1.80 m clear for two wheelchairs), ERA 2010, FLL tree-pit guidance (≥ 12 m³ root space), StVO §5 (1.5 m overtaking distance) and §12 (no parking within 5 m of junctions).

Rebuild the model JSON after changing assumptions:

```bash
cd analysis && python3 build_model.py   # needs shapely
```

## Run locally

```bash
npm ci
npm run dev       # http://localhost:5173
npm run build     # static output in dist/
```

## Deploy (Vercel)

Import this repository in Vercel; `vercel.json` sets the Vite build (`npm run build`, output `dist`). No environment variables or secrets are required (see `.env.example`). Never commit a `.env` file.

## Repository layout

```
index.html, src/          three.js simulation (main.js, geometry.js, section.js, style.css)
public/data/              model data used by the app (generated)
analysis/                 OSM extracts and the Python script that derives widths, parking and sections
docs/                     project development report and references (for the poster and the later booklet)
```

## Licences and credits

Code: © the Go-Görlitz-Go project team (no licence chosen yet). Map data © OpenStreetMap contributors, ODbL 1.0. Fonts: Archivo, Archivo Black, IBM Plex Mono (SIL OFL) via Fontsource. Photos used on the poster are credited in `docs/`.
