# The SJR-BTM525 Bluetooth module of the HiFi board, modeled in Blender and set on its footprint: the STEP export from
# EasyEDA Pro has the footprint's silkscreen, and no body to go on it. Everything here is measured from the vendor's photo
# and pad drawing (electropeak.com/sjr-btm525-qcc5125-qualcomm-bluetooth-audio-module), except the color of its mask: the
# vendor's is blue, and this one is the matte black of the board it sits on. README has the whole recipe.
#
#   blender -b --factory-startup -P tools/sjr-btm525.py -- module-raw.glb
#
# Units are millimeters and the frame is the photo's: the origin in the middle of the module's underside, Y up the
# photo, pin 1 at the top left. MOUNT puts it on the board.
import math
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.geometry import tessellate_polygon

W, H, T = 13.0, 18.0, 0.8                # the module's own circuit board
PITCH, HOLE, LAND, DEEP = 1.0, 0.33, 0.85, 0.57   # its pads: pitch, radius of the plated half hole, width, depth
LONG = [8.0 - i * PITCH for i in range(17)]       # 17 down each long side, the first 1 mm from the corner
SHORT = [-4.5 + i * PITCH for i in range(10)]     # 10 along each short side, the first 2 mm from the corner
TAB, CUT = 5.0, 0.1                      # the short sides are cut back a little between the corners

# The middle of the footprint's four corner marks, and just clear of the silkscreen (z 1.554). Its pin-1 dot is at the
# lower left, so the module lies a quarter turn counterclockwise from the photo.
MOUNT = Matrix.Translation((10.414, 36.196, 1.56)) @ Matrix.Rotation(math.pi / 2, 4, 'Z')

# color (sRGB 0-255), metalness, roughness. The mask and the silkscreen have the finishes of the main board's own: mat_1
# and mat_2 in packages/ui/src/islands/board-scene.ts
FINISH = {
    'Mask': ((17, 17, 17), 0, 0.8), 'Clearance': ((11, 11, 11), 0, 0.8), 'Laminate': ((176, 160, 104), 0, 0.7),
    'Gold': ((240, 203, 144), 1, 0.3), 'Silkscreen': ((255, 255, 255), 0, 0.8), 'Tin': ((226, 225, 221), 0.9, 0.32),
    'Package': ((36, 36, 39), 0, 0.55), 'Mark': ((166, 155, 128), 0, 0.7), 'Etch': ((148, 147, 150), 0, 0.7), 'Dimple': ((22, 22, 24), 0, 0.6),
    'Lid': ((176, 171, 165), 1, 0.4), 'Rim': ((250, 205, 128), 1, 0.28), 'Engraving': ((52, 48, 46), 0, 0.7),
    'Ivory': ((226, 220, 202), 0, 0.5), 'Tint': ((186, 170, 134), 0, 0.5), 'Ferrite': ((56, 46, 42), 0, 0.6),
    'Olive': ((146, 127, 86), 0, 0.5), 'Brown': ((138, 106, 78), 0, 0.5), 'Gray': ((198, 194, 190), 0, 0.5), 'Black': ((22, 22, 25), 0, 0.5),
}

linear = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def material(name):
    full = f'SJR_BTM525_{name}'
    if full in bpy.data.materials:
        return bpy.data.materials[full]
    rgb, metal, rough = FINISH[name]
    made = bpy.data.materials.new(full)
    made.use_nodes = True
    shader = made.node_tree.nodes['Principled BSDF']
    shader.inputs['Base Color'].default_value = (*(linear(c / 255) for c in rgb), 1)
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Roughness'].default_value = rough
    return made


class Body:
    """Faces with a finish each, collected and then made into one mesh."""

    def __init__(self):
        self.points, self.faces, self.of, self.finishes = [], [], [], []

    def face(self, points, finish):
        if finish not in self.finishes:
            self.finishes.append(finish)
        first = len(self.points)
        self.points += [Vector(p) for p in points]
        self.faces.append(range(first, first + len(points)))
        self.of.append(self.finishes.index(finish))

    def flat(self, outline, z, finish):
        """A polygon lying at a height, facing up (its outline runs counterclockwise). It may be concave."""
        for tri in tessellate_polygon([[Vector((x, y, 0)) for x, y in outline]]):
            a, b, c = (Vector((*outline[i], z)) for i in tri)
            self.face([a, b, c] if (b - a).cross(c - a).z > 0 else [a, c, b], finish)

    def line(self, points, width, z, finish):
        """A line drawn on the board through some points, mitred at its corners; it closes if it ends where it starts."""
        points = [Vector(p) for p in points]
        closed = (points[0] - points[-1]).length < 1e-6
        ways = [(q - p).normalized() for p, q in zip(points, points[1:])]
        sides = [Vector((-w.y, w.x)) for w in ways]
        before = [sides[-1] if closed else sides[0], *sides]
        after = [*sides, sides[0] if closed else sides[-1]]
        out = [(m + n) / (1 + m.dot(n)) * width / 2 for m, n in zip(before, after)]
        for i in range(len(ways)):
            p, q, a, b = points[i], points[i + 1], out[i], out[i + 1]
            self.face([(*c, z) for c in (p - a, q - b, q + b, p + a)], finish)

    def wall(self, lower, upper, finish):
        """The band between two outlines of as many points, each a list of (x, y, z)."""
        n = len(lower)
        for i in range(n):
            j = (i + 1) % n
            self.face([lower[i], lower[j], upper[j], upper[i]], finish)

    def solid(self, layers, finish, top=None):
        """Stacked outlines [(outline, z)...], joined by walls and closed on top."""
        rings = [[(x, y, z) for x, y in outline] for outline, z in layers]
        for lower, upper in zip(rings, rings[1:]):
            self.wall(lower, upper, finish)
        self.flat(*layers[-1], top or finish)

    def block(self, x0, x1, y0, y1, z0, z1, finish, bevel=0.03):
        inner = rect(x0 + bevel, x1 - bevel, y0 + bevel, y1 - bevel)
        outer = rect(x0, x1, y0, y1)
        self.solid([(outer, z0), (outer, z1 - bevel), (inner, z1)], finish)

    def solder(self, x0, x1, y0, y1, z, rise):
        """A fillet: `rise` high at x0, where it wets the part, and thin at x1, the end of its land."""
        a, b = z + rise, z + 0.04
        up = (x1 > x0)
        order = lambda *p: p if up else p[::-1]
        self.face(order((x0, y0, a), (x1, y0, b), (x1, y1, b), (x0, y1, a)), 'Tin')
        self.face(order((x1, y0, z), (x1, y1, z), (x1, y1, b), (x1, y0, b)), 'Tin')
        self.face(order((x0, y0, z), (x1, y0, z), (x1, y0, b), (x0, y0, a)), 'Tin')
        self.face(order((x1, y1, z), (x0, y1, z), (x0, y1, a), (x1, y1, b)), 'Tin')

    def text(self, words, x, y, z, length, height, turn, finish):
        """Lettering from (x, y), the left end of its baseline, `length` long and `height` tall, turned by degrees."""
        curve = bpy.data.curves.new('text', 'FONT')
        curve.body, curve.resolution_u, curve.fill_mode = words, 2, 'FRONT'
        holder = bpy.data.objects.new('text', curve)
        bpy.context.collection.objects.link(holder)
        bpy.context.view_layer.update()
        mesh = bpy.data.meshes.new_from_object(holder.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        xs, ys = [v.co.x for v in mesh.vertices], [v.co.y for v in mesh.vertices]
        place = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(turn), 4, 'Z') @ Matrix.Diagonal((length / (max(xs) - min(xs)), height / (max(ys) - min(ys)), 1, 1)) @ Matrix.Translation((-min(xs), -min(ys), 0))
        for polygon in mesh.polygons:
            self.face([place @ mesh.vertices[i].co for i in polygon.vertices], finish)
        bpy.data.objects.remove(holder)

    def mesh(self, name):
        made = bpy.data.meshes.new(name)
        made.from_pydata([p * 0.001 for p in self.points], [], [list(f) for f in self.faces])   # glTF is in meters
        for finish in self.finishes:
            made.materials.append(material(finish))
        made.polygons.foreach_set('material_index', self.of)
        welded = bmesh.new()
        welded.from_mesh(made)
        bmesh.ops.remove_doubles(welded, verts=welded.verts, dist=1e-7)
        welded.to_mesh(made)
        welded.free()
        made.polygons.foreach_set('use_smooth', [True] * len(made.polygons))
        made.set_sharp_from_angle(angle=math.radians(35))
        return made


def rect(x0, x1, y0, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def rounded(cx, cy, w, h, r, n=5):
    out = []
    for sx, sy, start in ((1, -1, -90), (1, 1, 0), (-1, 1, 90), (-1, -1, 180)):
        for i in range(n + 1):
            a = math.radians(start + 90 * i / n)
            out.append((cx + sx * (w / 2 - r) + r * math.cos(a), cy + sy * (h / 2 - r) + r * math.sin(a)))
    return out


def disc(cx, cy, r, n=20):
    return [(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n)) for i in range(n)]


def union(rects):
    """Overlapping rectangles as faces that do not overlap: the cells of the grid their sides make, joined along X."""
    xs, ys = sorted({v for r in rects for v in r[:2]}), sorted({v for r in rects for v in r[2:]})
    held = lambda x, y: any(r[0] < x < r[1] and r[2] < y < r[3] for r in rects)
    rows = []
    for y0, y1 in zip(ys, ys[1:]):
        row = [held((x0 + x1) / 2, (y0 + y1) / 2) for x0, x1 in zip(xs, xs[1:])]
        for i, on in enumerate(row):
            if on:
                rows.append((xs[i], xs[i + 1], y0, y1))
    return rows


# ---- the module's circuit board

def side(p, q, holes):
    """One side of the outline, from p toward q: its points, each with what the wall that starts there is made of."""
    p, q = Vector(p), Vector(q)
    along = (q - p).normalized()
    inward = Vector((-along.y, along.x))
    out = [(p, 'Laminate')]
    for s in holes:
        for i in range(9):
            a = math.pi * i / 8
            out.append((p + along * (s - HOLE * math.cos(a)) + inward * HOLE * math.sin(a), 'Gold' if i < 8 else 'Laminate'))
    return out


def board():
    body, w, h = Body(), W / 2, H / 2
    short = [x + TAB for x in SHORT]
    outline = [
        *side((-w, -h), (-TAB, -h), []), *side((-TAB, -h), (-TAB, CUT - h), []), *side((-TAB, CUT - h), (TAB, CUT - h), short), *side((TAB, CUT - h), (TAB, -h), []),
        *side((TAB, -h), (w, -h), []), *side((w, -h), (w, h), sorted(y + h for y in LONG)),
        *side((w, h), (TAB, h), []), *side((TAB, h), (TAB, h - CUT), []), *side((TAB, h - CUT), (-TAB, h - CUT), short), *side((-TAB, h - CUT), (-TAB, h), []),
        *side((-TAB, h), (-w, h), []), *side((-w, h), (-w, -h), sorted(h - y for y in LONG)),
    ]
    points = [tuple(p) for p, _ in outline]
    body.flat(points, T, 'Mask')
    for i, (_, finish) in enumerate(outline):
        (x0, y0), (x1, y1) = points[i], points[(i + 1) % len(points)]
        body.face([(x0, y0, 0), (x1, y1, 0), (x1, y1, T), (x0, y0, T)], finish)
    # Where the mask lies on bare laminate it is darker: along the pads and between them, around the parts, and in the gaps
    # on either side of the traces.
    z, x1, y1 = T + 0.015, w - DEEP, h - CUT - DEEP
    for y in LONG[:-1]:
        for x in (-w, x1):
            body.flat(rect(x, x + DEEP, y - PITCH + LAND / 2, y - LAND / 2), z, 'Clearance')
    for x in SHORT[:-1]:
        for y in (CUT - h, y1):
            body.flat(rect(x + LAND / 2, x + PITCH - LAND / 2, y, y + DEEP), z, 'Clearance')
    clear = [(-x1, -5.74, -2.9, 5.6), (-x1, -5.5, -8.43, -2.9), (-x1, -5.56, 5.6, 8.43), (5.6, x1, -8.43, 7.7), (-4.95, 3.3, 8.14, y1), (-5.0, 5.6, -y1, -8.12), (2.25, 5.6, 5.62, 6.15), (4.3, 5.6, 6.15, 6.42)]
    clear += [(x0, x1, y - 0.42, y + 0.42) for y in LEADS for x0, x1 in ((-5.3, -3.2), (2.05, 4.1))]
    clear += [(-5.57, -3.81, y - 0.37, y + 0.37) for y in LEFT] + [(3.02, 4.78, y - 0.37, y + 0.37) for y in RIGHT] + [(x - 0.37, x + 0.37, 5.73, 7.57) for x in TOP]
    clear += [(-5.48, -4.69, -2.74, -0.93), (-4.41, -1.02, -2.6, -0.93), (-0.7, 2.7, -2.6, -0.93), (4.32, 5.08, -4.93, -3.13), (2.92, 5.6, 2.15, 5.75), (1.42, 1.95, 6.78, 7.5), (3.4, 3.98, 6.78, 7.5)]
    for r in union(clear):
        body.flat(rect(*r), z, 'Clearance')
    ring = lambda x, y, r, start, sweep, n=14: [(x + r * math.cos(math.radians(start + sweep * i / n)), y + r * math.sin(math.radians(start + sweep * i / n))) for i in range(n + 1)]
    for points, width in (
        ([(-4.45, 5.75), *ring(-4.6, 6.72, 0.3, -60, 300), (-4.75, 5.75)], 0.08), ([(-4.45, 5.92), (-4.11, 5.92), (-3.9, 5.7)], 0.08),   # to a test point
        (ring(1.85, 5.46, 0.27, 0, 360), 0.07),                                                                                            # around a via
        ([(3.36, 8.2), (3.36, 7.5)], 0.13), ([(3.77, 8.2), (3.77, 7.5)], 0.17),                                                            # the antenna's line
        ([(-5.5, -3.95), (-3.2, -3.95)], 0.08), ([(2.45, 2.7), (2.63, 2.45), (2.63, -0.4), (2.45, -0.62)], 0.07), ([(2.43, 1.6), (2.52, 1.45), (2.52, -0.25)], 0.05),
        *(([(-3.6, y), (-3.36, y - 0.1)], 0.07) for y in LEFT), *(([(x, 5.28), (x, 5.52)], 0.07) for x in (-3.0, -2.6, -2.2, -1.9, -0.86, -0.55, -0.3, 0.2, 0.5, 0.75, 1.0)),
        *(([(x, -0.7), (x, -0.44)], 0.09) for x in (-2.7, -2.2, -1.85, -1.2, 0.3, 0.9, 1.6)),
    ):
        body.line(points, width, z, 'Clearance')
    body.flat(disc(-5.15, 7.83, 0.42), z + 0.004, 'Clearance')
    return body


def pads():
    body, w, h = Body(), W / 2, H / 2 - CUT
    z = T + 0.03
    ends = [((x, -h), (1, 0)) for x in SHORT] + [((w, y), (0, 1)) for y in LONG] + [((x, h), (-1, 0)) for x in SHORT] + [((-w, y), (0, -1)) for y in LONG]
    for c, along in ends:
        c, along = Vector(c), Vector(along)
        inward = Vector((-along.y, along.x))
        at = lambda s, d: tuple(c + along * s + inward * d)
        hole = [at(-HOLE * math.cos(math.pi * i / 8), HOLE * math.sin(math.pi * i / 8)) for i in range(9)]
        land = [at(-LAND / 2, 0), *hole, at(LAND / 2, 0), at(LAND / 2, DEEP), at(-LAND / 2, DEEP)]
        body.flat(land, z, 'Gold')
        rim = land[-3:] + land[:1]
        for (x0, y0), (x1, y1) in zip(rim, rim[1:]):
            body.face([(x0, y0, T), (x1, y1, T), (x1, y1, z), (x0, y0, z)], 'Gold')
    body.flat(disc(-5.15, 7.83, 0.3), z, 'Gold')     # the pin-1 mark
    return body


def silkscreen():
    across = lambda y, x0, x1, t=0.2: (x0 - t / 2, x1 + t / 2, y - t / 2, y + t / 2)
    down = lambda x, y0, y1, t=0.2: (x - t / 2, x + t / 2, y0 - t / 2, y1 + t / 2)
    between = lambda ys: [(a + b) / 2 for a, b in zip(ys, ys[1:])]
    strokes = [across(7.67, -3.37, 1.25), across(5.63, -3.37, 1.25), down(-3.37, 5.63, 7.67), down(1.25, 5.63, 7.67)]
    strokes += [down(x, 5.63, 7.67, 0.16) for x in between(TOP)]
    strokes += [across(5.52, -5.66, -3.72), down(-5.66, -2.84, 5.52), down(-3.72, -0.83, 5.52), across(-2.84, -5.66, -4.55), down(-4.55, -2.84, -0.83, 0.26)]
    strokes += [across(y, -5.66, -3.72, 0.12) for y in between(LEFT)]
    strokes += [across(-0.83, -5.66, 2.82), across(-2.68, -4.55, 4.88, 0.14), down(-0.86, -2.68, -0.83, 0.3), down(2.82, -2.68, 5.85)]
    strokes += [across(5.85, 2.82, 5.7), down(5.7, 2.05, 5.85), across(2.05, 2.82, 5.7), down(4.88, -2.68, 2.05)]
    strokes += [across(y, 2.82, 4.88, 0.12) for y in between(RIGHT)]
    strokes += [across(-3.03, 4.22, 5.18), across(-5.03, 4.22, 5.18), down(4.22, -5.03, -3.03), down(5.18, -5.03, -3.03)]
    strokes += [across(5.24, -3.28, 2.36, 0.09), across(-0.39, -3.28, 2.36, 0.09), down(-3.28, -0.39, 5.24, 0.09), down(2.36, -0.39, 5.24, 0.09)]
    strokes += [across(y, x - 0.1, x + 0.1, 0.15) for x in (1.87, 3.4) for y in (6.69, 7.66)]
    body = Body()
    for r in union(strokes):
        body.flat(rect(*r), T + 0.036, 'Silkscreen')
    return body


# ---- what stands on it

TOP, LEFT, RIGHT = [-2.83, -1.92, -1.0, -0.1, 0.82], [5.05, 4.14, 3.21, 2.31, 1.41, 0.5, -0.4], [1.53, 0.6, -0.35, -1.28, -2.2]
LEADS = [-3.5, -4.77, -6.04, -7.31]


def processor():
    """The Qualcomm QCC5125: a 5.5 mm ball grid array, lettered upside down from here."""
    body, x, y, r = Body(), -0.46, 2.425, 2.75
    body.solid([(rect(x - r + 0.25, x + r - 0.25, y - r + 0.25, y + r - 0.25), T), (rect(x - r + 0.25, x + r - 0.25, y - r + 0.25, y + r - 0.25), T + 0.2)], 'Dimple')
    under, over = rect(x - r, x + r, y - r, y + r), rect(x - r + 0.03, x + r - 0.03, y - r + 0.03, y + r - 0.03)
    body.solid([(under, T + 0.2), (under, T + 0.97), (over, T + 1.0)], 'Package')
    z = T + 1.012
    for words, base, length, height in (('QUALCOMM', 0.86, 3.65, 0.5), ('QCC5125', 1.57, 3.35, 0.54), ('000', 2.31, 1.32, 0.54)):
        body.text(words, 1.95, base, z, length, height, 180, 'Mark')
    body.text('FE903B6L', 0.92, 4.42, z, 3.6, 0.54, 180, 'Mark')
    body.flat(disc(1.77, 4.23, 0.16, 14), z, 'Mark')
    return body


def flash():
    """The MXIC MX25U6435F in its 200 mil SOIC-8, the tallest part: it takes the module to 2.8 mm."""
    body, x, y = Body(), -0.58, -5.41
    box = lambda grow: rect(x - 2.615 - grow, x + 2.615 + grow, y - 2.64 - grow, y + 2.64 + grow)
    body.solid([(box(-0.07), T + 0.1), (box(0), T + 1.0), (box(-0.09), T + 1.94), (box(-0.15), T + 2.0)], 'Package')
    for lead in LEADS:
        for out in (-1, 1):
            edge = x + out * 2.6
            # the lead's profile, from the body out and down to its foot: 7.9 mm from tip to tip
            profile = [(edge + out * dx, T + z) for dx, z in ((-0.1, 1.1), (0.42, 1.1), (0.52, 1.02), (0.74, 0.3), (0.8, 0.25), (1.34, 0.23), (1.34, 0.05), (0.72, 0.06), (0.6, 0.14), (0.4, 0.86), (0.34, 0.9), (-0.1, 0.9))]
            y0, y1 = lead - 0.21, lead + 0.21
            near, far = [(px, y0, pz) for px, pz in profile], [(px, y1, pz) for px, pz in profile]
            if out > 0:
                near, far = far, near
            body.wall(near, far, 'Tin')
            for points, y2, flip in ((profile, y0, out > 0), (profile, y1, out < 0)):
                for tri in tessellate_polygon([[Vector((px, pz, 0)) for px, pz in points]]):
                    a, b, c = (Vector((points[i][0], y2, points[i][1])) for i in tri)
                    facing = (b - a).cross(c - a).y
                    body.face([a, b, c] if (facing > 0) == (y2 == y1) else [a, c, b], 'Tin')
            tip = edge + out * 1.3
            body.solder(tip, tip + out * 0.55, lead - 0.29, lead + 0.29, T, 0.2)
            body.flat(rect(*sorted((edge + out * 0.55, tip)), lead - 0.29, lead + 0.29), T + 0.04, 'Tin')
    z = T + 2.012
    for words, base, start, length in (('MXIC MX', 0.42, -3.57, 2.75), ('25U6435F', -0.22, -3.57, 3.1), ('M2I-10G', -0.88, -3.57, 2.6), ('8E423500', -1.52, -3.57, 3.05), ('L182195', -2.18, -4.85, 2.5)):
        body.text(words, base, start, z, length, 0.5, -90, 'Etch')
    body.flat(disc(-2.6, -3.62, 0.33, 24), T + 2.008, 'Dimple')
    return body


def crystal():
    """The 32 MHz crystal: a ceramic base, a gold seal ring and a brushed lid."""
    body, x, y = Body(), 4.3, 3.96
    for x0, x1 in ((3.08, 4.0), (4.6, 5.52)):
        for out in (-1, 1):
            body.flat(rect(x0, x1, *sorted((y + out * 1.4, y + out * 1.7))), T + 0.04, 'Tin')
    ring = lambda grow, z: (rounded(x, y, 2.32 + grow, 3.02 + grow, 0.3 + grow / 2), z)
    body.solid([(rounded(x, y, 2.5, 3.2, 0.12, 2), T), (rounded(x, y, 2.5, 3.2, 0.12, 2), T + 0.3)], 'Dimple')
    body.solid([ring(0, T + 0.3), ring(0, T + 0.5), ring(-0.08, T + 0.54)], 'Rim')
    lid = lambda grow, z: (rounded(x, y, 2.04 + grow, 2.74 + grow, 0.24 + grow / 2), z)
    body.solid([lid(0, T + 0.54), lid(0, T + 0.6), lid(-0.1, T + 0.65)], 'Lid')
    body.text('CEC 8L', 4.28, 3.12, T + 0.662, 1.75, 0.44, 90, 'Engraving')
    body.text('32.00L', 4.9, 3.12, T + 0.662, 1.78, 0.44, 90, 'Engraving')
    return body


def antenna_filter():
    """The ceramic part on the antenna line, 1.6 x 0.8 mm with a terminal on each side: the antenna itself is off the module."""
    body, x, y = Body(), 2.7, 7.175
    body.block(x - 0.8, x + 0.8, y - 0.4, y + 0.4, T + 0.02, T + 0.6, 'Ivory', 0.04)
    body.flat(rect(x - 0.36, x + 0.34, y - 0.35, y + 0.35), T + 0.608, 'Tint')
    body.flat(disc(x - 0.43, y, 0.055, 10), T + 0.612, 'Engraving')
    body.flat(rounded(x - 0.1, y, 0.19, 0.24, 0.05, 2), T + 0.616, 'Engraving')
    for out in (-1, 1):
        body.block(*sorted((x + out * 0.72, x + out * 0.82)), y - 0.17, y + 0.17, T, T + 0.5, 'Tin', 0.02)
        body.solder(x + out * 0.82, x + out * 1.2, y - 0.2, y + 0.2, T, 0.3)
        body.block(x - 0.36, x + 0.36, *sorted((y + out * 0.34, y + out * 0.42)), T, T + 0.45, 'Tin', 0.02)
        body.flat(rect(x - 0.38, x + 0.38, *sorted((y + out * 0.42, y + out * 0.62))), T + 0.04, 'Tin')
    return body


def chip(finish, length=1.0, width=0.5, height=0.5, cap=0.25, land=0.23):
    """A two-terminal part lying along X on its solder, about its own middle."""
    body, l, w = Body(), length / 2, width / 2
    body.block(-l + 0.05, l - 0.05, -w + 0.015, w - 0.015, 0.02, height - 0.02, finish, 0.03)
    for out in (-1, 1):
        body.block(*sorted((out * l, out * (l - cap))), -w, w, 0, height, 'Tin', min(0.06, cap / 4))
        body.solder(out * l, out * (l + land), -w, w, 0, height * 0.5)
    return body


# ---- put together: a node for each part, under one for the module

def build():
    root = bpy.data.objects.new('SJR_BTM525', None)
    root.matrix_world = Matrix.Scale(0.001, 4) @ MOUNT @ Matrix.Scale(1000, 4)
    bpy.context.collection.objects.link(root)

    def node(name, mesh, x=0.0, y=0.0, z=0.0, turn=0):
        made = bpy.data.objects.new(f'SJR_BTM525_{name}', mesh)
        made.parent = root
        made.location = (x * 0.001, y * 0.001, z * 0.001)
        made.rotation_euler.z = math.radians(turn)
        bpy.context.collection.objects.link(made)

    for name, made in (('PCB', board), ('Pads', pads), ('Silkscreen', silkscreen), ('QCC5125', processor), ('Flash', flash), ('Crystal', crystal), ('Antenna_Filter', antenna_filter)):
        node(name, made().mesh(f'SJR_BTM525_{name}'))
    inductor = chip('Ferrite', 2.0, 1.25, 1.0, 0.53, 0.5).mesh('SJR_BTM525_Inductor')
    node('L1', inductor, -2.68, -1.755, T)
    node('L2', inductor, 1.04, -1.755, T)
    small = {finish: chip(finish, height=0.35 if finish == 'Black' else 0.5).mesh(f'SJR_BTM525_0402_{finish}') for finish in ('Olive', 'Brown', 'Gray', 'Black')}
    placed = [(x, 6.69, 90, f) for x, f in zip(TOP, ('Olive', 'Gray', 'Brown', 'Gray', 'Black'))]
    placed += [(-4.66, y, 0, f) for y, f in zip(LEFT, ('Brown', 'Brown', 'Brown', 'Olive', 'Olive', 'Olive', 'Olive'))]
    placed += [(3.95, y, 0, f) for y, f in zip(RIGHT, ('Brown', 'Olive', 'Brown', 'Brown', 'Olive'))]
    placed += [(-5.07, -1.83, 90, 'Olive'), (4.7, -4.03, 90, 'Brown')]
    count = 0
    for x, y, turn, finish in placed:
        count += finish != 'Black'
        node('R1' if finish == 'Black' else f'C{count}', small[finish], x, y, T, turn)


if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    build()
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=sys.argv[sys.argv.index('--') + 1], export_format='GLB', export_yup=False, export_texcoords=False, export_animations=False)
    print('parts', len([o for o in bpy.data.objects if o.type == 'MESH']), 'triangles', sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'))
