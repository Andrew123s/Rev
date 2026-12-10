---
title: "Go-Görlitz-Go: a sponge street for Hospitalstraße"
subtitle: "Project development report, interim stage (December 2026)"
---

# Go-Görlitz-Go: a sponge street for Hospitalstraße

**Project development report, interim stage**

Module *Ecological and Revitalizing Urban Transformation* (UWMRN 2.7 / ESS 2.27), TU Dresden / IHI Zittau, winter semester 2026/27. Interim presentation 15 December 2026.

How to read this report: every number is marked by where it comes from. **[D]** = from data (OpenStreetMap, official documents, standards). **[E]** = our own estimate, with the method shown. **[A]** = assumption we still have to check on site. **[T]** = a target we propose. The interactive 3D simulation (https://go-goerlitz-go.vercel.app) uses the same numbers.

## 1. Summary

Hospitalstraße is a 399 m long Gründerzeit street in the western inner city of Görlitz, between Krölstraße and Jakobstraße, crossed by tram lines 1 and 2 at Salomonstraße [D: OSM]. It is about 14 m wide from facade to facade [E: OSM footprints], fully sealed, lined with 41 heritage-tagged four-storey buildings [D: OSM], and has paid parking on both sides, no street trees and no cycling infrastructure [D: OSM].

We propose to turn it into a **sponge street**: a one-sided strip of tree pits and rain gardens that takes rainwater from the street, cools it with shade and evaporation, and gives pedestrians a little more room, while most parking stays. We test the idea first with a **reversible pilot** on one block (movable planters, benches, bike corrals where the tree pits would go) before anything is built.

| | Today | Pilot (S3 block) | Proposed |
|---|---|---|---|
| Parking spaces, estimated capacity [E] | 95 | 87 | 77 (−18, −19 %) |
| Street trees [D/T] | 0 | 0 (planters) | 18 |
| Typical sidewalks, S2 [A/T] | 2.20 / 2.20 m | 2.20 / 2.20 m | 2.40 / 2.55 m |
| Bike parking spaces [D/T] | 0 mapped | 16 | 32 |
| Unsealed area [E] | 0 | 0 | about 239 m² |
| Runoff kept out of the sewer [E] | 0 | not measured | about 1,188 m³ per year |

The city itself already names Hospitalstraße as a model project for one-sided parking, greening and accessibility in its 2025 development concept for the western Gründerzeit district [D: Stadt Görlitz / die STEG 2025]. Our work gives that idea measured dimensions, a test procedure and a monitoring plan.

## 2. Where we started and how the concept was chosen

The group screened five candidate areas (Phase 2) and chose the central Gründerzeit blocks around Salomonstraße and Hospitalstraße. We then developed four concepts: Sponge Street, Factory Yard Workshop, Green Walls and Easy Stairs, and Yard as Living Room. On 10 December 2026 the group selected the **Sponge Street** as the project direction and renamed the project **Go-Görlitz-Go**.

Why this concept:

- It works in **public space**, so it does not depend on private owners or tenants renovating listed buildings, which the group found to be the main blocker of the building-based ideas.
- It answers three course problems at once: **climate adaptation**, **quality of public space** and **mobility**.
- It can be **tested cheaply and reversibly**, which is what the Probequartier / real-world-lab approach asks for (Knippschild, lecture 27 Oct 2026).
- The city already points in this direction (SEKO 2025), so the political entry point exists.

What we do **not** claim: a street alone will not stop vacancy. The Western Gründerzeit had 1,211 of 3,684 flats empty (32.9 %) [D: SEKO 2025]. Better streets are one of several conditions for people choosing to live here; Zöllter, Rößler and Knippschild (2024) found that in the Görlitz "Probewohnen" experiments about 10 % of participants later moved to the city. The quality of the living environment is one of the conditions we can influence in the street.

## 3. Existing conditions (status quo)

### 3.1 Site and segments

We split the street into three segments at the cross streets [D: OSM]:

| Segment | Section | Length | Width facade to facade (median, range) | OSM parking tags |
|---|---|---|---|---|
| S1 | Krölstraße to Dresdener Straße | 82.0 m | 13.7 m (13.4 to 14.8) | right side only (left: no parking) |
| S2 | Dresdener Straße to Salomonstraße, tram crossing | 177.6 m | 13.9 m (13.6 to 16.0) | both sides |
| S3 | Salomonstraße to Jakobstraße | 139.2 m | 14.7 m (14.6 to 16.1) | both sides |

Method for the widths [E]: we projected the OSM building footprints into metres and cast rays from the centreline every 4 m to the nearest facade on each side (75 valid samples, script `analysis/build_model.py`). OSM footprints are usually accurate to about 0.5 to 1 m, so these widths must be checked with a tape or laser measure before design.

Other facts from OSM [D]: Zone 30 (maxspeed 30), two-way traffic, asphalt carriageway, paving-stone sidewalks, paid parking Monday to Saturday 9:00 to 19:00 with a 4-hour limit and residents exempt, tram stop "Görlitz Hospitalstraße" at the Salomonstraße junction, no mapped street trees within 10 m of the centreline.

![Figure 1. Project site and segments. Data © OpenStreetMap contributors (ODbL).](figures/F1_site_map.png)

### 3.2 Problems

| Problem | Evidence | Status |
|---|---|---|
| Sealed street; all rain goes to the sewer | Asphalt and paving, no green areas [D: OSM]; at 693 mm per year (Görlitz normal 1991 to 2020) about 5,638 m² of street receive about 3,900 m³ of rain per year [E] | data + estimate |
| Heat, no shade | No street trees [D: OSM]; 14 m wide canyon between four-storey buildings [E] | data; heat not yet measured |
| Parked cars take the largest share of width | With the assumed split, parking 28 %, moving traffic 39 %, pedestrians 33 % of the width [A] | assumption, to measure |
| Narrow sidewalks | Fitted to the measured width, today's sidewalks are about 2.0 to 2.6 m, below the 2.50 m regular width of RASt 06 in S1 and S2 [A] | to measure |
| No room for cycling | No cycle lanes [D]; with 5.50 m between parked cars, a car cannot overtake a cyclist with the legal 1.5 m distance (needs about 5.75 m) [E from StVO §5(4)] | data + calculation |
| Barriers for older people | About 36 % of Görlitz residents are over 60 (from our Phase 1 research); few places to sit | data; bench count to do |

### 3.3 Gaps we still have to close

The following are missing and are **not** invented in this report: today's exact split between sidewalk, parking and carriageway; parking occupancy by time of day; pedestrian and cyclist counts; underground utilities (pipes, cables) that decide where tree pits can go; the drainage system type (combined or separate sewer) in this street; surface temperatures; residents' and shop owners' views. Section 8 explains how we collect them.

## 4. Project Cycle Management

We use the Project Cycle Management (PCM) logic of the European Commission (2004): identify the problem, formulate objectives, check feasibility, plan, implement, monitor and evaluate, and secure the results.

### 4.1 Problem and needs assessment

Core problem: *Hospitalstraße is a sealed, unshaded street where parked cars take most of the space, which makes it hot in summer, sends all rainwater to the sewer, and makes walking, sitting and cycling unattractive.*

Causes: historic street layout built for a different mobility, kerb-to-kerb parking introduced later, no space reserved for trees, drainage designed to remove water quickly. Effects: heat stress, sewer load in heavy rain, low quality of stay, fewer reasons to choose the area as a place to live.

### 4.2 Stakeholders

| Stakeholder | Interest | Role in the project |
|---|---|---|
| Residents of Hospitalstraße | Parking, shade, quiet, safety | Co-design, pilot feedback, survey |
| Property owners and housing companies | Building value, access, no damage to facades | Consultation; possible sponsors of planters |
| Shops and businesses at the corners | Customer access, deliveries | Loading needs, pilot feedback |
| Stadt Görlitz: Stadtplanungs- und Bauordnungsamt | Implement SEKO model project | Lead for planning and funding applications |
| Stadt Görlitz: Tiefbau- und Grünflächenamt | Street construction, tree care | Design approval, maintenance |
| Untere Denkmalschutzbehörde | Protection of listed buildings and their surroundings | Permit under SächsDSchG §12 |
| Straßenverkehrsbehörde | Traffic orders, parking, Zone 30 | Traffic order for the pilot (StVO §45) |
| Stadtwerke / wastewater utility | Sewer load, pipes | Drainage design, utility survey |
| Görlitzer Verkehrsbetriebe (tram) | Clearance and safety at the tram crossing | Keep tram zone free |
| Fire brigade | Access and rescue | Approve fire access and ladder areas |
| IZS / TU Dresden, our student group | Research, real-world lab | Measurement, design, evaluation |
| Civil society (e.g. neighbourhood initiatives, cycling and senior groups) | Liveable streets, accessibility | Workshops, volunteers |

### 4.3 Objectives and results chain

Overall objective: *a climate-resilient, liveable Gründerzeit street that supports people choosing to live and stay in western Görlitz.*

Specific objective: *Hospitalstraße retains rainwater, provides shade and gives more space to walking and staying, while keeping enough parking for residents.*

![Figure 2. Results chain from problems to impact (planning estimates).](figures/F7_results_chain.png)

| Level | Content | Indicator (see section 10) |
|---|---|---|
| Problems | sealed, hot, car-dominated, narrow sidewalks | baseline values |
| Interventions | one-sided sponge strip; 4.75 m carriageway; bike parking; pilot first | design delivered |
| Activities | measure and count; co-design; pilot on S3; evaluate; design, permits, funding, build | milestones met |
| Outputs | 18 trees; about 239 m² unsealed; about 2,016 m² drained to beds; sidewalks +0.20 to +0.35 m; 32 bike spaces | counts and areas |
| Outcomes | about 1,188 m³ per year less runoff; cooler sidewalks; more walking and staying | runoff, temperature, counts, survey |
| Impact | climate-resilient quarter; people choose to live here; model for other streets | vacancy, moves, transfer |

### 4.4 Feasibility (short)

| Dimension | Assessment |
|---|---|
| Technical | Fits the measured width with standard dimensions (section 7). Depends on the utility survey. |
| Legal | Pilot: special-use permit and traffic order, no building permit. Build: road design approval, heritage permit for the surroundings of listed buildings, tree and drainage approvals (section 6). |
| Financial | Pilot low cost; construction needs urban development or climate adaptation funding (section 5.4). |
| Social | Parking loss is the main conflict (−19 %). Mitigation: pilot, residents' parking, occupancy data. |
| Ecological | Clear benefits for water, heat and biodiversity; species choice and soil volume decide success. |
| Institutional | City already supports the direction (SEKO 2025). Needs one lead office and a maintenance agreement. |

### 4.5 Planning, implementation, M&E and sustainability

Planning and implementation are in section 5; the experiment in section 8; monitoring and evaluation in section 10. Sustainability after construction depends on three things: a maintenance budget and contract for the beds (weeding, litter, sediment removal from inlets, watering in the first three years), tree protection under the Görlitz tree protection bylaw (Baumschutzsatzung 2022) once trees are planted, and a resident group ("Beetpaten") that helps with care, as used in many German cities.

## 5. Implementation roadmap

![Figure 3. Roadmap: test first, build later (proposed timeline).](figures/F6_roadmap.png)

### 5.1 What can start now (no approval needed)

- Measure the street (widths, kerb heights, gullies, trees, gates) on all three segments.
- Count parking occupancy at three times of day on a weekday and a Saturday.
- Count pedestrians and cyclists; map benches and barriers.
- Talk to residents and shops (short doorstep survey).
- Present the concept to the city offices named in 4.2.

### 5.2 What needs approvals or money

| Step | Approval | Who decides | Money |
|---|---|---|---|
| Pilot planters, benches, bike corrals in the parking lane | Special use of public road (Sondernutzung, SächsStrG §18 and Görlitz Sondernutzungssatzung); traffic order for removing parking (StVO §45) | Stadt Görlitz, Straßenverkehrsbehörde | Low: rented or donated planters, benches, bike stands |
| Permanent tree pits and rain gardens | Road construction design approval; permit for changes in the surroundings of monuments (SächsDSchG §12); drainage approval; possibly water authority | City offices, Untere Denkmalschutzbehörde, utility | High: construction funding |
| Narrower carriageway and new kerb lines | Traffic and road design approval; fire brigade agreement | City, fire brigade | Part of construction |
| Bicycle street (option) | Traffic order (StVO sign 244.1) | Straßenverkehrsbehörde | Low |

### 5.3 Phases

| Phase | When (proposed) | What | Responsible |
|---|---|---|---|
| 0. Student phase | Dec 2026 to Mar 2027 | Measurement, counts, workshops, final concept | Student group with IZS |
| 1. Pilot preparation | Jan to May 2027 | Permits, partners, materials, communication | City (lead), group, residents |
| 2. Baseline | Apr to Jun 2027 | Counts, temperature, survey before the pilot | Group / IZS |
| 3. Pilot | Jun to Nov 2027 (6 months) | S3 block: planters, benches, bike corrals at future tree positions | City, residents, sponsors |
| 4. Evaluation and decision | Nov 2027 to Mar 2028 | Compare with baseline, adjust, council decision | City, IZS |
| 5. Planning and funding | 2028 to mid 2029 | Utility survey, detailed design, permits, funding | City (Tiefbau, Stadtplanung) |
| 6. Construction | 2029 to 2030 | S3 first, then S2 and S1, in short sections | City, contractors |
| 7. Monitoring and transfer | 2030 onwards | Water, heat, use, trees; transfer to other streets | City, utility, IZS |

The dates are a realistic proposal, not a city decision. The 2027 pilot is only possible if the city takes it on; our role after March 2027 would be as researchers.

### 5.4 Funding options (to confirm with the city)

- **Urban development funding (Städtebauförderung)** in the existing redevelopment area: since 2020 climate protection and adaptation measures are a condition of the federal-state programmes, and the 2025 SEKO is the basis for applications.
- **EU funding (EFRE 2021 to 2027)** for the "Gründerzeitliche Kernstadt" measure, for which Görlitz has an integrated action concept (Stadt Görlitz 2023).
- **Federal programme "Anpassung urbaner Räume an den Klimawandel"** (BMWSB), if a new call opens.
- **Wastewater utility**: reduced runoff can lower sewer upgrade costs; whether Görlitz uses a split wastewater fee that would reward disconnection has to be checked.
- **Sponsorship** for pilot planters by owners, shops or housing companies.

We have no cost estimate yet. Before the final presentation we will ask the Tiefbauamt for typical local unit costs rather than invent them.

## 6. Barriers and how to deal with them

### 6.1 Heritage protection

All 41 buildings along Hospitalstraße are tagged as heritage in OSM [D]; their listing has to be confirmed in the Saxon monument list. The street itself is the setting of these monuments.

**Legal basis.** Under §12 SächsDSchG, changes to a cultural monument and changes *in its surroundings* that affect its appearance need a permit from the heritage authority. This means a street redesign in front of listed facades is not automatically forbidden, but it has to be agreed. If historic paving (for example granite kerbs or sidewalk slabs) is itself protected, it must be kept or reused.

| Intervention | Possible conflict | Approach |
|---|---|---|
| Street trees | Hiding facades; roots near cellars | Medium-sized species, crown kept above ground floor, planted on one side only, spacing to leave facades visible; root barriers and structural soil |
| Rain gardens and kerb openings | Change of historic kerb line | Reuse existing granite kerbs; openings as small cuts or grates |
| Narrower carriageway | Change of street proportions | The building line stays; only the inner division changes |
| New surfaces | Loss of historic paving | Reuse stones; asphalt only where it exists today |
| Planters and benches (pilot) | Visual clutter | Simple wooden design, removable, agreed colour |
| Signs and markings | Clutter | Minimum signs; bike pictograms instead of extra poles |

**Reversible and modular alternatives** come first: planters, movable benches, bike stands and painted markings change nothing permanently and can be removed in a day. This is why the pilot is designed this way.

### 6.2 Other barriers

| Barrier | Why it matters | Response |
|---|---|---|
| Road space | 14 m must hold sidewalks, parking, traffic and green | One-sided strip, standard minimum widths (section 7) |
| Loss of parking | −18 spaces (−19 %) [E]; residents depend on cars | Count occupancy first; keep residents' parking; parking modules between trees; offer nearby alternatives |
| Public acceptance | Change is often opposed before it is seen | Pilot first; workshops; publish data |
| Finance | Construction is expensive; city budgets are tight | Phased build, funding programmes, low-cost pilot |
| Political and administrative approval | Several offices involved | One lead office; early meetings; council decision after pilot |
| Technical: utilities | Pipes and cables limit tree pits | Utility survey; move pits along the strip; shallow structural soil |
| Technical: fire access | Aerial ladders need set-up areas free of trees | Agree positions with the fire brigade; keep 3.00 m access |
| Maintenance | Unkept beds fail fast | Maintenance contract, resident care groups, simple planting |
| Conflicts between users | Cars and cyclists share 4.75 m | Zone 30; cars follow cyclists; bicycle-street option |
| Tram crossing | Safety and clearance | 15 m per side kept free [A]; agree with the tram operator |

## 7. Road space allocation (most important design part)

### 7.1 Method

1. Width: measured from OSM footprints (section 3.1) [E].
2. Today's split: assumed as 2.30 / 2.00 / 5.50 / 2.00 / 2.30 m = 14.10 m [A], a typical Gründerzeit layout. In each segment we fit the split to the measured width by adjusting both sidewalks equally.
3. Standards for the proposal: sidewalk regular width 2.50 m and at least 1.80 m clear (RASt 06; DIN 18040-3), access-street carriageway 4.50 to 5.50 m (RASt 06), parallel parking 2.00 m wide and about 5.70 m long per stall [A: EAR value to verify], no parking within 5 m of junctions (StVO §12(3)), fire access at least 3.00 m, tree pit at least 12 m³ root space (FLL).
4. Parking capacity [E]: usable kerb = length − 2 × 5 m junction clearance (− 15 m on the tram side), × 0.9 for gates and driveways, ÷ 5.70 m.

![Figure 4. Cross-sections today, pilot and proposed (nominal 14.10 m).](figures/F2_cross_sections.png)

### 7.2 Existing versus proposed (typical section)

| Element | Today [A] | Pilot (S3) | Proposed [T] | Standard |
|---|---|---|---|---|
| Sidewalk left | 2.30 m | 2.30 m | 2.50 m | 2.50 m regular; 1.80 m clear |
| Left lane | parking 2.00 m | planters, benches, bikes 2.00 m | sponge strip 2.20 m (beds and parking bays) | stall 2.00 m; bed at least 6 m² open |
| Carriageway | 5.50 m | 5.50 m | 4.75 m | 4.50 to 5.50 m |
| Right lane | parking 2.00 m | parking 2.00 m | parking 2.00 m | 2.00 m |
| Sidewalk right | 2.30 m | 2.30 m | 2.65 m | 2.50 m |
| Total | 14.10 m | 14.10 m | 14.10 m | |

Fitted to the measured widths, the proposal gives sidewalks of 2.22 / 2.37 m in S1, 2.40 / 2.55 m in S2 and 2.85 / 3.00 m in S3. In S1 and S2 the 2.50 m regular width is not fully reached on one or both sides, but the 1.80 m clear width is kept everywhere. This is an honest limit of a 13.5 to 14 m street.

### 7.3 Share of width by user group

![Figure 5. Share of street width (S2).](figures/F3_width_share.png)

| User group | Today [A] | Proposed [T] |
|---|---|---|
| Pedestrians | 32.6 % | 36.5 % |
| Parked cars | 28.4 % | 24.1 % |
| Green and sponge | 0 % | 5.7 % |
| Moving traffic (cars and bikes) | 39.0 % | 33.7 % |

(For the sponge strip, the length share of parking bays, 11.4 of 18 m, is counted as parking.)

### 7.4 Parking

![Figure 6. Parking capacity by segment.](figures/F4_parking.png)

| Segment | Today | Pilot | Proposed | Change |
|---|---|---|---|---|
| S1 | 11 (one side) | 11 | 11 | 0: the strip goes on the side without parking |
| S2 | 48 | 48 | 38 | −10 |
| S3 | 36 | 28 | 28 | −8 |
| Total | 95 | 87 | 77 | −18 (−19 %) |

All numbers are capacity estimates [E]. Whether the loss matters depends on occupancy, which we have not counted yet. Demand reduction options: residents' parking priority, which the 2024 StVO reform made easier to order (§45(1b)); car sharing at the tram stop; spare capacity in nearby car parks (to check).

### 7.5 Pedestrians and accessibility

- Clear width at least 1.80 m on both sides in all segments (two wheelchairs can pass, DIN 18040-3) [T].
- Benches in the strip, not on the sidewalk, so the walking zone stays clear.
- Kerb crossings at junctions lowered to 3 cm with tactile paving (DIN 32984) [T].
- Bottlenecks to check on site: steps, cellar hatches, signposts, bins.

### 7.6 Green and sponge elements

| Item | Proposed [T] | Note |
|---|---|---|
| Sponge module | 18.0 m: 6.6 m bed + 2 × 5.7 m stalls | repeats on the left side in S2 and S3 |
| Modules | 7 in S2, 5 in S3 | from usable length [E] |
| S1 strip | continuous, 6 trees, two 1.5 m gaps | no parking lost |
| Trees | 18 in total | medium size, climate-tolerant species |
| Root space | at least 12 m³ per tree (FLL); about 34 m³ if extended under the sidewalk (Stockholm method) | depends on utilities |
| Inlets | kerb openings from carriageway and sidewalk | sediment trap, overflow to existing gully |
| Maintenance | inlets cleared 2 to 4 times a year; watering in the first 3 summers | contract plus resident care |

![Figure 7. Sponge module, plan view.](figures/F5_module_plan.png)

### 7.7 Bicycles

At 4.75 m the carriageway is too narrow for a protected lane or an advisory lane (ERA 2010 requires a remaining carriageway of at least 4.50 m next to a 1.50 m advisory lane, which together with parking does not fit). We therefore keep **mixed traffic at 30 km/h**, where cars follow cyclists because an overtake with 1.5 m distance is not possible (StVO §5(4)). Option: designate a **bicycle street** (Fahrradstraße), where cyclists set the pace. Bike stands go into the 5 m junction zones, where parking is not allowed anyway, which also keeps sight lines free.

## 8. Transport experiment and pilot

| Item | Content |
|---|---|
| What is tested | Whether losing 8 parking spaces on one block is acceptable, and whether people use the new space (sit, park bikes, stay) |
| Where | S3, Salomonstraße to Jakobstraße, left parking lane (139 m) |
| What is installed | 5 "modules" at the future tree positions: planters with plants and benches (3 modules) and bike corrals with 4 stands each (2 modules); parking between them stays |
| Who is affected | Residents who park on S3; pedestrians; cyclists; deliveries; tram users at Salomonstraße |
| Organisation | City (Straßenverkehrsbehörde, Tiefbauamt) leads; student group and IZS run counts and surveys; residents and shops help with care |
| Legal form | Special-use permit (SächsStrG §18) and a temporary traffic order (StVO §45), no building permit |
| Duration | 6 months (June to November 2027), so summer heat and autumn rain are both covered |
| Baseline | Parking occupancy (3 times a day, weekday and Saturday); pedestrian and cyclist counts; dwell counts; surface temperature at noon on hot days; short survey (n of about 100) |
| Feedback | Feedback board on site, QR survey, two open "street afternoons", a final workshop |
| Evaluation | Compare before and during: occupancy, use, temperature, opinions; decide keep, adjust or stop |

Pilot timeline: preparation (Jan to May 2027) → baseline (Apr to Jun) → installation (one day in June) → observation (Jun to Nov, counts every month) → evaluation (Nov 2027) → adjustment and decision (Dec 2027 to Mar 2028).

Why this is a real-world lab: it is time-limited, spatially bounded and thematically defined, it involves science, administration and residents, and its results decide the next step (Probequartier logic from the course; Schneidewind 2014).

## 9. Frameworks and how they fit together

| Framework | What it means | How we apply it | Fit |
|---|---|---|---|
| Project Cycle Management | Structured cycle from problem to evaluation (European Commission 2004) | Results chain, logframe, indicators, phases | Core structure |
| Sponge City | Cities that absorb, store and reuse rainwater instead of draining it fast (Chan et al. 2018) | Tree pits and rain gardens take street runoff | Core idea |
| Nature-based Solutions | Using ecosystems to solve societal challenges with multiple benefits (European Commission 2015) | Trees and beds for water, heat and biodiversity | Core idea |
| Green infrastructure | Planned network of green areas providing ecosystem services | Strip as a green link between the old town and western districts | Supporting |
| Climate-resilient planning | Planning for heat and heavy rain | Shade and storage sized with local climate data | Supporting |
| SUMP | Sustainable Urban Mobility Planning: 4 phases, 12 steps, people-centred (Rupprecht Consult 2019) | Link to the Görlitz Gesamtverkehrskonzept 2035+ | Context |
| Complete Streets | Streets designed for all users and ages | Space shares, accessibility, bikes | Design check |
| Tactical Urbanism | Short-term, low-cost, scalable changes (Lydon and Garcia 2015) | The pilot | Method for the start |
| Participatory planning | Real influence, not only information (Arnstein 1969) | Workshops, survey, co-design of the pilot | Method throughout |
| Monitoring and evaluation | Indicators, baseline, targets, reporting | Section 10 | Method throughout |

**How they complement each other.** PCM is the frame. Sponge City and Nature-based Solutions say *what* to build. Tactical Urbanism and participatory planning say *how to start* and with whom. SUMP and Complete Streets make sure the street still works for mobility. M&E closes the loop. The best fit for an interim student project is the combination **PCM + Sponge City/NbS + Tactical Urbanism**: one gives structure, one gives content, one gives a feasible first step.

## 10. Monitoring and evaluation framework

| Level | Indicator | Baseline | Target | Method | Frequency | Responsible |
|---|---|---|---|---|---|---|
| Output | Trees planted | 0 [D] | 18 [T] | count | once, then yearly survival | Grünflächenamt |
| Output | Unsealed area | 0 [E] | about 239 m² [T] | plans, site check | once | Tiefbauamt |
| Output | Area draining to beds | 0 | about 2,016 m² [T] | drainage plan | once | utility |
| Output | Clear sidewalk width | to measure | at least 1.80 m everywhere [T] | tape measure | before / after | group, city |
| Output | Bike parking spaces | 0 mapped | 32 [T] | count | once | city |
| Outcome | Runoff kept out of sewer | 0 | about 1,188 m³ per year [E/T] | rain gauge + water balance or flow sensor at one inlet | continuous, yearly report | utility, IZS |
| Outcome | Surface temperature of sidewalk at 14:00 on hot days | to measure | lower than today (target set after baseline) | infrared thermometer, fixed points | 5 hot days per summer | IZS / students |
| Outcome | Parking occupancy | to count | under 90 % at peak [T] | counts | 3 times a day, quarterly | city |
| Outcome | People staying (sitting, talking) | to count | increase [T] | observation (Gehl method) | monthly in pilot | students |
| Outcome | Cyclist and pedestrian counts | to count | increase [T] | manual counts | quarterly | students |
| Outcome | Residents' satisfaction | survey | majority positive [T] | survey | before / after | IZS |
| Impact | Vacancy in adjacent buildings | SEKO 2025 data | decrease (long term) | city housing data | every 2 years | Stadtplanungsamt |
| Impact | Transfer to other streets | 0 | at least one more street by 2032 [T] | council decisions | yearly | city |

Water estimate method [E]: rain 0.693 m per year × area draining to beds (about 2,016 m²) × runoff coefficient 0.85 = about 1,188 m³ per year. This is a planning value; real retention depends on soil infiltration, bed volume and heavy-rain overflow.

Reporting: a short public monitoring note after the pilot and yearly after construction.

## 11. Social and ecological benefits, linked

| Ecological effect | Social benefit | Indicator |
|---|---|---|
| Shade and evaporation from trees | Cooler sidewalks; safer for older people in heat | surface temperature; people staying |
| Rainwater stored on site | Less flooding of cellars and crossings in heavy rain | runoff; complaints |
| Planting and soil | Insects and birds; contact with nature | species counts (simple) |
| Less sealed area | Nicer place to sit and meet | dwell counts; survey |
| More space for walking and bikes | Healthier mobility; independent mobility for young and old | counts |

The same tree delivers several benefits at once. This is the main argument for treating the street as green infrastructure, not just as a traffic space.

## 12. Future mobility

- **Bikes and e-bikes**: stands at junctions; space for cargo bikes in corrals.
- **E-mobility**: charging points belong at the sponge modules' parking bays only if the utility can connect them without conflicting with tree pits; otherwise at nearby car parks.
- **Sharing**: a car-sharing station near the tram stop could replace several private cars (to check demand).
- **Public transport**: the tram stop at Salomonstraße is the strength of the location; good walking access to it is part of the design.
- **Flexible design**: parking bays between the beds can later become bike parking, loading zones or seating without rebuilding the beds.

## 13. Short-term and long-term concepts

**Short term (0 to 12 months): "Test the street."** Measure, count, talk, and run the pilot on S3. Cost is low and everything is reversible.

**Long term (3 to 10 years): "Build the sponge."** Construct the sponge strip in phases (S3, S2, S1), designate a bicycle street if the pilot shows it works, and connect Hospitalstraße to a wider green and blue network in the western Gründerzeit.

## 14. Transferability to other parts of Görlitz

The method transfers, the exact design does not. Streets with a similar profile (about 13 to 16 m between facades, four-storey Gründerzeit rows, parking on both sides, no trees) can use the same steps: measure, estimate parking capacity, fit a one-sided sponge strip, test with a reversible pilot. Our script `analysis/build_model.py` can repeat the width and parking calculation for any street in OpenStreetMap. Candidate streets should be chosen with the city using the SEKO priority areas.

## 15. SWOT analysis of the Sponge concept in Görlitz

| Strengths | Weaknesses |
|---|---|
| Uses public space, no dependence on private owners | Loses about 19 % of parking capacity |
| Already named as a model project in SEKO 2025 | Sidewalks still under 2.50 m in parts of S1 and S2 |
| Several benefits at once: water, heat, space, biodiversity | Benefits take years to grow (young trees) |
| Can start with a cheap, reversible pilot | Needs maintenance money and care |
| Good public transport (tram stop) | No measured baseline yet |

| Opportunities | Threats |
|---|---|
| 2024 StVO reform allows orders for climate and urban development reasons | Resistance to parking loss |
| Climate adaptation is a condition in urban development funding | Funding cuts and long approval times |
| Görlitz Gesamtverkehrskonzept 2035+ is being prepared | Utilities may block tree pits |
| IZS research projects and the real-world-lab culture in Görlitz | Heritage authority may restrict trees in front of facades |
| Model for other Gründerzeit streets | Drought and heat stress on young trees |

## 16. International and local examples

| Example | Problem | What was done | Result | Lesson for Görlitz |
|---|---|---|---|---|
| Tåsinge Plads, Copenhagen (2014) | Flooding after the 2011 cloudburst; car-dominated square | First climate-adapted urban space of the Klimakvarter in Østerbro: rain beds, sunken planting, play and seating | Water handled on the surface; more public life (City of Copenhagen) | Climate adaptation and better public space can be one project |
| Zollergasse, Vienna | Hot, sealed street in the 7th district | Sponge-city tree pits, seating, cooling elements | About 70 % of the rainwater now benefits the plants (City of Vienna) | Sponge tree pits work in narrow historic streets |
| Stockholm planting beds | Two thirds of street trees found dead or dying | Structural soil tree pits that also take stormwater; about 2,000 beds rebuilt | Much better tree growth (Embrén; City of Stockholm 2017) | Root volume under the sidewalk is the key detail |
| Barcelona Superblocks (Poblenou 2016, Sant Antoni, Consell de Cent 2023) | Car-dominated grid, little green, heat | Tactical start with paint and planters, then permanent redesign | Model estimate: 667 premature deaths a year preventable with 503 superblocks (Mueller et al. 2020); early resistance in Poblenou | Start tactically, explain early, build after trust |
| Berliner Straße, Görlitz (2015/16) | Traffic in the main shopping street | Traffic trial before a permanent decision (Stadt Görlitz) | Local experience with temporary traffic trials | Görlitz administration already knows trial procedures |

## 17. What happens next (until the final presentation, 2 February 2027)

1. Tape-measure the three segments and photograph today's layout.
2. Count parking occupancy and pedestrians on two days.
3. Short doorstep survey of residents and shops.
4. Meet the Tiefbauamt and Untere Denkmalschutzbehörde to discuss trees and the surroundings permit.
5. Ask the utility about the sewer type and pipes.
6. Update the model and the 3D simulation with measured values.
7. Prepare the booklet using this report's structure.

## References

Arnstein, S. R. (1969). A ladder of citizen participation. *Journal of the American Institute of Planners*, 35(4), 216–224.

Bundesregierung (2024). StVO-Novelle: mehr Spielraum für Länder und Kommunen; new StVO in force since 11 October 2024. https://www.bundesregierung.de/breg-de/service/gesetzesvorhaben/stvo-novelle-2023-2229430

Chan, F. K. S., et al. (2018). "Sponge City" in China: a breakthrough of planning and flood risk management in the urban context. *Land Use Policy*, 76, 772–778.

City of Stockholm (2017). *Plant beds in Stockholm city: a handbook*.

DIN 18040-3:2014-12. Barrierefreies Bauen: Planungsgrundlagen, Teil 3: Öffentlicher Verkehrs- und Freiraum.

DIN 32984. Bodenindikatoren im öffentlichen Raum.

European Commission (2004). *Aid Delivery Methods, Volume 1: Project Cycle Management Guidelines*. Brussels.

European Commission (2015). *Towards an EU Research and Innovation policy agenda for Nature-Based Solutions & Re-Naturing Cities*. Brussels.

FGSV (2006). *Richtlinien für die Anlage von Stadtstraßen (RASt 06)*. Köln.

FGSV (2010). *Empfehlungen für Radverkehrsanlagen (ERA)*. Köln.

FLL (2010). *Empfehlungen für Baumpflanzungen, Teil 2: Standortvorbereitungen für Neupflanzungen; Pflanzgruben und Wurzelraumerweiterung, Bauweisen und Substrate*. Bonn.

Interreg Europe (n.d.). Planting trees the right way (Stockholm model). https://interregeurope.eu/find-policy-solutions/stories/planting-trees-the-right-way

Knippschild, R. (2026). *Ecological and Revitalizing Urban Transformation*, lecture slides, 27 October 2026. TU Dresden / IHI Zittau.

Lydon, M., & Garcia, A. (2015). *Tactical Urbanism: Short-term Action for Long-term Change*. Washington, DC: Island Press.

Mueller, N., et al. (2020). Changing the urban design of cities for health: the superblock model. *Environment International*, 134, 105132.

OpenStreetMap contributors (2026). Map data, Overpass extract 10 December 2026. ODbL 1.0. https://www.openstreetmap.org

Rupprecht Consult (ed.) (2019). *Guidelines for Developing and Implementing a Sustainable Urban Mobility Plan*, 2nd edition. Eltis / European Commission.

Sächsisches Denkmalschutzgesetz (SächsDSchG), §12 Genehmigungspflichtige Vorhaben.

Sächsisches Straßengesetz (SächsStrG), §18 Sondernutzung.

Schneidewind, U. (2014). Urbane Reallabore: ein Blick in die aktuelle Forschungswerkstatt. *pnd online*, III/2014.

Stadt Görlitz (2022). Satzung zum Schutz des Baumbestandes (Baumschutzsatzung).

Stadt Görlitz (2023). Gebietsbezogenes integriertes Handlungskonzept (GIHK), EFRE 2021–2027, Maßnahme "Gründerzeitliche Kernstadt". https://goerlitz.de/uploads/02-Buerger-Dokumente/EFRE_IV/20230125_GIHK_EFRE_2021-2027.pdf

Stadt Görlitz / die STEG (2025). Städtebauliches Entwicklungskonzept "Lebendige Mitte", Vertiefungskonzept "Westliche Gründerzeit", June 2025. https://www.goerlitz.de/uploads/Stadtumbau/2025-07_seko_westl_gruenderzeit_mit_anlagen.pdf

Straßenverkehrs-Ordnung (StVO), §5(4) overtaking distance, §12(3) parking near junctions, §45 traffic orders.

Zöllter, C., Rößler, S., & Knippschild, R. (2024). Probewohnen in Görlitz (Testing the City series). *GAIA*, 33(3).

Weather and Climate (n.d.). Görlitz climate normals 1991–2020: precipitation 693 mm per year. weatherandclimate.com (to be replaced by the DWD source in the booklet).

Photos on the poster: Wikimedia Commons, credited individually on the poster (CC BY, CC BY-SA, CC0).
