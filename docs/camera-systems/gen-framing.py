#!/usr/bin/env python3
"""Generates framing.html — the four-framing-option diagram.

Top-down plan of player + combatant with the four framing cameras, then the
2-shot each camera composes. Camera screen positions are projected from the
real plan geometry so the left/right and near/far relationships are correct.
"""
import math

# ---- palette (matches the camera docs) ---------------------------------
INK      = '#101819'
INK2     = '#3D4B4C'
INK3     = '#69797A'
RULE     = '#C3CDCA'
SURF     = '#F7F9F8'
SURF2    = '#E4EAE7'
AMBER    = '#9A6206'
AMBER_L  = '#B8790E'
AMBER_S  = '#F2E6C9'
TEAL     = '#215C66'
TEAL_L   = '#2E7883'
TEAL_S   = '#D8E6E7'

# ---- world layout ------------------------------------------------------
# Player at origin facing +Y; combatant 2 units ahead facing back at them.
PLAYER    = (0.0, 0.0)
COMBATANT = (0.0, 2.0)
PIVOT     = (0.0, 1.0)

CAMS = [
    ('BACK LEFT',   'BL', (-2.2, -1.3)),
    ('BACK RIGHT',  'BR', ( 2.2, -1.3)),
    ('FRONT LEFT',  'FL', (-2.2,  3.3)),
    ('FRONT RIGHT', 'FR', ( 2.2,  3.3)),
]

def project(cam, pt):
    """Screen offset and depth of pt as framed by cam looking at PIVOT."""
    lx, ly = PIVOT[0] - cam[0], PIVOT[1] - cam[1]
    n = math.hypot(lx, ly); lx, ly = lx / n, ly / n
    rx, ry = ly, -lx                       # camera right vector
    vx, vy = pt[0] - cam[0], pt[1] - cam[1]
    return vx * rx + vy * ry, vx * lx + vy * ly

# ---- plan projection ---------------------------------------------------
S  = 55                                    # px per world unit
OX, OY = 270, 280                          # world origin in plan space
def P(p): return (OX + S * p[0], OY - S * p[1])

# ---- figure silhouettes ------------------------------------------------
def fig_standing(color):
    return (
        f'<circle cx="50" cy="30" r="16" fill="{color}"/>'
        f'<g stroke="{color}" fill="none" stroke-linecap="round">'
        f'<path d="M50,48 L50,112" stroke-width="27"/>'
        f'<path d="M50,60 L28,104" stroke-width="13"/>'
        f'<path d="M50,60 L72,100" stroke-width="13"/>'
        f'<path d="M50,112 L39,197" stroke-width="16"/>'
        f'<path d="M50,112 L61,197" stroke-width="16"/>'
        f'</g>'
    )

def fig_lunging(color):
    return (
        f'<circle cx="62" cy="36" r="16" fill="{color}"/>'
        f'<g stroke="{color}" fill="none" stroke-linecap="round">'
        f'<path d="M60,52 L44,114" stroke-width="27"/>'
        f'<path d="M58,64 L92,50" stroke-width="13"/>'
        f'<path d="M56,66 L34,102" stroke-width="12"/>'
        f'<path d="M44,114 L64,197" stroke-width="16"/>'
        f'<path d="M44,114 L12,188" stroke-width="15"/>'
        f'</g>'
    )

def place(body, px, py, s, mirror=False):
    sx = -s if mirror else s
    return (f'<g transform="translate({px:.1f},{py:.1f}) scale({sx:.4f},{s:.4f}) '
            f'translate(-50,-200)">{body}</g>')

# ---- top-down plan -----------------------------------------------------
def cam_glyph(cx, cy, ang):
    """Small camera body pointing along ang (degrees)."""
    return (f'<g transform="translate({cx:.1f},{cy:.1f}) rotate({ang:.1f})">'
            f'<rect x="-11" y="-8" width="19" height="16" rx="2" '
            f'fill="{SURF}" stroke="{INK2}" stroke-width="1.6"/>'
            f'<path d="M8,-5 L15,-8 L15,8 L8,5 Z" fill="{INK2}"/>'
            f'</g>')

def plan():
    o = []
    o.append(f'<rect x="40" y="72" width="460" height="340" rx="2" '
             f'fill="{SURF}" stroke="{RULE}" stroke-width="1.5"/>')
    # floor grid
    for i in range(1, 10):
        x = 40 + i * 46
        o.append(f'<line x1="{x}" y1="72" x2="{x}" y2="412" stroke="{RULE}" '
                 f'stroke-width="0.7" opacity="0.55"/>')
    for i in range(1, 8):
        y = 72 + i * 42.5
        o.append(f'<line x1="40" y1="{y}" x2="500" y2="{y}" stroke="{RULE}" '
                 f'stroke-width="0.7" opacity="0.55"/>')

    px, py = P(PLAYER); cx, cy = P(COMBATANT); mx, my = P(PIVOT)

    # view cones
    for name, code, c in CAMS:
        sx, sy = P(c)
        dx, dy = mx - sx, my - sy
        d = math.hypot(dx, dy); ux, uy = dx / d, dy / d
        half = math.radians(21)
        reach = d * 1.34
        for sgn in (1, -1):
            a = math.atan2(uy, ux) + sgn * half
            ex, ey = sx + reach * math.cos(a), sy + reach * math.sin(a)
            o.append(f'<line x1="{sx:.1f}" y1="{sy:.1f}" x2="{ex:.1f}" y2="{ey:.1f}" '
                     f'stroke="{AMBER_L}" stroke-width="1.2" stroke-dasharray="5 4" opacity="0.85"/>')
        a1 = math.atan2(uy, ux) + half
        a2 = math.atan2(uy, ux) - half
        p1 = (sx + reach * math.cos(a1), sy + reach * math.sin(a1))
        p2 = (sx + reach * math.cos(a2), sy + reach * math.sin(a2))
        o.append(f'<path d="M{sx:.1f},{sy:.1f} L{p1[0]:.1f},{p1[1]:.1f} '
                 f'L{p2[0]:.1f},{p2[1]:.1f} Z" fill="{AMBER_S}" opacity="0.45"/>')

    # pivot
    o.append(f'<circle cx="{mx}" cy="{my}" r="4" fill="none" stroke="{INK3}" stroke-width="1.4"/>')
    o.append(f'<line x1="{mx-9}" y1="{my}" x2="{mx+9}" y2="{my}" stroke="{INK3}" stroke-width="1"/>')
    o.append(f'<line x1="{mx}" y1="{my-9}" x2="{mx}" y2="{my+9}" stroke="{INK3}" stroke-width="1"/>')
    o.append(f'<text x="{mx+16}" y="{my+4}" class="m-halo">SYNCACTION PIVOT</text>')

    # actors
    o.append(f'<circle cx="{px}" cy="{py}" r="14" fill="{AMBER_S}" stroke="{AMBER_L}" stroke-width="2"/>')
    o.append(f'<path d="M{px},{py-6} L{px-5},{py+5} L{px},{py+2} L{px+5},{py+5} Z" fill="{AMBER}"/>')
    o.append(f'<text x="{px}" y="{py+32}" text-anchor="middle" class="lbl-a">PLAYER</text>')

    o.append(f'<circle cx="{cx}" cy="{cy}" r="14" fill="{TEAL_S}" stroke="{TEAL_L}" stroke-width="2"/>')
    o.append(f'<path d="M{cx},{cy+6} L{cx-5},{cy-5} L{cx},{cy-2} L{cx+5},{cy-5} Z" fill="{TEAL}"/>')
    o.append(f'<text x="{cx}" y="{cy-27}" text-anchor="middle" class="lbl-s">COMBATANT</text>')

    # cameras
    for name, code, c in CAMS:
        sx, sy = P(c)
        ang = math.degrees(math.atan2(my - sy, mx - sx))
        o.append(cam_glyph(sx, sy, ang))
        ly = sy + (26 if c[1] < 1 else -20)
        o.append(f'<text x="{sx}" y="{ly}" text-anchor="middle" class="m-a">{name}</text>')

    o.append(f'<text x="52" y="404" class="m">FRONT / BACK ARE RELATIVE TO PLAYER FACING</text>')
    return '\n'.join(o)

# ---- camera view panels ------------------------------------------------
PW, PH = 288, 162

def panel(ox, oy, name, cam):
    """One 16:9 viewport composed from the real projection."""
    sp, dp = project(cam, PLAYER)
    sc, dc = project(cam, COMBATANT)
    near_is_player = dp < dc

    o = [f'<g transform="translate({ox},{oy})">']
    o.append(f'<clipPath id="clip{name.replace(" ","")}">'
             f'<rect x="0" y="0" width="{PW}" height="{PH}"/></clipPath>')
    o.append(f'<g clip-path="url(#clip{name.replace(" ","")})">')
    # wall + floor, echoing the whitebox capture
    o.append(f'<rect x="0" y="0" width="{PW}" height="{PH}" fill="{SURF}"/>')
    o.append(f'<rect x="0" y="{PH*0.60:.0f}" width="{PW}" height="{PH*0.40:.0f}" fill="{SURF2}"/>')
    o.append(f'<line x1="0" y1="{PH*0.60:.0f}" x2="{PW}" y2="{PH*0.60:.0f}" '
             f'stroke="{RULE}" stroke-width="1.2"/>')
    for i in range(1, 7):                      # floor checker hint
        x = i * PW / 7
        o.append(f'<line x1="{x:.0f}" y1="{PH*0.60:.0f}" x2="{x - 14:.0f}" y2="{PH}" '
                 f'stroke="{RULE}" stroke-width="0.7" opacity="0.7"/>')

    # screen-space sides come straight from the projection
    p_left = sp < sc
    near_right = (sp > sc) if near_is_player else (sc > sp)
    near_x = PW / 2 + (28 if near_right else -28)
    far_x  = PW / 2 + (-26 if near_right else 26)

    s_near, s_far = 0.54, 0.41
    y_near, y_far = PH * 0.93, PH * 0.845

    player_body    = fig_lunging(AMBER_L)
    combatant_body = fig_standing(TEAL_L)

    if near_is_player:
        near_body, far_body = player_body, combatant_body
        near_left = not (sp > sc)
    else:
        near_body, far_body = combatant_body, player_body
        near_left = not (sc > sp)

    # contact shadows
    o.append(f'<ellipse cx="{far_x}" cy="{y_far+2}" rx="{26*s_far/0.4:.0f}" ry="4" '
             f'fill="{INK3}" opacity="0.16"/>')
    o.append(f'<ellipse cx="{near_x}" cy="{y_near+2}" rx="{30*s_near/0.5:.0f}" ry="5" '
             f'fill="{INK3}" opacity="0.20"/>')

    # far first, then near — figures face each other
    o.append(f'<g opacity="0.88">'
             + place(far_body, far_x, y_far, s_far, mirror=(far_x > near_x)) + '</g>')
    o.append(place(near_body, near_x, y_near, s_near, mirror=(near_x > far_x)))
    o.append('</g>')
    o.append(f'<rect x="0" y="0" width="{PW}" height="{PH}" fill="none" '
             f'stroke="{INK2}" stroke-width="1.5"/>')
    # camera badge
    o.append(f'<rect x="0" y="0" width="104" height="19" fill="{INK}"/>')
    o.append(f'<text x="9" y="13" class="badge">{name}</text>')
    o.append('</g>')
    return '\n'.join(o)

# ---- assemble ----------------------------------------------------------
W, H = 1180, 534
parts = [f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="Top-down plan of a '
         f'player and combatant syncaction with four framing cameras placed back '
         f'left, back right, front left and front right, and the two-shot each '
         f'camera composes.">']

parts.append(f'<text x="40" y="34" class="h1">FOUR FRAMING OPTIONS AROUND ONE SYNCACTION</text>')
parts.append(f'<text x="40" y="56" class="sub">The picker selects by proximity and angle delta to the current player camera</text>')

parts.append(f'<text x="40" y="82" class="cap">TOP-DOWN — CAMERA PLACEMENT RELATIVE TO THE PAIR</text>')
parts.append(f'<g transform="translate(0,24)">{plan()}</g>')

# panel grid, right of the plan
gx, gy, gap = 546, 96, 22
for i, (name, code, c) in enumerate(CAMS):
    ox = gx + (i % 2) * (PW + gap)
    oy = gy + (i // 2) * (PH + 40)
    parts.append(panel(ox, oy, name, c))
parts.append(f'<text x="{gx}" y="82" class="cap">WHAT EACH CAMERA FRAMES — 2-SHOT, HEAD TO TOE</text>')

# legend
ly = 504
parts.append(f'<line x1="40" y1="{ly-16}" x2="{W-40}" y2="{ly-16}" stroke="{RULE}" stroke-width="1"/>')
parts.append(f'<circle cx="48" cy="{ly+4}" r="7" fill="{AMBER_S}" stroke="{AMBER_L}" stroke-width="2"/>')
parts.append(f'<text x="62" y="{ly+8}" class="m">PLAYER</text>')
parts.append(f'<circle cx="146" cy="{ly+4}" r="7" fill="{TEAL_S}" stroke="{TEAL_L}" stroke-width="2"/>')
parts.append(f'<text x="160" y="{ly+8}" class="m">COMBATANT</text>')
parts.append(cam_glyph(282, ly + 4, 0))
parts.append(f'<text x="302" y="{ly+8}" class="m">FRAMING CAMERA</text>')
parts.append(f'<rect x="430" y="{ly-3}" width="22" height="14" fill="{AMBER_S}" '
             f'stroke="{AMBER_L}" stroke-width="1.2" stroke-dasharray="4 3"/>')
parts.append(f'<text x="460" y="{ly+8}" class="m">FIELD OF VIEW</text>')
parts.append('</svg>')

svg = '\n'.join(parts)

HTML = f'''<title>Four Framing Options</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@600;700&family=Spline+Sans:wght@400;500;600&family=Spline+Sans+Mono:wght@400;500&display=swap">
<style>
  body {{ margin:0; background:#fff; }}
  #frame {{ width:1180px; padding:26px 22px; background:#fff; }}
  svg {{ display:block; width:100%; height:auto; }}
  .h1  {{ font-family:"Saira Condensed",sans-serif; font-size:27px; font-weight:700;
         fill:{INK}; letter-spacing:.01em; }}
  .sub {{ font-family:"Spline Sans",sans-serif; font-size:13.5px; fill:{INK2}; }}
  .cap {{ font-family:"Spline Sans Mono",monospace; font-size:11px; fill:{INK3};
         letter-spacing:.07em; }}
  .m   {{ font-family:"Spline Sans Mono",monospace; font-size:10.5px; fill:{INK3};
         letter-spacing:.06em; }}
  .m-a {{ font-family:"Spline Sans Mono",monospace; font-size:11px; fill:{AMBER};
         letter-spacing:.07em; font-weight:500; }}
  .lbl-a {{ font-family:"Spline Sans",sans-serif; font-size:12.5px; font-weight:600; fill:{AMBER};
           stroke:{SURF}; stroke-width:3.5px; paint-order:stroke fill; }}
  .lbl-s {{ font-family:"Spline Sans",sans-serif; font-size:12.5px; font-weight:600; fill:{TEAL};
           stroke:{SURF}; stroke-width:3.5px; paint-order:stroke fill; }}
  .m-halo {{ font-family:"Spline Sans Mono",monospace; font-size:10.5px; fill:{INK3};
            letter-spacing:.06em; stroke:{SURF}; stroke-width:3.5px; paint-order:stroke fill; }}
  .badge {{ font-family:"Spline Sans Mono",monospace; font-size:10.5px; fill:#fff;
           letter-spacing:.1em; }}
</style>
<div id="frame">{svg}</div>
'''

open('framing.html', 'w', encoding='utf-8').write(HTML)
print('wrote framing.html')

# sanity: report the projected screen offsets so the layout can be checked
for name, code, c in CAMS:
    sp, dp = project(c, PLAYER)
    sc, dc = project(c, COMBATANT)
    who = 'player' if dp < dc else 'combatant'
    side = 'right' if (sp > sc if dp < dc else sc > sp) else 'left'
    print(f'  {name:<12} near={who:<10} on the {side:<5} '
          f'(player x={sp:+.2f} d={dp:.2f} | combatant x={sc:+.2f} d={dc:.2f})')
