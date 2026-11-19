#!/usr/bin/env python3
"""B1 QA11: code-native top-down queen chamber rebuilt from an empty canvas.

This follows the source-authoring pattern used by the historic Claude modules:
authored landmarks, scan-line silhouettes, picture-space material masks,
deterministic clustered texture, semantic layers and a cached prebake.  It does
not use ImageDraw, generated imagery, runtime primitive overlays or a previous
candidate as a paint base.  QA10 and the Claude expedition capture are used
only for side-by-side evidence.
"""
from __future__ import annotations

from pathlib import Path
from PIL import Image
import hashlib
import json
import math
import os
import time
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
QA10 = ROOT / "production/art/b1_qa10_natural_exit/B1_QA10_NATURAL_EXIT_640x360.png"
GOLDEN = ROOT / "docs/hub/H1_expedition.png"
REJECTED_HUB = ROOT / "docs/hub/H1_NATIVE_QUEEN_V361.png"
APPROVALS = ROOT / "production/gates/approvals.json"
OUT = ROOT / "production/art/b1_qa11_claude_code_native"
DOC = ROOT / "docs/studio/evidence/qa11"
W, H = 640, 360

PAL = {
    "void": "#08070e", "deep": "#100d16", "floor": "#1c1722",
    "floor2": "#251c29", "soil0": "#1a1118", "soil1": "#34242a",
    "soil2": "#53383a", "soil3": "#76514a", "soil4": "#a2765f",
    "root0": "#241719", "root1": "#5b3c31", "root2": "#9a6d50",
    "silk0": "#3b3037", "silk1": "#786a67", "silk2": "#c5b29b",
    "egg0": "#594f45", "egg1": "#c8b893", "egg2": "#f2ddae",
    "chitin0": "#291a20", "chitin1": "#6b3d36", "chitin2": "#a85f43",
    "chitin3": "#d68b58", "chitin4": "#f2bd78", "green0": "#18302c",
    "green1": "#396653", "green2": "#7ea87a", "violet0": "#322646",
    "violet1": "#6c4f8b", "violet2": "#b182d4", "violet3": "#e0baff",
    "resin0": "#4c2f1c", "resin1": "#a96227", "resin2": "#efbd52",
}


def rgba(value, alpha=255):
    if isinstance(value, tuple):
        return (*value[:3], value[3] if len(value) == 4 else alpha)
    value = value.lstrip("#")
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4)) + (alpha,)


class PixelCanvas:
    """Native integer-pixel painter with no vector or ImageDraw dependency."""

    def __init__(self, fill=(0, 0, 0, 0)):
        self.px = np.empty((H, W, 4), dtype=np.uint8)
        self.px[:] = rgba(fill)

    def dot(self, x, y, color):
        x, y = int(round(x)), int(round(y))
        if not (0 <= x < W and 0 <= y < H):
            return
        src = rgba(color)
        if src[3] == 255:
            self.px[y, x] = src
            return
        a = src[3] / 255.0
        dst = self.px[y, x].astype(np.float32)
        self.px[y, x, :3] = np.clip(np.round(dst[:3] * (1 - a) + np.array(src[:3]) * a), 0, 255)
        self.px[y, x, 3] = max(int(dst[3]), src[3])

    def rect(self, x, y, w, h, color):
        x0, y0 = max(0, int(round(x))), max(0, int(round(y)))
        x1, y1 = min(W, x0 + max(1, int(round(w)))), min(H, y0 + max(1, int(round(h))))
        if x1 <= x0 or y1 <= y0:
            return
        src = rgba(color)
        if src[3] == 255:
            self.px[y0:y1, x0:x1] = src
        else:
            for yy in range(y0, y1):
                for xx in range(x0, x1):
                    self.dot(xx, yy, src)

    def line(self, points, color, width=1):
        for a, b in zip(points, points[1:]):
            x0, y0 = map(int, map(round, a)); x1, y1 = map(int, map(round, b))
            dx, sx = abs(x1 - x0), 1 if x0 < x1 else -1
            dy, sy = -abs(y1 - y0), 1 if y0 < y1 else -1
            err = dx + dy
            while True:
                half = width // 2
                self.rect(x0 - half, y0 - half, width, width, color)
                if x0 == x1 and y0 == y1:
                    break
                e2 = err * 2
                if e2 >= dy:
                    err += dy; x0 += sx
                if e2 <= dx:
                    err += dx; y0 += sy

    def polygon(self, points, color):
        pts = [(int(round(x)), int(round(y))) for x, y in points]
        min_y = max(0, min(y for _, y in pts)); max_y = min(H - 1, max(y for _, y in pts))
        for y in range(min_y, max_y + 1):
            intersections = []
            for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
                if y1 == y2 or y < min(y1, y2) or y >= max(y1, y2):
                    continue
                intersections.append(x1 + (y - y1) * (x2 - x1) / (y2 - y1))
            intersections.sort()
            for left, right in zip(intersections[0::2], intersections[1::2]):
                self.rect(math.ceil(left), y, math.floor(right) - math.ceil(left) + 1, 1, color)

    def pixel_ellipse(self, cx, cy, rx, ry, base, deep, light, outline=1):
        """Claude/NEST-style discrete scan-line silhouette and 3-tone shell."""
        for j in range(-int(math.ceil(ry)), int(math.ceil(ry)) + 1):
            q = j / ry
            if abs(q) > 1:
                continue
            reach = rx * math.sqrt(max(0, 1 - q * q))
            left, right = int(math.ceil(cx - reach)), int(math.floor(cx + reach))
            for x in range(left, right + 1):
                u = (x - cx) / rx
                edge = abs(u) > 0.86 or abs(q) > 0.84
                color = deep if edge else light if (u < -0.24 or q < -0.34) else base
                self.dot(x, cy + j, color)
        if outline > 1:
            # Reinforce only the underside, retaining crisp top-left highlight.
            self.line([(cx - rx * .72, cy + ry * .66), (cx, cy + ry), (cx + rx * .72, cy + ry * .66)], deep, outline - 1)

    def image(self):
        return Image.fromarray(self.px, "RGBA")


def composite(bottom: PixelCanvas, top: PixelCanvas):
    a = top.px[:, :, 3:4].astype(np.float32) / 255.0
    out = bottom.px.astype(np.float32)
    out[:, :, :3] = out[:, :, :3] * (1 - a) + top.px[:, :, :3] * a
    out[:, :, 3:4] = np.maximum(out[:, :, 3:4], top.px[:, :, 3:4])
    bottom.px[:] = np.clip(np.round(out), 0, 255).astype(np.uint8)


def mask_for_polygon(points):
    layer = PixelCanvas()
    layer.polygon(points, (255, 255, 255, 255))
    return layer.px[:, :, 3] > 0


def lcg(seed):
    state = seed & 0xFFFFFFFF
    while True:
        state = (1664525 * state + 1013904223) & 0xFFFFFFFF
        yield state / 4294967296


CHAMBER = [
    (44, 112), (58, 78), (86, 56), (133, 45), (183, 51), (226, 42),
    (274, 49), (296, 43), (344, 44), (383, 50), (430, 41), (480, 49),
    (533, 57), (574, 81), (599, 119), (604, 170), (598, 225), (584, 275),
    (555, 311), (504, 326), (448, 322), (398, 331), (341, 326), (286, 332),
    (226, 325), (172, 331), (120, 318), (79, 296), (52, 261), (39, 216),
    (42, 167),
]


def draw_wall_band(canvas, points, offset, color):
    cx, cy = 320, 190
    scaled = [(cx + (x - cx) * offset, cy + (y - cy) * offset) for x, y in points]
    canvas.polygon(scaled, color)
    return scaled


def build_background():
    c = PixelCanvas(rgba(PAL["void"]))
    draw_wall_band(c, CHAMBER, 1.0, PAL["soil0"])
    inner1 = draw_wall_band(c, CHAMBER, .965, PAL["soil1"])
    inner2 = draw_wall_band(c, CHAMBER, .925, PAL["soil2"])
    inner3 = draw_wall_band(c, CHAMBER, .885, PAL["floor"])
    floor_mask = mask_for_polygon(inner3)

    # Source-style clustered floor texture, deterministic and bounded by room.
    rnd = lcg(0x260341)
    for _ in range(7200):
        x, y = int(next(rnd) * W), int(next(rnd) * H)
        if not floor_mask[y, x]:
            continue
        roll = next(rnd)
        color = "#33273a" if roll > .76 else "#15121b" if roll < .16 else "#27202d"
        c.rect(x, y, 1 + int(next(rnd) > .84), 1, color)

    # Geologic strata are authored arcs tied to the wall, never ambient scatter.
    strata = [
        [(58, 106), (91, 81), (135, 68), (180, 72)],
        [(74, 284), (119, 301), (166, 311), (215, 307)],
        [(420, 61), (471, 64), (520, 74), (566, 102)],
        [(455, 309), (506, 302), (548, 280), (575, 247)],
        [(48, 153), (65, 168), (70, 196), (55, 221)],
    ]
    for i, path in enumerate(strata):
        c.line(path, PAL["soil4"] if i % 2 == 0 else PAL["soil3"], 2)
        c.line([(x, y + 2) for x, y in path], PAL["soil0"], 2)

    # Mineral seams use structured clusters, not broad procedural noise.
    seams = [
        [(107, 74), (119, 70), (132, 73), (145, 68)],
        [(490, 77), (505, 73), (522, 79), (536, 76)],
        [(90, 277), (104, 282), (118, 278), (133, 284)],
        [(484, 296), (502, 290), (519, 293), (535, 286)],
    ]
    for path in seams:
        c.line(path, "#6d566e", 2)
        for x, y in path[1:-1]:
            c.rect(x, y - 2, 3, 1, "#b28cc2")
    return c, floor_mask


def draw_root(canvas, points, width=5):
    canvas.line(points, PAL["root0"], width + 3)
    canvas.line(points, PAL["root1"], width)
    canvas.line([(x - 1, y - 1) for x, y in points], PAL["root2"], 1)
    for x, y in points[1:-1]:
        canvas.rect(x - 1, y, 2, 1, "#3b2723")


def fungus(canvas, x, y, scale=1, violet=True):
    stem = "#8a8173"
    canvas.rect(x - scale, y - 7 * scale, 2 * scale, 8 * scale, stem)
    if violet:
        canvas.pixel_ellipse(x, y - 7 * scale, 6 * scale, 3 * scale, PAL["violet2"], PAL["violet0"], PAL["violet3"])
    else:
        canvas.pixel_ellipse(x, y - 7 * scale, 6 * scale, 3 * scale, PAL["green2"], PAL["green0"], "#b9d6a8")


def mycelium_cluster(canvas, x, y, flip=1, violet=True):
    """Authored wall-bound cluster from the Claude ecology vocabulary."""
    offsets = [(-12, 2, 1), (-5, -5, 1), (3, 1, 1), (11, -3, 1)]
    for index, (ox, oy, scale) in enumerate(offsets):
        fungus(canvas, x + ox * flip, y + oy, scale, violet if index != 2 else not violet)
    for ox, oy in [(-16, -9), (-8, -16), (1, -12), (8, -18), (16, -10), (20, -2)]:
        canvas.rect(x + ox * flip, y + oy, 1, 1, PAL["violet3"] if violet else "#b9d6a8")


def stone_cluster(canvas, x, y, scale=1):
    canvas.pixel_ellipse(x, y, 10 * scale, 6 * scale, "#574f49", "#211d22", "#9a8c78")
    canvas.line([(x - 6 * scale, y - 2 * scale), (x, y + scale), (x + 5 * scale, y - 3 * scale)], "#2d2830", 1)
    canvas.line([(x - 3 * scale, y - 4 * scale), (x + 2 * scale, y - 2 * scale)], "#c0ac8e", 1)


def egg(canvas, x, y, rx=5, ry=8):
    canvas.pixel_ellipse(x, y, rx, ry, PAL["egg1"], PAL["egg0"], PAL["egg2"])
    canvas.rect(x - 2, y - ry + 2, 2, 2, "#fff0c8")


def build_architecture():
    c = PixelCanvas()

    # Natural exit throat: open to the top frame, scan-line banks, no portal ring.
    for y in range(0, 114):
        t = y / 114
        center = 321 + math.sin(y * .12) * 3
        half = 22 + t * 28 + math.sin(y * .21) * 2
        left, right = int(center - half), int(center + half)
        c.rect(left - 11, y, 11, 1, PAL["soil1"] if y % 7 else PAL["soil3"])
        c.rect(right, y, 11, 1, PAL["soil1"] if y % 7 else PAL["soil3"])
        c.rect(left, y, right - left, 1, "#0b0a11" if y < 75 else PAL["deep"])
        if y % 13 == 0:
            c.rect(left - 7, y, 5, 2, PAL["soil4"])
            c.rect(right + 2, y, 5, 2, PAL["soil3"])
    draw_root(c, [(283, 4), (279, 30), (286, 58), (278, 93), (286, 116)], 4)
    draw_root(c, [(361, 2), (366, 28), (359, 56), (368, 84), (358, 114)], 4)

    # Brood alcove on the left: layered silk bowl with ordered eggs.
    brood_outer = [(70, 128), (83, 100), (112, 86), (151, 89), (185, 106), (202, 137),
                   (193, 169), (164, 187), (119, 188), (83, 172)]
    brood_inner = [(83, 131), (94, 111), (119, 101), (150, 103), (177, 116), (187, 139),
                   (179, 161), (153, 175), (119, 175), (95, 162)]
    c.polygon(brood_outer, PAL["silk0"])
    c.line(brood_outer + [brood_outer[0]], PAL["silk2"], 2)
    c.polygon(brood_inner, "#29242a")
    for rib in [
        [(82, 124), (109, 143), (181, 151)], [(92, 107), (126, 128), (184, 135)],
        [(87, 159), (123, 148), (184, 119)], [(109, 94), (121, 170)],
        [(153, 96), (145, 173)],
    ]:
        c.line(rib, PAL["silk1"], 1)
    egg_positions = [
        (105, 121, 5, 8), (124, 116, 5, 9), (145, 119, 6, 9), (164, 126, 5, 8),
        (96, 143, 5, 8), (117, 140, 6, 9), (139, 143, 5, 8), (160, 146, 6, 9),
        (108, 161, 5, 8), (130, 160, 5, 9), (151, 161, 5, 8),
    ]
    for args in egg_positions:
        egg(c, *args)

    # Queen cradle: compact living substrate rather than a ceremonial machine.
    c.pixel_ellipse(458, 226, 108, 24, "#3e4635", "#17181a", "#76775a", 2)
    c.pixel_ellipse(458, 218, 96, 17, "#675c4d", "#25232a", "#a28e70")
    for i in range(-8, 9):
        x = 458 + i * 10
        c.rect(x, 219 + (i % 3), 7, 1, PAL["green2"] if i % 2 else PAL["silk2"])

    # Offerings/readable interaction objects in a compact bounded cluster.
    for x, y, s in [(275, 206, 7), (292, 214, 5), (307, 202, 6)]:
        c.pixel_ellipse(x, y, s, max(3, s - 2), PAL["resin1"], PAL["resin0"], PAL["resin2"])
    for x, y in [(266, 224), (282, 228), (300, 225)]:
        c.pixel_ellipse(x, y, 4, 3, "#7f6f58", "#2a2525", "#c9b58d")

    # Ordered fungal lamps anchored near walls and functional clusters.
    for x, y, s, violet in [
        (71, 226, 1, True), (93, 249, 1, True), (192, 92, 1, False),
        (542, 104, 1, True), (572, 139, 1, True), (548, 279, 1, True),
        (518, 300, 1, False), (213, 304, 1, True),
    ]:
        fungus(c, x, y, s, violet)

    # Larger bounded ecology clusters restore the expedition's visual density
    # while preserving the center interaction lane.
    for x, y, flip, violet in [
        (83, 96, 1, True), (221, 68, -1, False), (468, 69, 1, True),
        (559, 110, -1, True), (570, 247, -1, True), (516, 306, 1, False),
        (213, 312, -1, True), (74, 252, 1, True),
    ]:
        mycelium_cluster(c, x, y, flip, violet)
    for x, y, s in [(242, 91, 1), (527, 83, 1), (92, 286, 1), (474, 300, 1)]:
        stone_cluster(c, x, y, s)

    # Low floor relief and silk impressions are readable material landmarks,
    # not decoration spread through the navigation corridor.
    for cx, cy, rx, ry in [(238, 146, 13, 7), (260, 170, 10, 6), (353, 98, 15, 7),
                           (383, 281, 12, 6), (164, 274, 14, 7), (516, 158, 10, 5)]:
        c.pixel_ellipse(cx, cy, rx, ry, "#2a2230", "#131018", "#3e3344")
        c.line([(cx - rx // 2, cy), (cx, cy - 2), (cx + rx // 2, cy + 1)], "#55435e", 1)
    return c


def draw_queen(c):
    # Contact shadow and six articulated legs first.
    c.pixel_ellipse(445, 203, 98, 31, "#0d0b11", "#08070c", "#17131a")
    leg_paths = [
        [(491, 189), (477, 171), (458, 158), (441, 148)],
        [(511, 186), (508, 164), (497, 148), (486, 136)],
        [(529, 190), (545, 172), (559, 157), (571, 145)],
        [(491, 210), (475, 229), (456, 241), (438, 249)],
        [(511, 214), (507, 236), (496, 252), (484, 265)],
        [(529, 211), (546, 228), (561, 243), (576, 255)],
    ]
    for index, path in enumerate(leg_paths):
        c.line(path, PAL["chitin0"], 6)
        c.line(path, PAL["chitin1"], 3)
        c.line([(x, y - 1 if index < 3 else y + 1) for x, y in path[:3]], PAL["chitin3"], 1)
        for x, y in path[1:-1]:
            c.pixel_ellipse(x, y, 3, 3, PAL["chitin2"], PAL["chitin0"], PAL["chitin4"])

    # Abdomen, two waist nodes, thorax and head are discrete source landmarks.
    c.pixel_ellipse(414, 201, 60, 31, PAL["chitin2"], PAL["chitin0"], PAL["chitin4"], 2)
    # Five tergite divisions follow curvature instead of vertical flat bars.
    for i, x in enumerate([380, 395, 411, 428, 444]):
        top = 176 + abs(x - 414) // 16
        bottom = 226 - abs(x - 414) // 20
        c.line([(x - 2, top), (x + (i - 2), 200), (x - 1, bottom)], "#4c292b", 2)
        c.line([(x - 1, top + 2), (x + (i - 2), 194)], "#e3a66a", 1)
    c.line([(366, 192), (385, 177), (413, 171), (439, 178)], "#f0be7c", 2)

    c.pixel_ellipse(472, 201, 6, 6, PAL["chitin2"], PAL["chitin0"], PAL["chitin4"])
    c.pixel_ellipse(484, 201, 7, 7, PAL["chitin1"], PAL["chitin0"], PAL["chitin3"])
    c.pixel_ellipse(505, 200, 20, 15, PAL["chitin2"], PAL["chitin0"], PAL["chitin4"], 2)
    c.pixel_ellipse(536, 199, 17, 14, PAL["chitin2"], PAL["chitin0"], PAL["chitin4"], 2)

    # Thoracic keel, compound eyes, opposing mandibles and antennae.
    c.line([(498, 188), (505, 200), (499, 213)], "#edac6c", 1)
    c.rect(539, 189, 3, 3, "#171118"); c.rect(540, 189, 1, 1, "#d7b06b")
    c.rect(539, 206, 3, 3, "#171118"); c.rect(540, 206, 1, 1, "#d7b06b")
    c.line([(550, 195), (560, 190), (568, 192)], PAL["chitin1"], 3)
    c.line([(550, 204), (560, 210), (568, 207)], PAL["chitin1"], 3)
    c.line([(545, 188), (553, 174), (566, 166), (578, 155)], PAL["chitin3"], 2)
    c.line([(547, 210), (556, 221), (569, 227), (581, 235)], PAL["chitin3"], 2)
    # Two wing scars show queen caste without drawing decorative wings.
    c.line([(494, 190), (505, 182), (516, 188)], "#f0c18f", 1)
    c.line([(494, 209), (505, 217), (516, 212)], "#9d6951", 1)


def draw_worker(c, x=322, y=279):
    # Code-native scale checker matching gameplay size and top-down orientation.
    c.pixel_ellipse(x, y + 7, 6, 7, "#875224", "#2b1c17", "#d99b42")
    c.pixel_ellipse(x, y - 1, 4, 4, "#a96926", "#2b1c17", "#e5ae55")
    c.pixel_ellipse(x, y - 8, 5, 4, "#9b5e21", "#281916", "#e0a64a")
    for side in (-1, 1):
        for dy in (-3, 2, 7):
            c.line([(x + side * 2, y + dy), (x + side * 8, y + dy - 4), (x + side * 12, y + dy - 2)], "#9a642d", 1)
    c.line([(x - 2, y - 11), (x - 7, y - 16)], "#d09a4f", 1)
    c.line([(x + 2, y - 11), (x + 7, y - 16)], "#d09a4f", 1)


def build_actors():
    c = PixelCanvas()
    draw_queen(c)
    draw_worker(c)
    # Nurses near brood, smaller and visually subordinate.
    draw_worker(c, 215, 169)
    draw_worker(c, 231, 184)
    return c


def build_foreground():
    c = PixelCanvas()
    # Foreground root braces frame the chamber but never cross the play lane.
    draw_root(c, [(40, 249), (59, 265), (70, 293), (96, 318)], 7)
    draw_root(c, [(600, 238), (582, 263), (573, 291), (548, 315)], 7)
    draw_root(c, [(110, 327), (137, 312), (163, 323)], 4)
    draw_root(c, [(471, 326), (496, 311), (521, 320)], 4)
    # Sparse foreground silk fibres attached to brood cradle.
    for path in [[(72, 157), (61, 181), (58, 207)], [(195, 151), (209, 177), (215, 203)]]:
        c.line(path, PAL["silk0"], 3)
        c.line([(x - 1, y) for x, y in path], PAL["silk2"], 1)
    return c


def build_lighting(surface_mask):
    c = PixelCanvas()
    sources = [
        (455, 197, 185, (170, 86, 34), 0.22),
        (80, 219, 88, (92, 62, 164), 0.30),
        (558, 124, 82, (88, 58, 166), 0.28),
        (541, 272, 74, (80, 55, 150), 0.24),
    ]
    for y in range(H):
        for x in range(W):
            if not surface_mask[y, x]:
                continue
            add = np.zeros(3, dtype=np.float32)
            alpha = 0.0
            for sx, sy, radius, color, strength in sources:
                dist = math.hypot(x - sx, y - sy)
                if dist >= radius:
                    continue
                # Four hard pixel bands; no blurred radial-gradient overlay.
                q = 1 - dist / radius
                band = math.floor(q * 4) / 4
                add += np.array(color) * band * strength
                alpha = max(alpha, band * strength)
            if alpha > 0:
                # Normalize the source mixture; alpha carries the band energy.
                c.px[y, x, :3] = np.clip(add / max(alpha, .001), 0, 255).astype(np.uint8)
                c.px[y, x, 3] = min(92, int(alpha * 180))
    return c


def build_all():
    background, floor_mask = build_background()
    architecture = build_architecture()
    actors = build_actors()
    foreground = build_foreground()
    visible_mask = floor_mask | (architecture.px[:, :, 3] > 0) | (actors.px[:, :, 3] > 0)
    lighting = build_lighting(visible_mask)

    final = PixelCanvas()
    final.px[:] = background.px
    for layer in (architecture, actors, lighting, foreground):
        composite(final, layer)
    return {
        "background": background,
        "architecture": architecture,
        "actors": actors,
        "lighting": lighting,
        "foreground": foreground,
        "composite": final,
    }


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def output_paths():
    return [
        OUT / "background_640x360.png",
        OUT / "architecture_640x360.png",
        OUT / "actors_640x360.png",
        OUT / "lighting_640x360.png",
        OUT / "foreground_640x360.png",
        OUT / "B1_QA11_CODE_NATIVE_640x360.png",
        OUT / "B1_QA11_CODE_NATIVE_1280x720.png",
        DOC / "QA10_VS_QA11_640x360.png",
        DOC / "CLAUDE_GOLDEN_VS_QA11_640x360.png",
        DOC / "REJECTED_QA10_QA11_TRIPTYCH_640x360.png",
        DOC / "QA11_ART_CONTRACT.json",
        DOC / "QA11_BUILD_REPORT.json",
    ]


def input_hashes():
    return {
        "builder": sha(Path(__file__)), "qa10_comparison_only": sha(QA10),
        "golden_comparison_only": sha(GOLDEN), "rejected_hub_comparison_only": sha(REJECTED_HUB),
        "approvals": sha(APPROVALS),
    }


def cache_valid():
    manifest = DOC / "QA11_BUILD_MANIFEST.json"
    try:
        data = json.loads(manifest.read_text(encoding="utf-8"))
        current = {p.relative_to(ROOT).as_posix(): sha(p) for p in output_paths() if p.exists()}
        return data["inputs"] == input_hashes() and data["outputs"] == current and len(current) == len(output_paths())
    except (OSError, ValueError, KeyError, TypeError):
        return False


def save_board(left, right, path):
    board = Image.new("RGBA", (W * 2, H), (0, 0, 0, 255))
    board.paste(left, (0, 0)); board.paste(right, (W, 0)); board.save(path, optimize=True)


def bake():
    approvals = json.loads(APPROVALS.read_text(encoding="utf-8"))
    assert approvals["stages"]["B0"]["status"] == "APPROVED"
    assert approvals["stages"]["B1"]["status"] == "PENDING"
    assert approvals["stages"]["B2"]["status"] == "PENDING"
    OUT.mkdir(parents=True, exist_ok=True); DOC.mkdir(parents=True, exist_ok=True)
    layers = build_all()
    mapping = {
        "background": OUT / "background_640x360.png",
        "architecture": OUT / "architecture_640x360.png",
        "actors": OUT / "actors_640x360.png",
        "lighting": OUT / "lighting_640x360.png",
        "foreground": OUT / "foreground_640x360.png",
        "composite": OUT / "B1_QA11_CODE_NATIVE_640x360.png",
    }
    for name, path in mapping.items():
        layers[name].image().save(path, optimize=True)
    native = mapping["composite"]
    layers["composite"].image().resize((1280, 720), Image.Resampling.NEAREST).save(
        OUT / "B1_QA11_CODE_NATIVE_1280x720.png", optimize=True
    )

    qa10 = Image.open(QA10).convert("RGBA")
    golden = Image.open(GOLDEN).convert("RGBA").resize((W, H), Image.Resampling.NEAREST)
    rejected = Image.open(REJECTED_HUB).convert("RGBA").resize((W, H), Image.Resampling.NEAREST)
    current = layers["composite"].image()
    save_board(qa10, current, DOC / "QA10_VS_QA11_640x360.png")
    save_board(golden, current, DOC / "CLAUDE_GOLDEN_VS_QA11_640x360.png")
    triptych = Image.new("RGBA", (W * 3, H), (0, 0, 0, 255))
    triptych.paste(rejected, (0, 0)); triptych.paste(qa10, (W, 0)); triptych.paste(current, (W * 2, 0))
    triptych.save(DOC / "REJECTED_QA10_QA11_TRIPTYCH_640x360.png", optimize=True)

    contract = {
        "schema": "antzero-b1-qa11-code-native-contract-v1",
        "authoring": {
            "empty_canvas_rebuild": True, "ImageDraw_used": False, "image_generation_used": False,
            "previous_candidate_used_as_paint_base": False, "runtime_primitive_overlay": False,
            "authored_landmarks": True, "scanline_silhouettes": True,
            "semantic_layers": ["background", "architecture", "actors", "lighting", "foreground"],
            "deterministic_cluster_texture": True, "unseeded_random_calls": 0,
        },
        "composition": {
            "view": "TOP_DOWN_ADR001_A", "queen": "RIGHT_FOCAL_THIRD",
            "brood_alcove": "LEFT_FUNCTIONAL_CLUSTER", "sortie_throat": "TOP_CENTER_OPEN_BURROW",
            "interaction_lane": "BOTTOM_CENTER_TO_QUEEN", "labels_required": False,
        },
        "queen_anatomy": {
            "abdomen_tergites": 5, "waist_nodes": 2, "thorax": 1, "head": 1,
            "articulated_legs": 6, "antennae": 2, "opposed_mandibles": 2, "wing_scars": 2,
        },
        "lighting": {"warm_queen_sources": 1, "cool_fungal_sources": 3, "quantized_bands": 4, "blurred_glows": 0},
        "approval": {"B1": "PENDING", "game_applied": False, "art_approved": False},
    }
    (DOC / "QA11_ART_CONTRACT.json").write_text(json.dumps(contract, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    report = {
        "schema": "antzero-b1-qa11-code-native-report-v1",
        "status": "ART_CONCEPT_MANUAL_PENDING", "game_applied": False,
        "B1_approved": False, "B2_applied": False, "dimensions": [W, H],
        "native_sha256": sha(native), "golden_reference_sha256": sha(GOLDEN),
        "qa10_reference_sha256": sha(QA10), "rejected_hub_sha256": sha(REJECTED_HUB),
        "pipeline": "EMPTY_CANVAS_DETERMINISTIC_CODE_NATIVE_PREBAKE",
        "runtime_files_modified": False, "long_play": "OUT_OF_SCOPE_BY_DIRECTOR",
        "self_review": "ITERATION_2_VISUALLY_INSPECTED_CANDIDATE",
    }
    (DOC / "QA11_BUILD_REPORT.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return report


def main():
    started = time.perf_counter()
    if os.environ.get("AZ_B1_QA11_FORCE_REBUILD") != "1" and cache_valid():
        print(json.dumps({"build": "CACHE_HIT_VALIDATED", "elapsed_ms": round((time.perf_counter() - started) * 1000, 3), "B1": "PENDING", "game_applied": False}))
        return
    report = bake()
    manifest = {
        "inputs": input_hashes(),
        "outputs": {p.relative_to(ROOT).as_posix(): sha(p) for p in output_paths()},
    }
    (DOC / "QA11_BUILD_MANIFEST.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"build": "FULL_REPRODUCIBLE", "elapsed_ms": round((time.perf_counter() - started) * 1000, 3), "native_sha256": report["native_sha256"], "B1": "PENDING", "game_applied": False}))


if __name__ == "__main__":
    main()
