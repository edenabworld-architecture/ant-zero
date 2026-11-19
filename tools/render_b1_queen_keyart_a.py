#!/usr/bin/env python3
"""Deterministic ANT//ZERO B1 queen-floor pixel keyart authoring source.

This is an offline, fixed-pixel art build. It does not modify the game runtime,
does not use generative image services, and never claims human art approval.
"""
from __future__ import annotations

import hashlib
import json
import os
from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "production" / "art" / "b1_queen_room_a"
EVIDENCE = ROOT / "docs" / "studio" / "evidence"
W, H = 640, 360

P = {
    "void": "#090711", "deep": "#100c17", "soil0": "#17111a", "soil1": "#211722",
    "soil2": "#2c1e27", "soil3": "#3a282d", "edge": "#4c363b", "rim": "#6a4a43",
    "floor0": "#100c16", "floor1": "#17111d", "floor2": "#211827", "dust": "#5f4059",
    "root0": "#241719", "root1": "#49312d", "root2": "#765143", "root_hi": "#a77a5c",
    "silk0": "#4a4146", "silk1": "#71635f", "silk2": "#a69382", "egg0": "#87776a",
    "egg1": "#c5b69c", "egg2": "#f0dfbc", "queen0": "#251a22", "queen1": "#56383a",
    "queen2": "#80534b", "queen3": "#b17a64", "queen_hi": "#e0ad84", "leg": "#725143",
    "warm": "#d69a58", "warm_hi": "#ffd994", "cool": "#6c91b7", "fungus": "#9a72c1",
    "fungus_hi": "#e1bafa", "resin": "#9e622f", "resin_hi": "#e5a958", "green": "#506745",
    "green_hi": "#8ba36d", "black": "#050409"
}

# Authored functional clusters. Coordinates are fixed deliberately: nursery,
# offering, royal care and two edge fungus beds. The central movement lane is
# reserved as negative space instead of being filled with ambient props.
LAYOUT = {
    "brood_rows": (
        (113, 128, 6, -1), (137, 127, 7, 1), (162, 128, 7, -1), (186, 130, 6, 1),
        (98, 148, 6, 1), (124, 147, 7, -1), (150, 148, 7, 0),
        (176, 147, 7, 1), (201, 149, 6, -1),
        (111, 166, 6, -1), (137, 165, 7, 1), (164, 166, 7, -1), (189, 165, 6, 1),
    ),
    "fungus_beds": (
        (55, 219, 1, 1), (69, 231, 1, -1), (84, 219, 1, 1),
        (574, 156, 1, -1), (591, 167, 1, 1), (566, 181, 1, -1),
    ),
    "royal_attendants": ((385, 288, 1), (514, 302, 1), (551, 288, -1)),
    "offering_seeds": ((249, 232), (254, 241), (259, 226)),
    "offering_pellets": ((286, 229), (292, 237), (286, 245)),
}

# QA6 anatomy anchors are explicit production data rather than incidental lines.
QUEEN_LIMBS = (
    ((502,216),(489,202),(473,188),(458,177),(444,177)),
    ((520,211),(520,193),(512,176),(501,165),(488,165)),
    ((538,216),(552,202),(568,190),(584,184),(597,189)),
    ((502,230),(487,248),(472,268),(457,281),(444,283)),
    ((520,234),(522,255),(516,277),(505,293),(492,300)),
    ((538,233),(553,248),(570,263),(586,273),(599,269)),
)
QUEEN_ANTENNAE = (
    ((565,198),(570,183),(581,173),(594,174)),
    ((575,199),(584,186),(598,185),(607,193)),
)

# QA7 macro/mid-scale environment anchors. These are deliberately bounded
# geological and nursery structures, never ambient random prop scatter.
ENVIRONMENT_ANCHORS = {
    "strata_shelves": (
        ((35,119),(57,103),(82,97),(105,101)),
        ((110,83),(141,76),(174,82),(201,79),(230,87)),
        ((238,91),(263,82),(291,86)),
        ((356,83),(385,76),(417,84),(446,79)),
        ((451,88),(483,82),(516,90),(542,92)),
        ((548,96),(571,107),(589,132)),
        ((42,286),(60,305),(88,317),(125,323),(159,322)),
        ((482,322),(516,317),(551,304),(578,283)),
    ),
    "wall_buttresses": (
        ((31,142),(47,116),(67,102),(78,112),(62,137),(50,169)),
        ((96,91),(123,78),(145,83),(134,101),(111,108)),
        ((208,91),(229,80),(250,89),(240,105),(218,108)),
        ((412,91),(435,79),(458,87),(448,103),(424,108)),
        ((526,98),(550,91),(572,107),(579,127),(560,121),(543,111)),
        ((548,307),(572,290),(590,264),(596,283),(580,310),(559,324)),
    ),
    "excavation_scallops": (
        (55,151,1),(48,190,1),(49,231,1),(75,288,0),
        (118,101,0),(190,96,0),(263,101,0),(389,96,0),
        (488,99,0),(566,118,0),(590,164,-1),(588,215,-1),
    ),
    "nursery_membranes": (
        ((79,137),(101,118),(135,109),(170,112),(202,129),(211,143),(192,147),(153,141),(111,143)),
        ((75,151),(100,139),(137,136),(177,139),(211,151),(207,164),(181,169),(140,163),(101,168),(80,161)),
        ((87,171),(111,161),(147,160),(184,164),(204,174),(191,184),(152,190),(112,185),(91,181)),
    ),
    "nursery_root_anchors": (
        ((70,116),(83,126),(91,143)),
        ((103,101),(108,115),(110,132)),
        ((139,96),(142,109),(143,128)),
        ((176,99),(175,113),(178,133)),
        ((207,111),(199,126),(195,143)),
        ((83,172),(75,184),(69,193)),
        ((203,169),(216,178),(222,190)),
    ),
}


def sha(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def rect(draw: ImageDraw.ImageDraw, xy, fill):
    draw.rectangle(tuple(int(v) for v in xy), fill=fill)


def poly(draw: ImageDraw.ImageDraw, points, fill, outline=None, width=1):
    pts = [(int(x), int(y)) for x, y in points]
    draw.polygon(pts, fill=fill)
    if outline:
        draw.line(pts + [pts[0]], fill=outline, width=width)


def segmented(draw: ImageDraw.ImageDraw, points, dark, light, width=3):
    pts = [(int(x), int(y)) for x, y in points]
    draw.line(pts, fill=dark, width=width + 2)
    draw.line(pts, fill=light, width=width)
    for x, y in pts[1:-1]:
        rect(draw, (x - 2, y - 2, x + 2, y + 2), dark)
        rect(draw, (x - 1, y - 1, x + 1, y + 1), light)


def soil_marks(draw: ImageDraw.ImageDraw, y0: int, y1: int, color: str, step: int, phase: int):
    for x in range(18 + phase, W - 18, step):
        y = y0 + ((x * 17 + phase * 29) % max(1, y1 - y0))
        length = 3 + ((x // step + phase) % 6)
        rect(draw, (x, y, x + length, y + ((x + phase) % 2)), color)


def material_pixels(draw: ImageDraw.ImageDraw, points, colors, spacing=5, omit=None):
    """Hand-directed deterministic material pixels clipped to a authored mass."""
    mask = Image.new("1", (W, H), 0)
    md = ImageDraw.Draw(mask)
    md.polygon([(int(x), int(y)) for x, y in points], fill=1)
    for y in range(4, H - 4, spacing):
        for x in range(4, W - 4, spacing):
            if not mask.getpixel((x, y)):
                continue
            if omit and omit[0] <= x <= omit[2] and omit[1] <= y <= omit[3]:
                continue
            key = (x * 13 + y * 7 + (x // spacing) * (y // spacing)) % 29
            if key not in (0, 3, 8, 13, 21):
                continue
            color = colors[(x * 5 + y * 3) % len(colors)]
            length = 1 + ((x + y) % 3)
            rect(draw, (x, y, x + length, y + (1 if key in (8, 21) else 0)), color)


def fungus(draw: ImageDraw.ImageDraw, x: int, y: int, scale: int = 1, flip: int = 1):
    stem = P["fungus"]
    cap = P["fungus_hi"]
    rect(draw, (x, y - 3 * scale, x + scale, y + 4 * scale), stem)
    poly(draw, [(x - 5 * scale * flip, y - 3 * scale), (x, y - 8 * scale),
                (x + 6 * scale * flip, y - 4 * scale), (x + 3 * scale * flip, y - 1 * scale),
                (x - 3 * scale * flip, y - 1 * scale)], cap, P["queen0"])
    rect(draw, (x - 1, y - 6 * scale, x + 2, y - 5 * scale), "#f0d7ff")


def egg(draw: ImageDraw.ImageDraw, x: int, y: int, size: int, tilt: int):
    """Unhatched brood: organic asymmetrical translucent oval with pixel facets."""
    q=size
    # One-pixel dark contact edge reinforces placement in woven silk, not a floating icon.
    poly(draw,[(x-q+2,y+q),(x-3,y+q+2),(x+q-1,y+q),
               (x+q,y+3),(x+q-2,y-q+2),(x+tilt,y-q-1),
               (x-q+3,y-q+1),(x-q,y-2),(x-q,y+4)], '#756859', '#403a37')
    poly(draw,[(x-q+2,y+q-1),(x-2,y+q),(x+q-2,y+q-2),
               (x+q-2,y-1),(x+q-4,y-q+2),(x+tilt,y-q+1),
               (x-q+3,y-q+3),(x-q+1,y-1)], '#d6c7ae')
    poly(draw,[(x-q+3,y+1),(x-q+3,y-q+2),(x,y-q+1),
               (x+2,y-2),(x,y+q-2)], '#f0dfc3')
    rect(draw,(x-q+3,y-q+3,x-q+4,y-1),'#fff1d3')
    rect(draw,(x+q-4,y+q-3,x+q-3,y+q-2),'#9a8b7d')


def ant(draw: ImageDraw.ImageDraw, x: int, y: int, facing: int = 1, worker=False):
    body = P["green_hi"] if worker else "#c68b3b"
    dark = P["black"]
    for dy in (-1, 1):
        draw.line([(x - 2, y), (x - 7, y + dy * 4), (x - 10, y + dy * 6)], fill=dark, width=1)
        draw.line([(x + 2, y), (x + 7, y + dy * 4), (x + 10, y + dy * 6)], fill=dark, width=1)
    poly(draw, [(x - 7 * facing, y - 3), (x - 2 * facing, y - 4), (x, y - 1),
                (x - 1 * facing, y + 3), (x - 7 * facing, y + 3)], body, dark)
    rect(draw, (x - 1, y - 3, x + 3, y + 2), body)
    poly(draw, [(x + 3 * facing, y - 4), (x + 8 * facing, y - 3),
                (x + 9 * facing, y + 2), (x + 4 * facing, y + 3)], body, dark)
    draw.line([(x + 7 * facing, y - 3), (x + 12 * facing, y - 7)], fill=body, width=1)
    draw.line([(x + 7 * facing, y - 2), (x + 13 * facing, y + 5)], fill=body, width=1)


def queen_limb(draw: ImageDraw.ImageDraw, joints, light_side: int) -> None:
    """Five-part ant limb: coxa, femur, tibia, tarsus and paired terminal claws."""
    # A broad under-paint keeps all six limbs readable against cradle fibres.
    for a, b in zip(joints, joints[1:]):
        draw.line([a, b], fill='#100c12', width=6)
    for index, (a, b) in enumerate(zip(joints, joints[1:])):
        width = 4 if index < 2 else (3 if index == 2 else 2)
        draw.line([a, b], fill=('#6b4943' if index < 2 else '#52383a'), width=width)
        # Upper-left source catches one broken ridge per rigid segment.
        ax, ay = a; bx, by = b
        draw.line([(ax, ay-light_side), (bx, by-light_side)], fill='#b98267', width=1)
    for index, (x, y) in enumerate(joints[1:-1], 1):
        radius = 3 if index == 1 else 2
        poly(draw, [(x-radius,y),(x,y-radius),(x+radius,y),(x,y+radius)],
             '#2a1b23', '#0c0910', 1)
        rect(draw, (x-1, y-1-light_side, x+1, y-light_side), '#d09b79')
    x, y = joints[-1]
    # Two-pixel tarsal fan and paired claws make the foot direction explicit.
    draw.line([(x-3, y), (x+3, y)], fill='#6f5047', width=1)
    draw.line([(x+2, y), (x+6, y-2)], fill='#2d2025', width=1)
    draw.line([(x+2, y), (x+6, y+2)], fill='#2d2025', width=1)


def queen_antenna(draw: ImageDraw.ImageDraw, joints) -> None:
    """Thin scape-pedicel-funiculus chain without foot-like terminal claws."""
    for a, b in zip(joints, joints[1:]):
        draw.line([a, b], fill='#130e15', width=3)
        draw.line([(a[0],a[1]-1),(b[0],b[1]-1)], fill='#a77560', width=1)
    for x,y in joints[1:-1]:
        poly(draw,[(x-2,y),(x,y-2),(x+2,y),(x,y+2)],'#5b3b3a','#120d14',1)
        rect(draw,(x-1,y-1,x,y-1),'#d29a78')
    x,y=joints[-1]
    rect(draw,(x-1,y-1,x+2,y+1),'#4a3033')
    rect(draw,(x,y-1,x+1,y-1),'#c28b70')


def queen(draw: ImageDraw.ImageDraw):
    """Stage-zero matriarch rebuilt as a complete top-down ant anatomy.

    The silhouette preserves the approved A composition while explicitly showing
    six jointed legs, five abdominal tergites, petiole, wing-scarred mesosoma,
    angular head, elbowed antennae and toothed mandibles.
    """
    # Broken contact shadow preserves the cradle weave instead of creating a flat oval.
    poly(draw, [(374,228),(385,207),(409,190),(444,181),(477,189),(503,202),
                (543,200),(579,208),(603,226),(592,246),(557,253),(525,258),
                (480,260),(432,256),(397,246)], '#09080d')

    # Limbs are painted before the shell. Every root is later seated into a hip socket.
    for index, joints in enumerate(QUEEN_LIMBS):
        queen_limb(draw, joints, 1 if index < 3 else -1)

    # Gaster: asymmetrical reproductive abdomen with a narrow posterior tip.
    abdomen = [(374,218),(379,205),(392,194),(410,186),(432,181),(454,183),
               (473,190),(486,201),(492,216),(489,232),(477,245),(457,253),
               (430,255),(405,249),(387,239),(377,229)]
    poly(draw, [(x+2,y+5) for x,y in abdomen], '#120d14', '#07060a', 2)
    poly(draw, abdomen, '#4b3037', '#120d14', 3)
    # Five overlapping tergites, each with separate light and occlusion planes.
    plates = [
        ([(380,215),(384,204),(395,195),(406,190),(414,190),(409,207),(410,238),(402,245),(389,237)], '#765049'),
        ([(411,190),(425,184),(438,184),(435,205),(438,247),(429,251),(411,244),(410,213)], '#875d50'),
        ([(438,184),(453,186),(464,192),(461,210),(466,244),(456,250),(439,247),(437,207)], '#80564c'),
        ([(464,192),(478,200),(486,212),(483,226),(477,241),(467,245),(462,211)], '#6f4944'),
        ([(484,207),(491,217),(487,232),(478,243),(476,226)], '#58393b'),
    ]
    for points, color in plates:
        poly(draw, points, color, '#291922', 1)
    # Crown facets establish upper-left shell volume instead of a single gradient.
    poly(draw,[(386,204),(397,194),(409,190),(408,199),(400,205)],'#b07b61')
    poly(draw,[(416,190),(427,186),(436,187),(434,196),(420,198)],'#c08a6b')
    poly(draw,[(442,188),(453,190),(462,195),(458,202),(444,198)],'#b47c64')
    poly(draw,[(466,197),(477,204),(483,213),(477,214),(468,207)],'#956250')
    for x,y,w in [(389,201,7),(418,188,9),(443,190,8),(468,200,6)]:
        rect(draw,(x,y,x+w,y+1),'#e0ac82')
        rect(draw,(x+2,y+2,x+w-1,y+2),'#9a6d58')

    # Waist: two clearly separated nodes prevent the body from reading as a caterpillar.
    poly(draw,[(487,210),(496,207),(503,212),(504,224),(498,231),(488,227)],
         '#39252b','#120d14',2)
    poly(draw,[(500,212),(509,209),(516,215),(515,227),(508,232),(501,226)],
         '#51343a','#120d14',2)
    rect(draw,(491,210,497,212),'#b67d62')
    rect(draw,(504,212,510,214),'#c18a6c')

    # Enlarged queen mesosoma: pronotum, wing-scar plate and propodeal rear plane.
    thorax = [(510,209),(517,198),(530,194),(544,198),(553,208),(555,222),
              (548,235),(533,241),(518,236),(511,227)]
    poly(draw,thorax,'#68433f','#110d14',3)
    poly(draw,[(517,205),(527,198),(540,200),(547,207),(541,214),(526,211)],'#a66f58')
    poly(draw,[(526,213),(542,214),(549,222),(543,232),(530,233),(521,226)],'#724946')
    poly(draw,[(518,229),(529,234),(535,239),(522,236)],'#35232a')
    draw.line([(526,197),(526,211),(521,226)],fill='#2b1b24',width=2)
    draw.line([(543,201),(541,214),(547,226)],fill='#3b252c',width=2)
    # Paired dealation scars show that this is a queen, not an oversized worker.
    poly(draw,[(522,202),(528,200),(532,203),(528,207),(522,206)],'#d1a07c','#38232a',1)
    poly(draw,[(535,202),(542,204),(543,208),(537,209),(533,206)],'#b98269','#38232a',1)

    # Six coxal sockets correspond one-to-one with the six authored limbs.
    for x,y in [(513,211),(525,207),(541,214),(513,229),(526,234),(541,231)]:
        poly(draw,[(x-3,y),(x,y-3),(x+3,y),(x,y+3)],'#21151d','#0d0a10',1)
        rect(draw,(x-1,y-1,x+1,y),'#b27c65')

    # Head capsule: gena, frons, eye socket and clypeus stay distinct at native scale.
    head = [(549,207),(557,196),(570,192),(583,197),(592,207),(593,221),
            (587,233),(574,238),(559,234),(550,225)]
    poly(draw,head,'#765047','#120d14',3)
    poly(draw,[(557,201),(569,196),(581,200),(587,207),(582,214),(565,211)],'#b87d61')
    poly(draw,[(554,214),(568,211),(585,216),(588,224),(579,232),(562,229)],'#5b383a')
    poly(draw,[(558,215),(569,214),(579,217),(575,221),(561,220)],'#8d5b4b')
    rect(draw,(578,205,584,209),'#dba06f')
    rect(draw,(581,207,585,211),'#150d15')
    rect(draw,(580,206,581,207),'#ffe0a1')

    # Long elbowed antennae carry visible scape/pedicel joints and tapered tips.
    for joints in QUEEN_ANTENNAE:
        queen_antenna(draw, joints)
    # Toothed opposing mandibles create a functional biting silhouette.
    poly(draw,[(587,218),(604,214),(600,220),(593,224),(604,225),(595,232),(586,229)],
         '#bd8465','#120d14',1)
    poly(draw,[(588,226),(604,235),(597,238),(591,233),(583,236),(584,229)],
         '#8c5849','#120d14',1)
    for x,y in [(596,218),(600,216),(597,228),(600,233)]:
        rect(draw,(x,y,x+2,y+1),'#e1b083')

    queen_cuticle_microstructure(draw)

def queen_cuticle_microstructure(draw: ImageDraw.ImageDraw) -> None:
    """Art-directed abdomen, sternite, joint and head highlights at native pixel scale.

    Direction and anatomy are locked: left gaster, narrow petiole, thorax, right head.
    These authored marks are attached to shell surfaces, not randomized ornament.
    """
    # Lower sternite rims recede beneath the reproductive abdomen.
    for line in [[(382,222),(390,235),(402,243)],[(409,217),(412,237),(420,248)],
                 [(437,216),(441,238),(449,249)],[(462,214),(468,233),(474,242)]]:
        draw.line(line,fill='#2b1b24',width=2)
        draw.line(line[:2],fill='#8d5d53',width=1)
    # Authored micro-facets follow each tergite; there is no random shell noise.
    for x,y,c in [(388,211,'#d29a73'),(397,200,'#edc08e'),(417,196,'#d9a57f'),
                  (428,189,'#f0c092'),(445,194,'#dbaa83'),(456,202,'#bd846b'),
                  (470,207,'#a56e59'),(391,228,'#9c6657'),(418,231,'#a87362'),
                  (444,236,'#85534d'),(468,228,'#704246')]:
        rect(draw,(x,y,x+4,y+1),c)
    # Weak stage-zero shell: four localized healed cracks, never a global texture filter.
    cracks=[[(396,211),(400,215),(397,220),(402,222)],
            [(424,202),(421,207),(426,211)],
            [(451,211),(455,216),(452,221)],
            [(475,217),(472,224),(476,229)]]
    for chain in cracks:
        draw.line(chain,fill='#2c1822',width=1)
        x,y=chain[1]; rect(draw,(x-1,y-1,x+1,y-1),'#c79a7a')
    # Short sensory setae are sparse and attached to shell edges.
    for a,b in [((386,203),(382,198)),((412,188),(410,183)),((455,188),(458,182)),
                ((482,204),(487,200)),((531,196),(531,190)),((583,201),(589,197))]:
        draw.line([a,b],fill='#8a6257',width=1)
    # Thoracic keel and head midline reinforce bilateral anatomy.
    draw.line([(530,198),(531,211),(530,229)],fill='#d29a76',width=1)
    draw.line([(531,201),(538,204)],fill='#f1c096',width=1)
    draw.line([(570,195),(570,211)],fill='#d39a74',width=1)
    draw.line([(557,225),(570,228),(582,225)],fill='#9b6758',width=1)


def burrow_stratigraphy(draw: ImageDraw.ImageDraw) -> None:
    """Load-bearing soil anatomy and ant-cut excavation marks at native scale."""
    # Buttresses are broad compacted masses supporting the roof and chamber banks.
    buttress_colors=('#58454a','#68524f','#4d3a45','#725a55','#5d474b','#624d4c')
    for index, points in enumerate(ENVIRONMENT_ANCHORS["wall_buttresses"]):
        poly(draw,points,buttress_colors[index],'#241922',2)
        ridge=[points[0],points[1],points[2]]
        draw.line(ridge,fill='#b2947f',width=1)
        if len(points)>4:
            draw.line([points[-2],points[-1]],fill='#372832',width=2)
    # Continuous but broken shelves give the wall readable geologic history.
    for index, chain in enumerate(ENVIRONMENT_ANCHORS["strata_shelves"]):
        draw.line(chain,fill='#241923',width=5)
        draw.line(chain,fill=('#a88b79' if index%2==0 else '#8d7370'),width=2)
        draw.line([(x,y-1) for x,y in chain[:-1]],fill='#d0aa8e',width=1)
    # Clay/mineral lenses are embedded in the wall rather than scattered on the floor.
    lenses=[
        ([(84,91),(102,85),(119,89),(111,96),(93,98)],'#92715f'),
        ([(158,83),(177,79),(198,84),(188,91),(166,91)],'#765d61'),
        ([(252,88),(270,83),(287,88),(278,95),(260,96)],'#9b7b6e'),
        ([(371,84),(390,78),(410,84),(400,91),(379,92)],'#715961'),
        ([(465,88),(488,84),(507,90),(496,97),(474,96)],'#98776a'),
        ([(59,300),(77,307),(99,312),(86,318),(66,314)],'#80625d'),
    ]
    for points,color in lenses:
        poly(draw,points,color,'#332630',1)
        draw.line(points[1:3],fill='#d2ae91',width=1)
    # Paired scrape arcs describe repeated mandible excavation without a tile pattern.
    for x,y,side in ENVIRONMENT_ANCHORS["excavation_scallops"]:
        if side==1:
            arcs=[[(x,y-7),(x+6,y-3),(x+8,y+2)],[(x+2,y+5),(x+7,y+8)]]
        elif side==-1:
            arcs=[[(x,y-7),(x-6,y-3),(x-8,y+2)],[(x-2,y+5),(x-7,y+8)]]
        else:
            arcs=[[(x-7,y),(x-3,y+5),(x+2,y+6)],[(x+4,y+2),(x+8,y-2)]]
        for arc in arcs:
            draw.line(arc,fill='#2b1d27',width=2)
            draw.line(arc[:2],fill='#866966',width=1)
    # A few authored fracture systems terminate inside strata instead of crossing rooms.
    for crack in [[(68,101),(72,108),(68,114),(74,119)],
                  [(146,80),(151,87),(148,94)],
                  [(229,84),(233,91),(229,99)],
                  [(418,81),(414,88),(420,94)],
                  [(535,92),(531,100),(537,106)],
                  [(58,286),(64,293),(61,301)],
                  [(574,276),(568,284),(571,291)]]:
        draw.line(crack,fill='#21161f',width=2)
        draw.line(crack[:2],fill='#795b5d',width=1)


def royal_cradle_weave(draw: ImageDraw.ImageDraw) -> None:
    """Hand-ribbed fungus/silk substrate beneath queen, with shared lighting direction."""
    # The back rim is obscured by the abdomen; lower lip shows earth-fibre weaving.
    for line in [ [(374,272),(386,281),(414,291),(445,296)],
                  [(405,285),(433,290),(471,294),(500,289)],
                  [(481,288),(515,284),(542,275),(563,262)] ]:
        draw.line(line,fill='#4f3d3f',width=2)
        draw.line([(x,y-1) for x,y in line],fill='#b39b86',width=1)
    # Radial silk anchor fibres, attached to ridge ridges rather than arbitrary lines.
    fibres=[[(392,253),(401,265),(402,279)],[(417,246),(423,263),(425,283)],
            [(446,244),(452,264),(454,284)],[(479,243),(480,262),(478,284)],
            [(511,252),(507,265),(508,284)],[(533,257),(529,267),(527,278)]]
    for line in fibres:
        draw.line(line,fill='#453839',width=2)
        draw.line(line[:2],fill='#cead91',width=1)
    for x,y in [(402,278),(418,284),(438,283),(459,286),(494,285),(516,280),(534,273)]:
        rect(draw,(x-2,y,x+3,y+1),'#d5b99d')
        rect(draw,(x,y+2,x+2,y+2),'#49353a')
    # Supporting nursery material: strands and earth clasts in the silk edge.
    for x,y in [(372,254),(381,244),(388,235),(551,245),(559,258)]:
        poly(draw,[(x-4,y+2),(x,y-1),(x+4,y),(x+5,y+3)],'#88746a','#433239')


def brood_room_weave(draw: ImageDraw.ImageDraw) -> None:
    """Excavated nursery alcove: compacted bank, silk membranes and root anchors."""
    # Recessed asymmetrical cavity integrated into the left wall, not a platform oval.
    poly(draw,[(48,157),(54,132),(68,110),(91,96),(119,89),(151,91),(181,96),
               (209,109),(230,132),(238,158),(232,181),(213,197),(182,207),
               (139,208),(99,203),(68,191),(51,176)],'#08080e')
    poly(draw,[(56,153),(64,127),(82,108),(110,98),(145,97),(178,101),
               (205,114),(224,136),(228,158),(220,178),(201,192),(174,199),
               (133,200),(96,195),(70,184),(57,170)],'#4b3a3e','#171019',3)
    # Load-bearing clay rim has unequal lobes and a deep lower drainage lip.
    poly(draw,[(63,142),(74,118),(99,103),(127,98),(154,101),(183,104),
               (208,121),(219,143),(211,154),(190,148),(164,143),(132,145),
               (102,148),(79,155)],'#715b55','#2b2028',2)
    poly(draw,[(64,169),(84,181),(111,190),(148,195),(183,190),(211,177),
               (217,187),(202,200),(177,209),(137,211),(99,205),(72,192),(58,179)],
         '#3b2c32','#171119',2)
    draw.line([(73,181),(103,196),(141,201),(180,197),(207,184)],fill='#a48470',width=2)
    draw.line([(77,184),(105,199),(140,204),(178,200)],fill='#d0aa8e',width=1)
    # Three non-identical silk membranes support the three clutch rows.
    membrane_colors=('#8b7b6c','#756c64','#655b59')
    for index, points in enumerate(ENVIRONMENT_ANCHORS["nursery_membranes"]):
        poly(draw,points,membrane_colors[index],'#3c3031',1)
        draw.line(points[:4],fill=('#c9b59c' if index==0 else '#a99786'),width=1)
    # Each egg sits in a shallow silk cell joined to its row membrane.
    for index,(x,y,size,tilt) in enumerate(LAYOUT["brood_rows"]):
        q=size+3
        cell=[(x-q,y),(x-q+2,y-q+2),(x+tilt,y-q),(x+q-1,y-q+3),
              (x+q,y+2),(x+q-3,y+q-1),(x-2,y+q),(x-q,y+3)]
        poly(draw,cell,('#6e665e' if y<140 else '#5f5854' if y<158 else '#51494a'),'#3b3232',1)
        if index%2==0:
            rect(draw,(x-q+2,y-q+3,x-q+4,y-q+4),'#bca990')
    # Root anchors visibly transfer the membrane load into compacted soil.
    for chain in ENVIRONMENT_ANCHORS["nursery_root_anchors"]:
        draw.line(chain,fill='#21171d',width=5)
        draw.line(chain,fill='#765047',width=3)
        draw.line(chain[:2],fill='#b17e62',width=1)
        x,y=chain[-1]
        poly(draw,[(x-3,y),(x,y-3),(x+3,y),(x,y+3)],'#49333a','#21171d',1)
    # Drainage grooves keep the lower clutch from reading as a decorative tray.
    for line in [[(91,188),(92,197),(99,203)],[(122,196),(120,205),(126,209)],
                 [(158,197),(160,206),(168,209)],[(190,188),(198,195),(207,196)]]:
        draw.line(line,fill='#20161d',width=2)
        draw.line(line[:2],fill='#74544b',width=1)


def floor_ecology(draw: ImageDraw.ImageDraw) -> None:
    """Two bounded symbiotic beds. The circulation lane remains undecorated."""
    # Mushroom beds and mycelium stay inside two authored edge pockets.
    patches=[
        ([(48,221),(60,210),(79,209),(96,221),(89,239),(65,248),(49,238)],'#251d30'),
        ([(555,165),(560,149),(577,145),(596,160),(596,188),(581,198),(561,187)],'#251c30'),
    ]
    for polygon,c in patches:
        poly(draw,polygon,c)
    for line in [[(60,224),(75,223),(85,215)],[(64,235),(79,229),(92,232)],
                 [(558,166),(576,169),(589,178)],[(568,183),(582,184),(591,180)]]:
        draw.line(line,fill='#68527a',width=1)
    # Fungal rootlet tips connect visually to their food source in the rocky wall.
    for x,y in [(57,224),(67,240),(83,234),(566,151),(574,187),(591,182)]:
        rect(draw,(x,y,x+1,y+1),'#a987d2')
        rect(draw,(x+3,y-2,x+3,y-1),'#e4bcff')
    # Paired boundary stones terminate each bed; none are scattered in the route.
    for x,y in [(48,244),(95,239),(557,194),(598,190)]:
        poly(draw,[(x-2,y),(x,y-2),(x+4,y-1),(x+5,y+2),(x,y+3)],'#372a3a','#241c2b')
        rect(draw,(x-1,y-2,x+1,y-2),'#725b64')


def circulation_lane(draw: ImageDraw.ImageDraw) -> None:
    """Packed-soil Y route: entry -> staging -> offering / queen care."""
    main=[(311,116),(329,117),(335,146),(331,176),(326,198),(329,225),
          (340,253),(335,282),(321,296),(305,283),(307,255),(314,229),
          (310,202),(305,177),(305,146)]
    left=[(309,190),(300,202),(286,211),(276,217),(284,230),(302,224),(319,211)]
    right=[(328,207),(343,219),(365,228),(381,240),(389,253),(374,260),
           (360,247),(340,239),(321,224)]
    for shape in (main,left,right):
        poly(draw,shape,'#241d2c')
    # Broken compaction bands imply frequent traffic without a closed artificial road.
    for line in [[(314,139),(325,140)],[(312,164),(325,164)],[(313,190),(325,190)],
                 [(315,218),(326,218)],[(313,249),(330,250)],[(312,278),(330,278)],
                 [(288,215),(298,211)],[(350,230),(361,236)]]:
        draw.line(line,fill='#493847',width=1)
        x,y=line[0];rect(draw,(x+2,y+2,x+5,y+2),'#352939')


def build_background() -> Image.Image:
    """Top-down queen vault with a cross-section-like rear wall, approved A footprint."""
    im=Image.new('RGBA',(W,H), '#090910ff'); d=ImageDraw.Draw(im)
    # Back void and ceiling overhang, charcoal-violet rock with discrete strata.
    rect(d,(0,0,639,359),'#0b0a13')
    poly(d,[(0,0),(640,0),(640,71),(592,66),(550,73),(493,62),(439,69),
            (386,59),(334,65),(276,59),(232,70),(174,64),(107,75),(55,66),(0,79)],'#17121f')
    for pts, color in [
        ([(0,10),(640,9),(640,20),(560,17),(477,24),(399,21),(321,26),(250,20),(165,23),(86,18),(0,24)],'#261d2a'),
        ([(0,40),(63,36),(129,46),(194,37),(265,47),(329,40),(398,47),(461,36),(537,44),(595,34),(640,42),(640,65),(567,58),(510,65),(434,58),(366,63),(298,54),(244,64),(173,57),(105,67),(46,58),(0,66)],'#302330'),
        ([(7,68),(60,58),(116,70),(176,60),(235,69),(295,60),(356,67),(422,60),(493,69),(544,61),(609,72),(621,92),(601,86),(535,75),(475,79),(420,76),(363,82),(302,75),(230,81),(175,77),(115,86),(60,77),(22,94)],'#584048')
    ]: poly(d,pts,color)
    # Recessed natural cavern opening. Offset bevel produces real wall thickness.
    outer=[(12,150),(20,117),(40,91),(77,72),(113,66),(151,77),(196,70),(240,80),
           (276,72),(320,80),(359,68),(400,78),(437,66),(482,80),(521,69),
           (569,74),(600,93),(619,126),(625,171),(625,290),(604,329),
           (563,348),(77,348),(34,331),(12,292)]
    bevel=[(27,151),(36,119),(53,100),(84,86),(112,82),(151,90),(193,85),(241,94),
           (277,85),(320,97),(361,84),(399,92),(436,82),(483,94),(522,85),
           (562,89),(588,107),(601,130),(609,171),(610,289),(593,310),
           (555,330),(81,330),(49,311),(28,287)]
    inner=[(40,151),(48,123),(65,110),(95,95),(114,94),(151,101),(195,99),(241,106),
           (276,100),(320,109),(361,97),(398,105),(436,95),(484,105),(522,98),
           (553,102),(578,119),(591,142),(596,174),(594,281),(583,301),
           (548,315),(90,315),(63,302),(43,276)]
    poly(d,outer,'#1b1720','#0b0a11',3)
    poly(d,bevel,'#514049','#221924',2)
    poly(d,inner,'#15101b','#8e7469',2)
    poly(d,[(43,148),(60,118),(91,101),(145,99),(197,105),(241,111),(281,105),
            (322,116),(363,104),(402,111),(442,103),(482,113),(526,106),(565,119),
            (587,151),(589,212),(578,290),(543,307),(93,307),(57,288),(43,253)], '#1b1523')
    # Basalt and sandstone edge facets, each oriented to the excavated wall.
    stones=[
      ([(39,127),(52,108),(77,90),(102,88),(93,108),(71,119),(53,149)],'#73605c'),
      ([(100,86),(127,78),(151,88),(184,85),(164,101),(132,97)],'#897469'),
      ([(180,85),(203,77),(236,86),(262,85),(242,102),(216,101)],'#65515a'),
      ([(268,82),(299,88),(320,82),(340,94),(317,103),(282,100)],'#76646a'),
      ([(351,83),(376,76),(404,89),(435,80),(421,103),(384,98)],'#6d5860'),
      ([(434,84),(479,84),(511,84),(528,92),(496,107),(456,100)],'#887267'),
      ([(528,85),(559,86),(589,107),(601,133),(588,141),(565,116)],'#76606a'),
      ([(28,151),(45,155),(41,204),(32,245),(24,232)],'#756067'),
      ([(601,154),(618,164),(616,213),(600,249),(592,232)],'#5e4855'),
      ([(29,268),(45,292),(65,307),(95,329),(73,327),(41,302)],'#6e5657'),
      ([(524,328),(555,306),(582,288),(607,270),(613,294),(584,323)],'#846b60'),
    ]
    for i,(points,col) in enumerate(stones):
        poly(d,points,col,'#382b34')
        drawpts=points[:min(3,len(points))]
        d.line(drawpts,fill=('#c7a38b' if i%3==1 else '#9a8078'),width=1)
    # Hollowed wall corner pockets add topographic depth.
    for pts in [[(40,144),(66,120),(82,130),(67,155),(48,166)],
                [(572,126),(591,142),(587,168),(566,161)],
                [(73,293),(99,306),(143,316),(104,322)],
                [(501,315),(556,302),(576,283),(570,312)]]:
        poly(d,pts,'#130f1a','#342632')
    # Three floor strata: native gameplay route remains dark and navigable.
    poly(d,[(62,180),(88,146),(152,131),(211,140),(267,132),(326,142),
            (385,131),(441,147),(505,140),(569,174),(584,210),(576,287),
            (538,307),(103,307),(59,282)],'#201829')
    poly(d,[(78,216),(111,194),(178,185),(236,194),(303,185),(352,196),
            (414,184),(482,191),(545,214),(552,281),(514,300),(122,300),(80,279)],'#261d2f')
    poly(d,[(119,259),(157,243),(215,241),(270,250),(332,245),(378,239),
            (441,249),(513,261),(509,293),(167,293)],'#241d2c')
    # Pebble beds + shale fragments, intentionally patterned only along margins.
    for row, yy, start, end, step in [(0,168,54,579,17),(1,300,82,547,13),(2,188,70,561,23),
                                       (3,278,92,564,29),(4,125,73,548,31)]:
        for xx in range(start,end,step):
            y=yy + ((xx//step)*5+row*3)%7
            if row in (2,3) and 105 < xx < 540:continue
            c=('#403044','#4c374b','#57415a','#332536')[(xx+row)%4]
            rect(d,(xx,y,xx+2+(xx%3),y+1),c)
            if (xx//step)%4==0:rect(d,(xx+5,y+3,xx+6,y+3),'#72545d')
    # Mica flecks and overlapping strata are part of the carved floor, not random decor.
    material_pixels(d,inner,['#2b2231','#35273b','#483246','#5c4150'],6,(98,145,553,306))
    # Rhythmic mineral shelves and tissue-like floor scars beneath both burrows.
    for pts,col in [
        ([(67,190),(87,186),(110,190),(130,184),(157,188)],'#554154'),
        ([(148,199),(170,194),(187,197),(204,192)],'#3a2a3c'),
        ([(397,164),(424,158),(456,163),(479,161)],'#3c2d40'),
        ([(440,302),(464,298),(493,300),(518,293)],'#584150'),
        ([(104,296),(132,289),(160,290),(176,288)],'#554057'),
    ]:
        d.line(pts,fill=col,width=1)
    for x,y in [(83,197),(78,248),(109,267),(140,274),(507,189),(560,218)]:
        poly(d,[(x-3,y),(x,y-2),(x+5,y-1),(x+7,y+2),(x+2,y+4)],'#302438','#4c3949')
        rect(d,(x-1,y-2,x+3,y-2),'#6e5264')
    # Vein-like floor cracks restricted to outer ring rather than walkable center.
    for line in [[(64,232),(89,220),(109,223),(119,216)],[(90,290),(107,282),(131,285)],
                 [(539,198),(554,194),(568,203)],[(461,304),(484,300),(512,306)],
                 [(156,170),(170,166),(183,169)]]:
        d.line(line,fill='#48313f',width=1)
    # Physical excavated exit tunnel: irregular banked walls and a narrowing dark
    # passage, not a bright portal or a labelled UI transition. The entrance sits
    # within the rear rock bank and opens onto the same continuous soil floor.
    poly(d,[(277,65),(285,51),(298,45),(304,37),(320,35),(337,39),
            (344,48),(355,51),(364,69),(358,83),(362,100),(347,120),
            (341,136),(303,135),(294,119),(285,105),(291,86)],
            '#281f29','#110d16',3)
    poly(d,[(286,66),(294,51),(308,44),(326,43),(342,52),(351,67),
            (348,82),(352,96),(339,115),(334,128),(310,125),(298,107),
            (296,88)],'#5a4446','#2b222b',2)
    poly(d,[(298,68),(305,57),(314,54),(326,51),(339,61),(341,75),
            (334,91),(339,102),(330,117),(312,115),(304,99),(306,84)],
            '#0a0a11','#130e16',2)
    # Excavated floor starts beneath the mouth with soft-edged sediment banks.
    poly(d,[(310,113),(322,118),(332,114),(344,132),(350,148),
            (340,153),(333,145),(321,137),(304,151),(292,161),
            (285,155),(298,135)], '#29202d')
    poly(d,[(317,120),(327,121),(337,137),(332,142),(320,132),
            (306,147),(298,146)], '#392a38')
    # Irregular eroded shale ledges, non-repeating and perspective foreshortened.
    for line in [[(305,90),(315,88),(327,89)],
                 [(310,101),(322,100),(333,101)],
                 [(313,111),(324,111),(334,114)],
                 [(309,126),(320,124),(330,128)]]:
        d.line(line,fill='#342830',width=3)
        d.line(line[:2],fill='#6d5350',width=1)
    # Earth-root anchors attach the tunnel to the bedrock above.
    for line in [[(288,61),(279,68),(273,75)],
                 [(350,57),(358,67),(367,72)],
                 [(294,100),(286,112),(282,117)],
                 [(348,102),(355,115),(362,121)]]:
        d.line(line,fill='#2b1d24',width=3)
        d.line(line[:2],fill='#76534c',width=1)
    # Baked basalt flecks grouped in mineral veins, not ambient random dots.
    for x0,y0,dx,dy in [(93,102,24,5),(187,96,23,2),(399,88,29,6),
                         (516,92,23,8),(53,271,5,27),(582,237,7,24)]:
        for k in range(6):
            x=x0+(dx*k)//6;y=y0+(dy*k)//6
            rect(d,(x,y,x+2+(k%3),y+(k%2)),('#957573' if k%3==0 else '#55404b'))
    circulation_lane(d)
    burrow_stratigraphy(d)
    return im

def build_architecture() -> Image.Image:
    im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
    # Left brood chamber is an excavated nursery alcove integrated into the wall.
    brood_room_weave(d)
    # Three readable clutch rows; individual tilts keep biology without visual scatter.
    for x,y,s,t in LAYOUT["brood_rows"]:
        egg(d,x,y,s,t)
        rect(d,(x-s+2,y-s+2,x-s+3,y-s+4),'#fff5d6')
    # Larval care behavior, next to the hatching clutch.
    for px,py in [(88,129),(202,134)]:
        poly(d,[(px-4,py+2),(px-3,py-4),(px+2,py-7),(px+6,py-2),(px+5,py+6)],'#d4c0a6','#655c57',1)
        rect(d,(px-2,py-4,px,py-2),'#f8e3bf')
    ant(d,77,180,1,True);ant(d,219,175,-1,True)
    # Woven organic offering cup, at left-center, separate from royal chamber.
    poly(d,[(216,252),(227,224),(251,209),(282,208),(309,222),(318,248),
            (299,263),(244,264)],'#0b0910')
    poly(d,[(225,245),(234,225),(256,215),(281,216),(304,228),(303,248),
            (285,255),(246,254)],'#405b4b','#0e1217',3)
    poly(d,[(238,241),(250,226),(282,223),(295,233),(291,244),(248,249)],'#719076','#293b34')
    d.line([(237,241),(263,237),(285,243),(302,241)],fill='#9eb58f',width=1)
    d.line([(251,250),(263,231),(283,221)],fill='#425443',width=1)
    # Three separated offering groups: seeds / resin / fungus pellets.
    d.line([(260,221),(261,247)],fill='#4b624f',width=1)
    d.line([(281,220),(281,249)],fill='#4b624f',width=1)
    poly(d,[(261,232),(269,225),(277,230),(278,241),(271,245),(260,241)],'#ae632d','#3f251a',2)
    poly(d,[(264,230),(271,228),(274,232),(269,234)],'#f0bb6c')
    rect(d,(266,235,270,237),'#ffda89')
    for x,y in LAYOUT["offering_seeds"]:
        poly(d,[(x-3,y-2),(x+2,y-4),(x+4,y+2),(x-1,y+4)],'#dbc79d','#5b4d3d',1)
    for x,y in LAYOUT["offering_pellets"]:
        poly(d,[(x-3,y),(x-1,y-3),(x+3,y-2),(x+4,y+2),(x,y+4)],'#8c9f72','#344334',1)
        rect(d,(x-1,y-2,x+1,y-1),'#d2d6a2')
    ant(d,229,254,1,True)
    # Ridges around the royal cradle make a physical chamber, not a pedestal UI.
    poly(d,[(345,253),(360,230),(384,213),(421,208),(451,199),(491,207),
            (535,217),(571,241),(585,265),(572,289),(544,302),(411,304),
            (369,292)],'#09080d')
    poly(d,[(357,248),(373,227),(402,217),(440,215),(486,214),(534,227),
            (569,246),(572,263),(559,282),(527,293),(411,292),(377,282)],'#54454b','#1a141d',3)
    poly(d,[(376,249),(397,236),(445,228),(492,231),(541,245),(550,264),
            (532,279),(489,286),(416,285),(384,272)],'#62575b','#98877d',1)
    # Exposed silk ridges: tactile organic layered material.
    for pts in [[(382,269),(402,252),(446,240),(506,245),(542,258)],
                [(393,280),(431,265),(495,273),(538,273)],
                [(398,232),(418,252),(417,281)],
                [(478,228),(479,246),(472,285)],
                [(519,241),(512,260),(523,280)]]:
        d.line(pts,fill='#a18b80',width=1)
    for x,y in [(388,272),(407,283),(432,279),(535,269),(547,258)]:
        rect(d,(x,y,x+5,y+1),'#d1b79a')
    royal_cradle_weave(d)
    queen(d)
    # Supporting biology: egg tending workers in silhouette for scale.
    for x,y,facing in LAYOUT["royal_attendants"]:
        ant(d,x,y,facing,True)
    floor_ecology(d)
    # Side pockets: roots feed symbiotic luminous fungi; restrained small cool pool.
    for x,y,s,f in LAYOUT["fungus_beds"]:
        fungus(d,x,y,s,f)
    for x,y in [(53,240),(79,241),(573,171),(591,192),(561,164)]:
        rect(d,(x,y,x+2,y+2),'#ac9ddd')
    # Existing sprite unchanged, provided as an in-world scale checker, not a new player design.
    player=Image.open(ROOT/'assets/player/player/d00_walk_f0.png').convert('RGBA')
    im.alpha_composite(player,(315-player.width//2,278-player.height//2))
    return im

def build_foreground() -> Image.Image:
    im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
    # Thick living roots braid through the wall; foreground roots are above nests.
    roots=[
      ([(64,52),(72,73),(64,89),(77,110),(69,132),(82,147)],'#735247','#af8364',5),
      ([(119,77),(111,98),(119,117),(105,141),(110,160)],'#4e3333','#906a59',3),
      ([(556,69),(546,93),(550,111),(536,133),(547,153)],'#664846','#ae7b62',4),
      ([(606,111),(596,132),(607,151),(595,177)],'#402e36','#876055',3),
    ]
    for chain, low,high,w in roots:
        segmented(d,chain,'#150e14',low,w)
        d.line([(x-1,y-1) for x,y in chain],fill=high,width=1)
        for x,y in chain[1:4]:
            rect(d,(x-2,y-2,x+2,y+1),'#34252a')
    for pts in [[(68,90),(43,78),(35,67)],[(69,132),(51,140),(38,162)],
                [(118,118),(135,107)],[(546,95),(569,77),(576,61)],
                [(550,113),(566,129),(565,141)],[(604,150),(621,142)]]:
        d.line(pts,fill='#705047',width=2)
        d.line(pts,fill='#a0795b',width=1)
    # Stone foreground with multiple breaks and specular edges.
    poly(d,[(0,304),(19,288),(35,307),(72,315),(91,332),(147,340),
            (143,360),(0,360)],'#1d1720','#0b0a12',2)
    poly(d,[(500,341),(541,329),(584,302),(610,289),(640,308),(640,360),(507,360)],'#1b1620','#0b0911',2)
    for pts,col in [ ([(4,317),(20,301),(36,316),(42,349),(17,344)],'#433238'),
                     ([(45,319),(76,324),(91,339),(75,357),(55,352)],'#5c4647'),
                     ([(107,339),(133,341),(144,358),(113,358)],'#49383e'),
                     ([(551,333),(584,310),(607,320),(587,355),(545,350)],'#514044'),
                     ([(607,306),(623,301),(640,315),(638,348),(614,344)],'#644a48')]:
        poly(d,pts,col,'#271d25')
    # Lichen pockets and biologically motivated smaller debris.
    for x,y in [(32,318),(56,337),(122,342),(573,329),(617,319)]:
        rect(d,(x,y,x+7,y+2),'#89715e')
        rect(d,(x+1,y-2,x+3,y),'#506448')
    return im

def build_lighting() -> Image.Image:
    im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
    # Light is local and restrained, not giant translucent overlapping ellipses.
    # Baked stepped concentrations are masked to surface zones.
    warm=[(417,219,562,270, (209,142,89,23)),
          (440,232,534,268,(236,173,93,20)),
          (100,116,199,171,(255,197,131,18)),
          (251,224,286,247,(255,177,78,33))]
    cold=[(43,202,100,250,(151,114,207,46)),
          (564,143,612,200,(161,120,224,45))]
    for x0,y0,x1,y1,col in warm+cold:
        # Angular polygons preserve pixel control and sit on the lit surface.
        poly(d,[(x0+9,y0),(x1-12,y0+4),(x1,y0+16),(x1-5,y1-8),
                (x1-21,y1),(x0+9,y1-3),(x0,y1-15)],col)
    # Small warm dust motes close to resin and queen, intentionally sparse.
    for x,y in [(257,220),(281,221),(456,204),(492,217),(531,234),(172,121)]:
        rect(d,(x,y,x+1,y+1),(249,201,124,45))
    # Uniform dark corner treatment, no visible rectangular image-frame UI.
    for i,alpha in [(0,77),(6,45),(12,21)]:
        rect(d,(i,i,639-i,i+4),(0,0,0,alpha))
        rect(d,(i,355-i,639-i,359-i),(0,0,0,alpha))
        rect(d,(i,i,i+3,359-i),(0,0,0,alpha))
        rect(d,(636-i,i,639-i,359-i),(0,0,0,alpha))
    return im

def build_mass_study() -> Image.Image:
    im=Image.new('RGB',(W,H),'#0a0a0a');d=ImageDraw.Draw(im)
    poly(d,[(40,151),(48,123),(65,110),(95,95),(114,94),(151,101),(195,99),(241,106),
            (276,100),(320,109),(361,97),(398,105),(436,95),(484,105),(522,98),
            (553,102),(578,119),(591,142),(596,174),(594,281),(583,301),
            (548,315),(90,315),(63,302),(43,276)],'#494949')
    poly(d,[(76,146),(91,127),(115,116),(146,113),(174,116),(196,126),
            (210,143),(206,160),(186,173),(104,174),(81,164)],'#b7b7b7')
    poly(d,[(225,245),(234,225),(256,215),(281,216),(304,228),(303,248),
            (285,255),(246,254)],'#8f8f8f')
    poly(d,[(357,248),(373,227),(402,217),(440,215),(486,214),(534,227),
            (569,246),(572,263),(559,282),(527,293),(411,292),(377,282)],'#999999')
    poly(d,[(374,218),(379,205),(392,194),(410,186),(432,181),(454,183),
            (473,190),(492,216),(489,232),(477,245),(457,253),(430,255),
            (405,249),(387,239)],'#ffffff')
    poly(d,[(487,210),(509,209),(516,215),(515,227),(508,232),(488,227)],'#ffffff')
    poly(d,[(510,209),(517,198),(530,194),(544,198),(553,208),(555,222),
            (548,235),(533,241),(518,236),(511,227)],'#ffffff')
    poly(d,[(549,207),(557,196),(570,192),(583,197),(592,207),(593,221),
            (587,233),(574,238),(559,234),(550,225)],'#ffffff')
    poly(d,[(233,266),(249,260),(316,248),(373,256),(373,305),(216,305)],'#171717')
    return im

def input_hashes() -> dict[str, str]:
    """Deterministic content-addressed cache inputs; no mtime-based assumptions."""
    sources = (
        Path(__file__).resolve(),
        ROOT / 'assets/player/player/d00_walk_f0.png',
        ROOT / 'docs/hub/H1_expedition.png',
        ROOT / 'production/art/B1_A0_REFERENCE_LOCK.json',
        ROOT / 'docs/studio/evidence/qa5/QA4_BASELINE_KEYART.png',
        ROOT / 'docs/studio/evidence/qa6/QA5_BASELINE_KEYART.png',
        ROOT / 'docs/studio/evidence/qa7/QA6_BASELINE_KEYART.png',
    )
    return {p.relative_to(ROOT).as_posix(): sha(p) for p in sources}


def published_art_paths() -> dict[str, Path]:
    return {
        **{name: OUT / f'{name}_640x360.png'
           for name in ('background', 'architecture', 'foreground', 'lighting')},
        'native': OUT / 'B1_queen_room_native_640x360.png',
        'enlarged': EVIDENCE / 'B1_queen_room_keyart.png',
        'comparison': EVIDENCE / 'B1_vs_expedition.png',
        'mass_study': EVIDENCE / 'B1_A1_mass_640x360.png',
        'qa5_before_after': EVIDENCE / 'qa5/B1_QA5_ORDERED_BEFORE_AFTER.png',
        'layout_contract': EVIDENCE / 'qa5/QA5_ORDERED_LAYOUT_CONTRACT.json',
        'qa6_before_after': EVIDENCE / 'qa6/B1_QA6_QUEEN_ANATOMY_BEFORE_AFTER.png',
        'anatomy_contract': EVIDENCE / 'qa6/QA6_QUEEN_ANATOMY_CONTRACT.json',
        'qa7_before_after': EVIDENCE / 'qa7/B1_QA7_ORGANIC_ENVIRONMENT_BEFORE_AFTER.png',
        'environment_contract': EVIDENCE / 'qa7/QA7_ORGANIC_ENVIRONMENT_CONTRACT.json',
    }


def write_layout_contract(path: Path) -> None:
    """Machine-readable composition proof; it is not an art approval."""
    payload = {
        'schema': 'antzero-b1-ordered-layout-v1',
        'canvas': [W, H],
        'functional_clusters': {
            'nursery': [55, 99, 232, 198],
            'offering': [216, 208, 318, 265],
            'royal_care': [345, 186, 585, 306],
            'left_fungus_bed': [45, 205, 100, 250],
            'right_fungus_bed': [555, 145, 604, 200],
        },
        'reserved_negative_space': {
            'entry_descent': [300, 116, 340, 205],
            'player_staging': [285, 265, 350, 310],
        },
        'authored_anchors': LAYOUT,
        'rules': [
            'props belong to a functional cluster',
            'no ambient prop scatter in entry or player staging space',
            'mushrooms remain in two edge beds',
            'brood uses three readable clutch rows',
            'offering cup separates seeds, resin and fungus pellets',
        ],
        'approval': 'B1_PENDING',
    }
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def write_anatomy_contract(path: Path) -> None:
    """Machine-readable QA6 anatomy intent; it never grants B1 art approval."""
    payload = {
        'schema': 'antzero-b1-queen-anatomy-v1',
        'canvas': [W, H],
        'queen_bounds': [374, 165, 607, 300],
        'body_regions': {
            'gaster': [374, 181, 492, 255],
            'petiole': [487, 207, 516, 232],
            'mesosoma': [510, 194, 555, 241],
            'head': [549, 192, 593, 238],
            'mandibles': [583, 214, 604, 238],
        },
        'anatomy_counts': {
            'legs': 6,
            'joints_per_leg': 5,
            'hip_sockets': 6,
            'gaster_tergites': 5,
            'petiole_nodes': 2,
            'antennae': 2,
            'mandibles': 2,
            'dealation_scars': 2,
        },
        'quality_rules': [
            'all six legs remain readable at native 640x360',
            'each leg carries coxa, femur, tibia, tarsus and terminal claws',
            'gaster, petiole, mesosoma and head are separated by occlusion edges',
            'shell highlights follow a single upper-left light direction',
            'micro-facets and fissures are authored, never randomized',
            'approved A composition and QA5 functional prop clusters remain unchanged',
        ],
        'scope': 'static art concept only; no runtime integration',
        'approval': 'B1_PENDING',
    }
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def write_environment_contract(path: Path) -> None:
    """Machine-readable QA7 macro/mid structure contract; never an art approval."""
    payload = {
        'schema': 'antzero-b1-organic-environment-v1',
        'canvas': [W, H],
        'environment_counts': {
            'strata_shelves': len(ENVIRONMENT_ANCHORS['strata_shelves']),
            'wall_buttresses': len(ENVIRONMENT_ANCHORS['wall_buttresses']),
            'excavation_scallops': len(ENVIRONMENT_ANCHORS['excavation_scallops']),
            'nursery_membranes': len(ENVIRONMENT_ANCHORS['nursery_membranes']),
            'nursery_root_anchors': len(ENVIRONMENT_ANCHORS['nursery_root_anchors']),
            'brood_eggs': len(LAYOUT['brood_rows']),
        },
        'regions': {
            'nursery_alcove': [48, 89, 238, 211],
            'perimeter_geology': [24, 76, 610, 329],
            'reserved_circulation': [276, 116, 389, 310],
            'protected_queen_art': [368, 157, 614, 307],
        },
        'quality_rules': [
            'nursery is a recessed load-bearing alcove, never an oval UI pedestal',
            'three silk membranes carry the three brood rows',
            'root anchors visibly transfer nursery load into compacted soil',
            'strata shelves form continuous geologic history instead of scattered marks',
            'excavation scallops stay on the wall perimeter and never enter the route',
            'QA6 queen architecture pixels remain byte-identical inside the protected queen crop',
        ],
        'scope': 'static environment morphology only; lighting and exit tunnel remain later axes',
        'approval': 'B1_PENDING',
    }
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def cached_art_is_valid(inputs: dict[str, str]) -> bool:
    """Rebuild on ANY changed source, reference or missing/tampered output.

    A cache hit is not an ART approval and does not replace the forced-rebuild
    reproducibility test.
    """
    manifest_file = ROOT / 'production/art/B1_ART_MANIFEST.json'
    if not manifest_file.is_file():
        return False
    try:
        manifest = json.loads(manifest_file.read_text(encoding='utf-8'))
        if manifest.get('production_input_sha256') != inputs:
            return False
        expected = manifest.get('production_output_sha256', {})
        outputs = published_art_paths()
        return (set(expected) == set(outputs) and
                all(p.is_file() and sha(p) == expected[name]
                    for name,p in outputs.items()))
    except (OSError, ValueError, TypeError, KeyError):
        return False


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    inputs = input_hashes()
    if os.environ.get('AZ_B1_FORCE_REBUILD') != '1' and cached_art_is_valid(inputs):
        print(json.dumps({
            'status': 'ART_CONCEPT_MANUAL_PENDING',
            'build': 'CACHE_HIT_VALIDATED',
            'source_sha256': inputs['tools/render_b1_queen_keyart_a.py'],
            'native': 'production/art/b1_queen_room_a/B1_queen_room_native_640x360.png',
            'keyart_sha256': sha(EVIDENCE / 'B1_queen_room_keyart.png'),
            'approval': 'B1_PENDING',
        }, indent=2))
        return
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    layers = {
        "background": build_background(),
        "architecture": build_architecture(),
        "foreground": build_foreground(),
        "lighting": build_lighting(),
    }
    paths = {}
    for name, image in layers.items():
        path = OUT / f"{name}_640x360.png"
        image.save(path, optimize=True)
        paths[name] = path
    composite = layers["background"].copy()
    for name in ("architecture", "foreground", "lighting"):
        composite = Image.alpha_composite(composite, layers[name])
    native = OUT / "B1_queen_room_native_640x360.png"
    enlarged = EVIDENCE / "B1_queen_room_keyart.png"
    comparison = EVIDENCE / "B1_vs_expedition.png"
    mass = EVIDENCE / "B1_A1_mass_640x360.png"
    qa5_dir = EVIDENCE / 'qa5'
    qa5_dir.mkdir(parents=True, exist_ok=True)
    qa5_before_after = qa5_dir / 'B1_QA5_ORDERED_BEFORE_AFTER.png'
    layout_contract = qa5_dir / 'QA5_ORDERED_LAYOUT_CONTRACT.json'
    qa6_dir = EVIDENCE / 'qa6'
    qa6_dir.mkdir(parents=True, exist_ok=True)
    qa6_before_after = qa6_dir / 'B1_QA6_QUEEN_ANATOMY_BEFORE_AFTER.png'
    anatomy_contract = qa6_dir / 'QA6_QUEEN_ANATOMY_CONTRACT.json'
    qa7_dir = EVIDENCE / 'qa7'
    qa7_dir.mkdir(parents=True, exist_ok=True)
    qa7_before_after = qa7_dir / 'B1_QA7_ORGANIC_ENVIRONMENT_BEFORE_AFTER.png'
    environment_contract = qa7_dir / 'QA7_ORGANIC_ENVIRONMENT_CONTRACT.json'
    composite.save(native, optimize=True)
    composite.resize((1280, 720), Image.Resampling.NEAREST).save(enlarged, optimize=True)
    build_mass_study().save(mass, optimize=True)
    expedition = Image.open(ROOT / "docs/hub/H1_expedition.png").convert("RGBA")
    board = Image.new("RGBA", (2560, 720), (0, 0, 0, 255))
    board.paste(expedition, (0, 0))
    board.paste(Image.open(enlarged).convert("RGBA"), (1280, 0))
    board.save(comparison, optimize=True)
    # QA5 evidence is immutable history. QA6 only verifies it remains present.
    if not qa5_before_after.is_file():
        raise FileNotFoundError(f'Frozen QA5 evidence missing: {qa5_before_after}')
    write_layout_contract(layout_contract)
    # QA6 evidence is immutable history. QA7 only verifies the frozen files exist.
    if not qa6_before_after.is_file() or not anatomy_contract.is_file():
        raise FileNotFoundError('Frozen QA6 anatomy evidence is missing')
    qa6_baseline = Image.open(qa7_dir / 'QA6_BASELINE_KEYART.png').convert('RGBA')
    environment_board = Image.new('RGBA', (2560, 720), (8, 7, 13, 255))
    environment_board.paste(qa6_baseline, (0, 0))
    environment_board.paste(Image.open(enlarged).convert('RGBA'), (1280, 0))
    ImageDraw.Draw(environment_board).rectangle((1278, 0, 1281, 719), fill='#d7bd8b')
    environment_board.save(qa7_before_after, optimize=True)
    write_environment_contract(environment_contract)
    source = Path(__file__).resolve()
    reference = json.loads((ROOT / "production/art/B1_A0_REFERENCE_LOCK.json").read_text(encoding="utf-8"))
    ref_by_id = {row["id"]: row for row in reference["references"]}
    manifest = {
        "schema": "az-b1-art-production-contract-v1",
        "status": "ART_CONCEPT_MANUAL_PENDING",
        "source_build": "v30.61 B1 organic-environment art revision QA7 / B0 approved / ADR-001 A approved / B1 art unapproved, replacement pending review",
        "a0_reference_lock": "production/art/B1_A0_REFERENCE_LOCK.json",
        "reference_lock": {
            "expedition": {
                "path": ref_by_id["expedition_runtime_style"]["path"],
                "sha256": ref_by_id["expedition_runtime_style"]["sha256"],
                "approval": "REFERENCE_ONLY"
            },
            "rejected_hub": {
                "path": ref_by_id["current_hub_rejected"]["path"],
                "sha256": ref_by_id["current_hub_rejected"]["sha256"],
                "approval": "REJECTED"
            }
        },
        "production_input_sha256": inputs,
        "production_output_sha256": {name: sha(path) for name, path in published_art_paths().items()},
        "artwork": {
            "authoring_method": "claude-code-locked-pixel",
            "source": source.relative_to(ROOT).as_posix(),
            "source_sha256": sha(source),
            "layers": {name: {"path": path.relative_to(ROOT).as_posix(), "sha256": sha(path)} for name, path in paths.items()},
            "native_preview": native.relative_to(ROOT).as_posix(),
            "enlarged_preview": enlarged.relative_to(ROOT).as_posix(),
            "comparison": comparison.relative_to(ROOT).as_posix(),
            "mass_study": mass.relative_to(ROOT).as_posix(),
            "qa5_before_after": qa5_before_after.relative_to(ROOT).as_posix(),
            "layout_contract": layout_contract.relative_to(ROOT).as_posix(),
            "qa6_before_after": qa6_before_after.relative_to(ROOT).as_posix(),
            "anatomy_contract": anatomy_contract.relative_to(ROOT).as_posix(),
            "qa7_before_after": qa7_before_after.relative_to(ROOT).as_posix(),
            "environment_contract": environment_contract.relative_to(ROOT).as_posix(),
            "user_visual_approval": False
        },
        "notes": [
            "Offline deterministic code-authored pixel art; no runtime procedural painting.",
            "Existing player sprite is used at native scale only as a gameplay-size reference.",
            "QA5 bounded functional prop clusters and reserved circulation lane remain unchanged.",
            "QA6 rebuilds the queen with six five-joint legs, five tergites, two waist nodes, wing scars, antennae and opposing mandibles.",
            "QA7 replaces flat repetitive nursery and wall marks with bounded strata shelves, load buttresses, excavation scallops and a rooted three-membrane brood alcove.",
            "Technical evidence does not equal user art approval or runtime implementation."
        ]
    }
    (ROOT / "production/art/B1_ART_MANIFEST.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "status": "ART_CONCEPT_MANUAL_PENDING",
        "native": native.relative_to(ROOT).as_posix(),
        "keyart": enlarged.relative_to(ROOT).as_posix(),
        "comparison": comparison.relative_to(ROOT).as_posix(),
        "source_sha256": sha(source),
        "keyart_sha256": sha(enlarged),
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
