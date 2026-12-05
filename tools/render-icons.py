"""Génère les icônes PNG du branding Passeport Altitude (stdlib uniquement).
Exécuté par GitHub Actions (.github/workflows/icons.yml)."""
import zlib, struct, math, os

def png_write(path, w, h, pix):
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    raw = b''.join(b'\x00' + bytes(v for px in row for v in px) for row in pix)
    def chunk(t, d):
        c = t + d
        return struct.pack('>I', len(d)) + c + struct.pack('>I', zlib.crc32(c) & 0xffffffff)
    hdr = struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)
    with open(path, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', hdr) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b''))

def lerp(a, b, t): return a + (b - a) * t
def mix(c1, c2, t): return (lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t))
def clamp01(v): return max(0.0, min(1.0, v))
def hexc(h): return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16))

def point_in_poly(x, y, poly):
    inside = False
    n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]; x2, y2 = poly[(i + 1) % n]
        if (y1 > y) != (y2 > y):
            xin = x1 + (y - y1) * (x2 - x1) / (y2 - y1)
            if x < xin: inside = not inside
    return inside

def render(size, theme='nuit', ss=2):
    S = size * ss
    pix = [[None] * S for _ in range(S)]
    if theme == 'nuit':
        bgTop, bgMid, bgBot = hexc('#16204a'), hexc('#0c1830'), hexc('#060a13')
        faceL_top, faceL_bot = hexc('#38bdf8'), hexc('#0c4a6e')
        faceR_top, faceR_bot = hexc('#0b1c30'), hexc('#0a1424')
        cap_top, cap_bot = (255, 255, 255), hexc('#e0f2fe')
        glow_col, glow_a = (56, 189, 248), 0.30
        aurora_col, aurora_a = (16, 185, 129), 0.16
        ring_col, ring_a = (224, 242, 254), 0.55
        base_a = 0.60
    else:
        bgTop, bgMid, bgBot = hexc('#e0f2fe'), hexc('#f4f7fb'), (255, 255, 255)
        faceL_top, faceL_bot = hexc('#0ea5e9'), hexc('#0284c7')
        faceR_top, faceR_bot = hexc('#0284c7'), hexc('#0369a1')
        cap_top, cap_bot = (255, 255, 255), hexc('#f0f9ff')
        glow_col, glow_a = (2, 132, 199), 0.10
        aurora_col, aurora_a = (5, 150, 105), 0.08
        ring_col, ring_a = (2, 132, 199), 0.45
        base_a = 0.55

    u = S / 128.0
    def P(x, y): return (x * u, y * u)

    peak = (64, 34); bL = (24, 94); bR = (104, 94)
    faceL_poly = [P(*peak), P(*bL), P(64, 94)]
    faceR_poly = [P(*peak), P(*bR), P(64, 94)]
    snow = [(64, 34), (73.2, 51.6), (69.2, 47.2), (65.6, 52), (61.6, 47.4), (57.8, 52.4), (54.8, 51), (54.8, 42)]
    snow_poly = [P(*p) for p in snow]
    ring_c, ring_r = (64 * u, 68 * u), 42 * u
    ring_w = 3.2 * u
    glow_c, glow_r = (64 * u, 36 * u), 83 * u
    aur_c, aur_r = (64 * u, 134 * u), 96 * u
    stars = [(26, 24, 2.2, 0.9), (104, 32, 1.8, 0.75), (18, 52, 1.6, 0.6), (112, 68, 1.4, 0.5)]

    for j in range(S):
        y = j + 0.5
        for i in range(S):
            x = i + 0.5
            t = y / S
            c = mix(bgTop, bgMid, clamp01(t * 2)) if t < 0.5 else mix(bgMid, bgBot, clamp01((t - 0.5) * 2))
            d = math.hypot(x - glow_c[0], y - glow_c[1])
            if d < glow_r:
                f = glow_a * (1 - d / glow_r) ** 2
                c = tuple(min(255, c[k] + (glow_col[k] - c[k]) * f) for k in range(3))
            d2 = math.hypot(x - aur_c[0], y - aur_c[1])
            if d2 < aur_r:
                f = aurora_a * (1 - d2 / aur_r) ** 2
                c = tuple(min(255, c[k] + (aurora_col[k] - c[k]) * f) for k in range(3))
            if point_in_poly(x, y, faceL_poly):
                tt = clamp01((y - peak[1] * u) / ((94 - 34) * u))
                c = mix(faceL_top, faceL_bot, tt)
            elif point_in_poly(x, y, faceR_poly):
                tt = clamp01((y - peak[1] * u) / ((94 - 34) * u))
                c = mix(faceR_top, faceR_bot, tt)
            if point_in_poly(x, y, snow_poly):
                c = mix(cap_top, cap_bot, clamp01((y - 34 * u) / ((52.6 - 34) * u)))
            if abs(y - 94 * u) < 1.1 * u and 24 * u <= x <= 104 * u:
                f = base_a
                bc = (56, 189, 248) if theme == 'nuit' else (2, 132, 199)
                c = tuple(c[k] + (bc[k] - c[k]) * f for k in range(3))
            dx, dy = x - ring_c[0], y - ring_c[1]
            dr = math.hypot(dx, dy)
            if abs(dr - ring_r) < ring_w / 2:
                ang = math.atan2(dy, dx) % (2 * math.pi)
                for k in range(16):
                    a0 = k * (2 * math.pi / 16); a1 = (k + 0.58) * (2 * math.pi / 16)
                    if a0 <= ang <= a1:
                        c = tuple(c[k2] + (ring_col[k2] - c[k2]) * ring_a for k2 in range(3))
                        break
            for sx, sy, sr, sa in stars:
                if math.hypot(x - sx * u, y - sy * u) < sr * u:
                    if theme == 'soleil':
                        c = mix(c, (2, 132, 199), sa * 0.5)
                    else:
                        c = tuple(c[k] + (248 - c[k]) * sa for k in range(3))
            pix[j][i] = (int(c[0]), int(c[1]), int(c[2]))

    out = [[None] * size for _ in range(size)]
    for j in range(size):
        for i in range(size):
            r = g = b = 0
            for dj in range(ss):
                for di in range(ss):
                    p = pix[j * ss + dj][i * ss + di]; r += p[0]; g += p[1]; b += p[2]
            n = ss * ss
            out[j][i] = (r // n, g // n, b // n)
    return out

if __name__ == '__main__':
    for size, name in [(180, 'icon-180.png'), (192, 'icon-192.png'), (512, 'icon-512.png')]:
        png_write(name, size, size, render(size, 'nuit'))
        print('ok', name)
    png_write('assets/icon-variants/sommet-duo-512.png', 512, 512, render(512, 'nuit'))
    png_write('assets/icon-variants/nuit-512.png', 512, 512, render(512, 'nuit'))
    png_write('assets/icon-variants/soleil-512.png', 512, 512, render(512, 'soleil'))
    print('done')
