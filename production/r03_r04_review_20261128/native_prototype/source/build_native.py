from PIL import Image, ImageDraw
from pathlib import Path
import json, math, random, zipfile, io
from collections import Counter
P=Path(__file__).resolve().parent.parent
# Original native pixel silhouettes, no imported or rescaled art. Each cap, cliff foot,
# facet boundaries and accent placement is authored separately in screen coordinates.
# Canvas 40x64, anchor x=20. Depth is down-screen, actual world footprint is separate.
# cap polygon clockwise, then visible front ridge index path; three cliff ribs each.
# palette: void shadow, deep crevice, purple dark side, blue dark side, side mid,
# side light, cap body, cap mottling, cap edge, top highlight, mineral dark/mid/light.
C=['#17121e','#211b2c','#302a3d','#37384b','#42495b','#505e70','#48586c','#566779','#69848e','#8aa5ad','#203b46','#315861','#548c90']
# Each cap deliberately has asymmetric steps and breaks. 12 authored shapes.
# visible face groups are separate stepped foot forms, not identical scaled sprites.
CAPS=[
 [(7,10),(10,7),(15,7),(17,5),(25,5),(27,7),(31,8),(33,12),(32,16),(29,18),(24,19),(19,18),(14,20),(9,18),(6,15)],
 [(5,12),(8,8),(12,7),(18,8),(22,6),(29,7),(32,10),(35,12),(35,16),(30,18),(25,17),(22,20),(15,19),(11,17),(6,17)],
 [(11,6),(17,5),(21,7),(25,6),(29,9),(30,12),(32,15),(29,18),(26,19),(23,22),(17,20),(12,19),(8,15),(8,10)],
 [(4,12),(8,9),(14,8),(17,10),(23,9),(27,10),(31,13),(32,17),(29,20),(23,20),(19,18),(15,21),(10,19),(5,17)],
 [(10,10),(12,7),(18,6),(22,8),(27,7),(31,11),(30,15),(32,17),(27,20),(21,19),(17,21),(11,18),(8,14)],
 [(6,9),(11,7),(15,8),(21,6),(26,7),(29,10),(33,11),(34,15),(30,18),(27,18),(23,20),(18,18),(13,19),(9,16),(6,15)],
 [(9,8),(15,6),(20,7),(25,5),(30,8),(32,12),(30,14),(31,18),(26,20),(20,19),(15,21),(10,19),(7,16),(7,12)],
 [(4,13),(8,10),(14,11),(18,9),(25,9),(27,11),(33,11),(35,15),(32,18),(27,19),(21,20),(18,18),(13,20),(8,18),(5,17)],
 [(13,12),(17,10),(22,11),(25,14),(24,18),(20,20),(15,18),(12,16)],
 [(11,12),(16,10),(19,11),(23,10),(27,14),(26,17),(22,20),(18,19),(15,21),(10,17)],
 [(14,10),(19,8),(23,10),(25,14),(23,17),(20,18),(15,16),(12,14)],
 [(9,13),(13,10),(19,11),(23,9),(28,12),(30,16),(26,19),(20,20),(15,18),(11,19),(8,16)],
]
# each archetype independent side silhouette, rib tips, heights and bevel breaks
# front ridges are chosen by explicit x coordinates. Minor stones intentionally short.
SIDES=[(6,34,41,35,29),(6,36,39,32,37),(8,32,43,37,35),(4,33,29,36,32),(8,33,38,43,32),(6,35,34,41,36),(7,32,42,33,39),(4,36,31,38,34),(12,26,27,31,26),(10,27,31,26,30),(12,25,26,29,24),(8,30,30,33,27)]
# Broad chips, rim glints and small surface clusters are authored per asset, rather than noise.
CHIPS=[[(10,10),(24,7),(30,13),(13,17),(25,17)],[(9,10),(17,10),(26,8),(31,15),(20,17)],[(12,9),(22,8),(27,14),(13,17),(22,19)],[(7,14),(16,11),(24,12),(28,17),(13,19)],[(12,10),(21,9),(28,12),(13,16),(23,18)],[(10,10),(20,8),(26,10),(30,14),(15,17)],[(12,9),(21,8),(28,11),(12,17),(25,18)],[(8,13),(17,12),(26,11),(31,15),(22,18)],[(16,13),(22,14),(18,17)],[(14,13),(23,13),(20,17)],[(16,11),(22,12),(18,15)],[(12,13),(21,12),(26,15),(16,17)]]
# Different fracture patterns in the top surface, kept subtle, not outlined mosaic.
CRACKS=[[(15,8),(16,11),(19,12),(18,14)],[(28,9),(26,12),(27,14)],[(12,12),(15,13),(16,16)],[(22,11),(20,14),(23,15),(22,17)],[(19,8),(18,11),(21,13)],[(13,9),(15,12),(14,14)],[(27,10),(24,13),(25,16)],[(15,12),(17,14),(16,17)],[(18,12),(19,14)],[(22,13),(20,15)],[(19,10),(19,13)],[(14,12),(16,14),(19,14)]]

def build(i):
    # Wider top-facing slate surface, matching the guide's visible chunky cap.
    def cap_point(p): return (p[0],round(13+(p[1]-13)*(1.26 if i<8 else 1.12)))
    cap=[cap_point(p) for p in CAPS[i]]; xmin,xmax,a,b,c=SIDES[i]; mid=(xmin+xmax)//2
    im=Image.new('RGBA',(40,64)); d=ImageDraw.Draw(im)
    # Draw deeper cliff geometry directly on a 64px canvas; no image scaling.
    # Each source vertex below the upper lip is moved in projected space.
    cliff=True
    depth=[1.60,1.43,1.72,1.52,1.67,1.48,1.73,1.41,1.25,1.30,1.22,1.28][i]
    def project(point):
        x,y=point; return x, round(20+(y-20)*depth) if cliff and y>20 else y
    def poly(points,k): d.polygon([project(p) for p in points],fill=C[k])
    def line(points,k): d.line([project(p) for p in points],fill=C[k],width=1)
    # Irregular wall base and dark continuous cut face. Front extends downward in projection.
    topL=(xmin,14 if i<8 else 15); topR=(xmax-1,15 if i<8 else 16)
    # A broken stepped cliff base: squat blocks, long cracks and narrow spurs coexist.
    tip=[(xmin+1,25),(xmin+2,a-8),(xmin+3,a-3),(xmin+5,a-2),(xmin+7,a-2),(xmin+8,a-6),(mid-5,b-7),(mid-4,b-2),(mid-2,b-1),(mid+1,b-2),(mid+2,b-7),(mid+5,c-6),(xmax-8,c-2),(xmax-6,c-1),(xmax-4,c-3),(xmax-3,c-8),(xmax-2,23)]
    if i in (0,3,5): tip[2:5]=[(xmin+3,a-4),(xmin+4,a-1),(xmin+7,a-1)]
    if i in (1,4,7): tip[7:10]=[(mid-4,b-4),(mid-3,b-1),(mid+1,b-1)]
    if i in (2,6): tip[12:15]=[(xmax-9,c-4),(xmax-7,c-1),(xmax-5,c-1)]
    poly([topL,topR]+tip[::-1],1)
    # left and right coherent cliff plates, staggered joints and tapering feet
    poly([(xmin+1,16),(mid-3,18),(mid-4,24),(mid-6,a-7),(xmin+5,a-1),(xmin+3,a-6)],3)
    poly([(mid-3,17),(mid+4,18),(mid+3,26),(mid+1,b-4),(mid-2,b-1),(mid-4,b-5),(mid-6,25)],2)
    poly([(mid+4,17),(xmax-2,15),(xmax-3,23),(xmax-5,c-5),(xmax-7,c-1),(mid+5,c-6),(mid+2,26)],2 if i%3 else 3)
    # Deep continuous vertical seams with stepped splits and side facets.
    poly([(xmin+2,18),(xmin+6,19),(xmin+7,23),(xmin+6,a-8),(xmin+4,a-4),(xmin+3,26)],4)
    poly([(mid-3,22),(mid-1,25),(mid-2,b-5),(mid-4,b-5),(mid-5,27)],3)
    poly([(xmax-8,19),(xmax-5,18),(xmax-4,23),(xmax-7,c-7),(xmax-9,c-5)],3)
    if i%3==0: poly([(mid+1,21),(mid+5,22),(mid+4,27),(mid+1,30),(mid,27)],4)
    # Tiered, predominantly vertical excavation faces. Each major block has a short
    # stepped fracture shelf and long dark ribs below, instead of a triangular point.
    if i<8:
        poly([(xmin+1,16),(xmin+9,18),(xmin+10,22),(xmin+8,25),(xmin+4,25),(xmin+2,23)],3)
        poly([(xmin+2,17),(xmin+6,18),(xmin+7,21),(xmin+4,23),(xmin+2,22)],4)
        poly([(mid-6,19),(mid+1,19),(mid+3,23),(mid+1,27),(mid-2,28),(mid-5,25)],3)
        poly([(mid+4,18),(xmax-3,16),(xmax-3,22),(xmax-6,25),(mid+5,24)],3)
        line([(mid-5,21),(mid-2,21),(mid,23)],4)
        # Left exposed ribs, broad bases narrowed only at tip.
        poly([(xmin+3,26),(xmin+6,27),(xmin+6,a-5),(xmin+5,a-2),(xmin+3,a-5)],3)
        if i%3!=1: line([(xmin+3,28),(xmin+3,a-7)],4)
        if i in (0,2,4,6):
            # recessed adjoining vertical slab, an actual block of pixels not noise
            v=xmin+8; poly([(v,28),(v+2,27),(v+3,30),(v+2,a-8),(v,a-6),(v-1,32)],2)
            line([(v,29),(v+1,30),(v,a-9)],3)
        poly([(mid-3,28),(mid+1,28),(mid,b-5),(mid-2,b-3),(mid-3,b-6)],3)
        if i%2==0: line([(mid-2,30),(mid-2,b-5)],4)
    # Upper ledges fracture horizontally, leaving dark channels between strata.
    line([(xmin+1,21),(xmin+4,22),(xmin+7,21),(mid-5,23)],1)
    line([(mid+4,23),(mid+7,22),(xmax-5,23),(xmax-3,22)],1)
    if i<8:
        poly([(xmin+3,24),(xmin+7,23),(xmin+9,25),(xmin+7,27),(xmin+4,26)],3)
        line([(xmin+4,24),(xmin+7,24)],4)
        poly([(mid+2,25),(mid+6,24),(mid+7,27),(mid+4,29),(mid+2,28)],3)
        if i%2==0: line([(mid+3,25),(mid+5,25)],4)
    # Sparse mineral deposits on structural crevice, not a uniform vertical decoration.
    if i in (0,2,4,6,9):
        m=xmin+7 if i in (0,4,9) else mid+3
        z=min(a,b,c)-2
        poly([(m-1,23),(m+1,23),(m+2,25),(m+1,29),(m+1,z),(m-1,z-3),(m-2,28)],10)
        line([(m,24),(m,27),(m-1,29),(m-1,z-4)],11)
        d.point(project((m,25)),fill=C[12]);d.point(project((m-1,29)),fill=C[12])
        if i in (2,6):
            line([(m+4,24),(m+3,28),(m+4,z-5)],10)
            d.point(project((m+3,28)),fill=C[11])
        # A second irregular turquoise seam on selected deep faces.
        if i in (0,4):
            q=mid+3; end=min(b-3,c-3)
            if end>30:
                poly([(q,24),(q+2,25),(q+1,28),(q+1,end),(q-1,end-3),(q-1,29)],10)
                line([(q,26),(q,29),(q-1,end-4)],11)
    # Cap drawn last, separate top and dark bevel. Pure pixel polygons.
    cliff=False
    poly(cap,4)
    cx=sum(x for x,y in cap)/len(cap);cy=sum(y for x,y in cap)/len(cap)
    inset=[(round(x+(cx-x)*.085),round(y+(cy-y)*.15)) for x,y in cap]
    poly(inset,6)
    # asymmetric top planes: retain large slate surface, small color changes
    # broad facets intentionally low contrast
    x0,y0=cap[1]; x1,y1=cap[3]
    if i<8:
        q=(round(cx),round(cy)); poly([(x0+1,y0+1),(x1,y1+2),(q[0]-1,q[1]-1),(q[0]-5,q[1]+1),(x0+2,y0+5)],7)
    # Rim highlights broken into tiny stepped segments, darker facing edge.
    for j in range(len(cap)):
        x,y=cap[j];xx,yy=cap[(j+1)%len(cap)]
        if (y+yy)*.5 < cy+1:
            # Break the edge glint; a continuous bright outline reads as a cartoon icon.
            if (j+i)%3!=1: line([(x,y),(xx,yy)],8)
            else: line([(x,y),(xx,yy)],7)
            if (j+i)%4==0:
                d.point((x,y),fill=C[9]);
        elif j%3!=1: line([(x,y),(xx,yy)],5)
    # Draw authored small clusters on cap, constrained by cap mask.
    mask=Image.new('1',im.size);ImageDraw.Draw(mask).polygon(inset,fill=1)
    for k,(x,y) in enumerate(map(cap_point,CHIPS[i])):
        if mask.getpixel((x,y)):
            d.point((x,y),fill=C[8 if k%3==0 else 7]);
            if mask.getpixel((x+1,y)) and k%2==0:d.point((x+1,y),fill=C[8 if k==0 else 7]);
            if mask.getpixel((x,y+1)) and k%3==1:d.point((x,y+1),fill=C[5]);
            if k%4==0 and mask.getpixel((x-1,y+1)):d.point((x-1,y+1),fill=C[7]);
            if k%3==0 and mask.getpixel((x,y-1)):d.point((x,y-1),fill=C[8]);
    tmp=Image.new('1',im.size);ImageDraw.Draw(tmp).line([cap_point(p) for p in CRACKS[i]],fill=1,width=1)
    for y in range(64):
        for x in range(40):
            if tmp.getpixel((x,y)) and mask.getpixel((x,y)):d.point((x,y),fill=C[5])
    im.save(P/'sprites'/f'rock_{i:02d}.png')
    return im

def room_preview(name,poly,seed=12):
    W,H=640,360
    bg=Image.new('RGBA',(W,H),'#18121c'); floor=Image.new('RGBA',(W,H));
    src=Image.open(P/'reference'/'rock_ground.png').convert('RGBA')
    for y in range(0,H,128):
        for x in range(0,W,128):
            k=(x//128+y//128*3)%4;floor.paste(src.crop((k*128,0,k*128+128,128)),(x,y))
    mask=Image.new('L',(W,H));ImageDraw.Draw(mask).polygon(poly,fill=255);bg.paste(floor,(0,0),mask)
    # Sample along the contour, with separate footprint (boundary) and projected cap.
    # Visual-only fixture: no game collision changes. Full native sprite drawn in the
    # preview at boundary, to test projection before collision integration.
    lens=[math.dist(poly[i],poly[(i+1)%len(poly)]) for i in range(len(poly))];total=sum(lens)
    area=sum(poly[i][0]*poly[(i+1)%len(poly)][1]-poly[(i+1)%len(poly)][0]*poly[i][1] for i in range(len(poly)))
    sign=1 if area>=0 else -1
    def at(t):
        t=t%total
        for j,l in enumerate(lens):
            if t<l and l>0:
                a,b=poly[j],poly[(j+1)%len(poly)];u=t/l
                return a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u
            t-=l
        return poly[0]
    rng=random.Random(seed); t=0; placements=[]; main=[]
    while t<total:
        x,y=at(t); lx,ly=at(t-12);rx,ry=at(t+12);norm=math.hypot(rx-lx,ry-ly) or 1; nx=sign*(ry-ly)/norm;ny=-sign*(rx-lx)/norm
        # Native cap is offset outwards. Back/north walls terminate near the ground boundary;
        # foreground walls extend down-screen from the lip. Side caps remain wide.
        i=rng.choice(list(range(8)))
        sp=SPRITES[i]; capwidth=max(a[0] for a in CAPS[i])-min(a[0] for a in CAPS[i]);capheight=max(a[1] for a in CAPS[i])-min(a[1] for a in CAPS[i]);
        offset=(abs(nx)*capwidth*.47+abs(ny)*capheight*.40)
        anchor_x=round(x+nx*offset);anchor_y=round(y+max(0,ny)*offset-max(0,-ny)*(sp.getbbox()[3]-13-2))
        # avoid edge clipping in fixtures: placement is reported, not silently scaled.
        placements.append((anchor_y,anchor_x,i)); main.append((anchor_y,anchor_x,i))
        # A smaller broken rock shoulders a main cap at selected joins.
        if rng.random()<.40:
            j=rng.choice(range(8,12)); shift=rng.uniform(5,9)
            placements.append((round(anchor_y+ny*5+nx*shift),round(anchor_x+nx*5-ny*shift),j))
        t+=max(10,(abs(ny)*capwidth*.86+abs(nx)*capheight*1.05)*rng.uniform(.79,.98))
    # Repair projected corner gaps with narrower shoulder blocks.
    for j,(ay,ax,i) in enumerate(main):
        by,bx,_=main[(j+1)%len(main)]
        gap=math.hypot(bx-ax,by-ay)
        if gap>23:
            steps=math.ceil(gap/16)
            for k in range(1,steps):
                u=k/steps; placements.append((round(ay+(by-ay)*u),round(ax+(bx-ax)*u),8+(j+k)%4))
    # Deep contact shadow under connected wall. A 3px outward band ties rock feet
    # to the walkable ground; does not alter floor source.
    from PIL import ImageFilter, ImageChops
    border=ImageChops.subtract(mask.filter(ImageFilter.MaxFilter(7)),mask)
    bg.paste('#211b2c',(0,0,W,H),border)
    # depth-sort, full sprite compositing at native size
    for y,x,i in sorted(placements):
        bg.alpha_composite(SPRITES[i],(x-20,y-13))
    bg.save(P/'preview'/f'{name}.png')
    clipped=sum(1 for y,x,i in placements if (x-20+SPRITES[i].getbbox()[0]<0 or y-13+SPRITES[i].getbbox()[1]<0 or x-20+SPRITES[i].getbbox()[2]>W or y-13+SPRITES[i].getbbox()[3]>H))
    return {'name':name,'placements':len(placements),'clipped_sprites':clipped,'geometry':'visual fixture only; not collision or runtime approved'}

if __name__=='__main__':
    SPRITES=[build(i) for i in range(12)]
    from PIL import ImageFont
    sheet=Image.new('RGBA',(480,332),'#18121c');d=ImageDraw.Draw(sheet)
    for i,im in enumerate(SPRITES):
        x=i%6*80;y=i//6*166;sheet.alpha_composite(im.resize((80,128),Image.Resampling.NEAREST),(x,y));d.text((x+22,y+133),f'{i:02d}',fill='white')
    sheet.save(P/'preview'/'archetypes_2x.png')
    # use same room shapes as previous test, plus an authored representative curve
    actual=[tuple(p) for p in json.load(open(P/'reference'/'room_profile.json'))]
    # pad fixture extents only; no change to actual game's world geometry
    straight=[(45,82),(595,82),(595,291),(45,291)]
    curve=[(65,99),(86,77),(133,66),(167,82),(198,77),(225,55),(274,55),(298,81),(343,92),(382,73),(421,64),(462,75),(496,58),(545,70),(577,99),(591,145),(573,186),(590,228),(568,282),(525,298),(485,288),(451,309),(399,300),(371,280),(331,295),(279,312),(233,298),(202,275),(160,292),(115,305),(77,282),(56,248),(71,212),(46,171),(49,132)]
    arena=[(75,100),(113,65),(203,58),(268,75),(318,62),(372,75),(437,58),(527,65),(565,100),(590,160),(570,224),(545,275),(483,303),(410,291),(343,310),(275,310),(208,291),(137,303),(86,269),(64,220),(51,161)]
    tests=[room_preview('straight',straight,11),room_preview('curved',[(x,round(80+(y-55)*.79)) for x,y in curve],12),room_preview('arena',[(x,round(80+(y-55)*.79)) for x,y in arena],13),room_preview('actual_room_geometry',actual,14)]
    records=[]
    import hashlib
    for i,im in enumerate(SPRITES):
        pixels=list(im.getdata()); a=set(p[3] for p in pixels); assert a=={0,255}; assert im.size==(40,64); assert set(p[:3] for p in pixels if p[3]) <= {tuple(bytes.fromhex(v[1:])) for v in C};records.append({'id':i,'sha256':hashlib.sha256(im.tobytes()).hexdigest(),'colors':len(set(p for p in pixels if p[3])),'opaque_pixels':sum(p[3]>0 for p in pixels)})
    assert len({x['sha256'] for x in records})==12
    (P/'qa'/'native_validation.json').write_text(json.dumps({'sprites':records,'tests':tests,'palette':C,'scope':'Native PNG format and visual fixture validation only. No runtime integration.'},indent=2))
