"""Go-Görlitz-Go: derive street model and road-space numbers for Hospitalstraße from OpenStreetMap data.
Data © OpenStreetMap contributors (ODbL). Outputs are planning estimates; field measurement required."""
import json,math,statistics
from shapely.geometry import LineString,Polygon,Point,mapping
from shapely.ops import unary_union,linemerge
LAT0,LON0=51.1505,14.9815
KX=111320*math.cos(math.radians(LAT0)); KY=110574
def P(lat,lon): return ((lon-LON0)*KX,(lat-LAT0)*KY)
A=json.load(open('osm/hospitalstrasse_area.json'))['elements']
S=json.load(open('osm/streets.json'))['elements']
# ---- buildings
blds=[]
for e in A:
    t=e.get('tags',{})
    if 'building' in t and e['type']=='way' and len(e['geometry'])>3:
        g=[P(p['lat'],p['lon']) for p in e['geometry']]
        pg=Polygon(g).buffer(0)
        if pg.is_empty or pg.area<8: continue
        blds.append((pg,t,e['id']))
B=unary_union([b for b,_,_ in blds])
segs={e['id']:(LineString([P(p['lat'],p['lon']) for p in e['geometry']]),e['tags']) for e in S if e['tags'].get('name')=='Hospitalstraße'}
order=[1174890399,4269483,1175762034]
centre=linemerge([segs[i][0] for i in order+[1222070959]])
tram=unary_union([LineString([P(p['lat'],p['lon']) for p in e['geometry']]) for e in A if e.get('tags',{}).get('railway')=='tram'])
def side_dists(L,step=4):
    out=[]
    for i in range(1,int(L.length//step)):
        d=i*step; p=L.interpolate(d); q=L.interpolate(min(d+1,L.length))
        dx,dy=q.x-p.x,q.y-p.y; m=math.hypot(dx,dy); nx,ny=-dy/m,dx/m
        r=[]
        for s in (1,-1):
            ray=LineString([(p.x,p.y),(p.x+s*nx*30,p.y+s*ny*30)]); x=ray.intersection(B)
            r.append(None if x.is_empty else min(Point(p.x,p.y).distance(g) for g in (x.geoms if hasattr(x,'geoms') else [x])))
        out.append(r)
    return out
seginfo=[]
names={1174890399:'S1 Krölstraße to Dresdener Straße',4269483:'S2 Dresdener Straße to Salomonstraße (tram crossing)',1175762034:'S3 Salomonstraße to Jakobstraße'}
for sid in order:
    L,t=segs[sid]; sd=side_dists(L)
    lefts=[a for a,b in sd if a and b and a+b<17]; rights=[b for a,b in sd if a and b and a+b<17]
    tot=[a+b for a,b in sd if a and b and a+b<17]
    seginfo.append(dict(id=sid,name=names[sid],length_m=round(L.length,1),
        width_median_m=round(statistics.median(tot),1),width_min_m=round(min(tot),1),width_max_m=round(max(tot),1),
        left_median_m=round(statistics.median(lefts),2),right_median_m=round(statistics.median(rights),2),samples=len(tot),
        osm_parking={k:v for k,v in t.items() if k.startswith('parking') and k.endswith(('left','right','both'))},
        maxspeed=t.get('maxspeed'),surface=t.get('surface'),sidewalk_surface=t.get('sidewalk:both:surface')))
for s in seginfo: print(s)
# ---- trees & street furniture near street
trees=[];
for e in A:
    t=e.get('tags',{})
    if e['type']=='node' and t.get('natural')=='tree':
        p=P(e['lat'],e['lon'])
        if centre.distance(Point(p))<10: trees.append(p)
print('existing trees within 10 m of centreline:',len(trees))
# ---- parking capacity estimate
STALL=5.7      # m per parallel stall (EAR 05 value; to verify)
JUNC=5.0       # StVO §12(3) no parking within 5 m of junctions
GATES=0.10     # share of kerb lost to gates/driveways/hydrants (assumption, to count in field)
TRAMZONE=15.0  # m per side kept free near tram crossing/stop (assumption)
def stalls(length,ends=2,extra=0.0):
    usable=(length-ends*JUNC-extra)*(1-GATES)
    return max(0,int(usable//STALL))
L1,L2,L3=[s['length_m'] for s in seginfo]
existing={'S1':stalls(L1),            # one side only (OSM: parking:right=lane, left no_parking)
          'S2':2*stalls(L2,extra=TRAMZONE),
          'S3':2*stalls(L3,extra=TRAMZONE)}
MOD_TREE=6.6; MOD=MOD_TREE+2*STALL     # sponge module: tree pit/rain garden + 2 stalls
def strip_modules(length,extra=0): 
    usable=(length-2*JUNC-extra)*(1-GATES); return usable/MOD
mods={'S2':strip_modules(L2,TRAMZONE),'S3':strip_modules(L3,TRAMZONE)}
proposed={'S1':existing['S1'],   # sponge strip on the side that has no parking today
          'S2':stalls(L2,extra=TRAMZONE)+int(mods['S2'])*2,
          'S3':stalls(L3,extra=TRAMZONE)+int(mods['S3'])*2}
trees_S1=int((L1-2*JUNC)*(1-GATES)//10)   # continuous strip, tree every ~10 m
trees_new=trees_S1+int(mods['S2'])+int(mods['S3'])
ex_total=sum(existing.values()); pr_total=sum(proposed.values())
# pilot (0-12 months): the S3 block is laid out exactly like the proposal, but with movable planters,
# benches and bike corrals instead of built tree pits. S1 and S2 stay as today.
pilot={'S1':existing['S1'],'S2':existing['S2'],'S3':proposed['S3']}; pi_total=sum(pilot.values())
layout=dict(stalls_per_side={'S1':stalls(L1),'S2':stalls(L2,extra=TRAMZONE),'S3':stalls(L3,extra=TRAMZONE)},
            modules={'S2':int(mods['S2']),'S3':int(mods['S3'])},trees_S1=trees_S1,tram_end={'S2':'end','S3':'start'})
print('parking existing',existing,ex_total,'proposed',proposed,pr_total,'change',pr_total-ex_total,round(100*(pr_total-ex_total)/ex_total,1),'%')
print('new trees',trees_new)
# ---- cross-sections (m). EXISTING split is an ASSUMPTION fitted to the OSM-derived width; to be tape-measured.
X={
 'A_existing':[('Sidewalk',2.30,'ped'),('Parking',2.00,'park'),('Carriageway (two-way, Zone 30, bikes mixed)',5.50,'car'),('Parking',2.00,'park'),('Sidewalk',2.30,'ped')],
 'A_proposed':[('Sidewalk',2.50,'ped'),('Sponge strip: tree pits / rain gardens alternating with parking bays',2.20,'green'),('Carriageway (two-way, Zone 30, bikes mixed / bicycle street option)',4.75,'car'),('Parking (one side kept)',2.00,'park'),('Sidewalk',2.65,'ped')],
 'A_pilot':[('Sidewalk',2.30,'ped'),('Pilot: planters, benches, bike corrals in former parking lane',2.00,'green'),('Carriageway (unchanged)',5.50,'car'),('Parking (kept)',2.00,'park'),('Sidewalk',2.30,'ped')],
}
for k,v in X.items(): print(k,round(sum(w for _,w,_ in v),2))
# share of width by user group
def shares(sec,strip_parking_share=0.0):
    agg={}
    for n,w,c in sec:
        if c=='green' and strip_parking_share:
            agg['park']=agg.get('park',0)+w*strip_parking_share; agg['green']=agg.get('green',0)+w*(1-strip_parking_share)
        else: agg[c]=agg.get(c,0)+w
    tot=sum(agg.values()); return {k:round(100*v/tot,1) for k,v in agg.items()}, {k:round(v,2) for k,v in agg.items()}
SPS=2*STALL/MOD
print('share existing',shares(X['A_existing'])); print('share proposed',shares(X['A_proposed'],SPS))
# ---- water balance (planning estimate)
RAIN=0.693   # m/yr, Görlitz 1991–2020 normal
area_street=sum(s['length_m']*s['width_median_m'] for s in seginfo)
unsealed=trees_S1*0+ (L1-10)*0.9*2.0*0.5 + (int(mods['S2'])+int(mods['S3']))*MOD_TREE*2.2
catch_per_mod=MOD*(4.75/2+2.5+2.2)    # half carriageway + sidewalk + strip drain to each module
disconnected=min(area_street, (int(mods['S2'])+int(mods['S3']))*catch_per_mod + (L1-10)*(4.75/2+2.4+2.0))
retained=RAIN*disconnected*0.85
print('street area',round(area_street),'m2; unsealed',round(unsealed),'m2; disconnected catchment',round(disconnected),'m2; runoff kept out of sewer ~',round(retained),'m3/yr')
model=dict(meta=dict(source='OpenStreetMap contributors (ODbL), extract via Overpass API on 2026-12-10',crs='local metres, origin 51.1505N 14.9815E',
        notes='Facade-to-facade widths derived from OSM building footprints; cross-section splits are assumptions until tape-measured.'),
    segments=seginfo,existing_trees=len(trees),parking=dict(existing=existing,proposed=proposed,pilot=pilot,total_existing=ex_total,total_proposed=pr_total,total_pilot=pi_total,layout=layout,
        assumptions=dict(stall_m=STALL,junction_clear_m=JUNC,gate_share=GATES,tram_zone_m=TRAMZONE,module_m=MOD)),
    new_trees=trees_new,sections={k:[dict(label=n,width=w,use=c) for n,w,c in v] for k,v in X.items()},
    shares=dict(existing=shares(X['A_existing'])[0],proposed=shares(X['A_proposed'],SPS)[0]),
    water=dict(rain_m_per_yr=RAIN,street_area_m2=round(area_street),unsealed_m2=round(unsealed),disconnected_catchment_m2=round(disconnected),runoff_retained_m3_per_yr=round(retained)),
    centreline=[list(map(lambda v:round(v,2),c)) for c in centre.coords],
    segment_lines={str(sid):[list(map(lambda v:round(v,2),c)) for c in segs[sid][0].coords] for sid in order},
    tram=[[list(map(lambda v:round(v,2),c)) for c in g.coords] for g in (tram.geoms if hasattr(tram,'geoms') else [tram]) if g.distance(centre)<60],
    trees=[[round(x,2),round(y,2)] for x,y in trees],
    buildings=[dict(id=i,levels=int(t.get('building:levels','4')) if str(t.get('building:levels','4')).isdigit() else 4,
        heritage=t.get('heritage'),street=t.get('addr:street'),no=t.get('addr:housenumber'),
        poly=[[round(x,2),round(y,2)] for x,y in list(b.exterior.coords)[:-1]]) for b,t,i in blds if b.distance(centre)<45 and b.geom_type=='Polygon'])
json.dump(model,open('../public/data/hospitalstrasse_model.json','w'),separators=(',',':'),ensure_ascii=False)
print('buildings in model',len(model['buildings']),'tram parts',len(model['tram']))
