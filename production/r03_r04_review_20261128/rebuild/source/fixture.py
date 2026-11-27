from shapely.geometry import Point,LineString
from shapely.affinity import scale
from shapely.ops import unary_union
from pathlib import Path
import json
P=Path(__file__).resolve().parents[1]
parts=[]
for x,y,rx,ry in [(640,360,250,168),(220,170,129,95),(1060,174,129,96),(230,550,137,96),(1050,550,137,95)]:
 parts.append(scale(Point(x,y).buffer(1,quad_segs=24),rx,ry))
for v in [[(300,184),(365,234),(400,307),(480,337)],[(980,184),(910,234),(880,307),(800,337)],[(320,545),(370,507),(395,450),(480,413)],[(960,545),(909,507),(885,450),(800,413)],[(640,235),(640,75)]]:
 parts.append(LineString(v).buffer(28,quad_segs=8))
shape=unary_union(parts).buffer(14).buffer(-14).simplify(3.5,preserve_topology=True)
coords=list(shape.exterior.coords)[:-1]
json.dump([[round(x,2),round(y,2)] for x,y in coords],open(P/'qa/curved_fixture.json','w'))
