import os
from collections import deque
from PIL import Image, ImageDraw, ImageFont, ImageFilter

RAW_DIR = r"c:\Users\silverfang\Desktop\wedding\public\assets\raw"
OUT_DIR = r"c:\Users\silverfang\Desktop\wedding\public\assets\cutouts"
CONTACT_PATH = r"c:\Users\silverfang\Desktop\wedding\design\contact\contact-sheet.png"

os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(os.path.dirname(CONTACT_PATH), exist_ok=True)

# Items to cut out: (filename, output_name, target_max_dim, tol_hard, tol_soft, punch_interior)
CUTOUTS = [
    ("1-left-door.jpg", "1-left-door.webp", 900, 26, 48, False),
    ("2-right-door-mirror.jpg", "2-right-door-mirror.webp", 900, 26, 48, False),
    ("5a-far-trees.jpg", "5a-far-trees.webp", 1200, 18, 42, True),
    ("5b-garden-bank.jpg", "5b-garden-bank.webp", 1200, 24, 46, True),
    ("6a-chhatri.jpg", "6a-chhatri.webp", 900, 28, 52, True),
    ("6b-balustrade.jpg", "6b-balustrade.webp", 1200, 24, 48, True),
    ("6c-palms.jpg", "6c-palms.webp", 1000, 22, 46, True),
]

def color_dist(c1, c2):
    return ((c1[0] - c2[0]) ** 2 + (c1[1] - c2[1]) ** 2 + (c1[2] - c2[2]) ** 2) ** 0.5

def estimate_bg(img):
    px = img.load()
    w, h = img.size
    samples = []
    for x in range(0, w, max(1, w // 20)):
        samples.append(px[x, 2])
        samples.append(px[x, h - 3])
    for y in range(0, h, max(1, h // 20)):
        samples.append(px[2, y])
        samples.append(px[w - 3, y])
    # Median per channel resists outliers
    rs = sorted(c[0] for c in samples)
    gs = sorted(c[1] for c in samples)
    bs = sorted(c[2] for c in samples)
    mid = len(samples) // 2
    return (rs[mid], gs[mid], bs[mid])

def flood_cutout(img, tol_hard=26, tol_soft=48, punch_interior=False):
    rgb = img.convert("RGB")
    w, h = rgb.size
    bg = estimate_bg(rgb)
    px = rgb.load()

    visited = bytearray(w * h)
    bg_mask = bytearray(w * h)
    q = deque()

    # Seed from border pixels close to bg
    for x in range(w):
        for y in (0, h - 1):
            idx = y * w + x
            if color_dist(px[x, y], bg) <= tol_soft:
                visited[idx] = 1
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            idx = y * w + x
            if not visited[idx] and color_dist(px[x, y], bg) <= tol_soft:
                visited[idx] = 1
                q.append((x, y))

    while q:
        x, y = q.popleft()
        idx = y * w + x
        d = color_dist(px[x, y], bg)
        if d <= tol_soft:
            bg_mask[idx] = 1
            for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if 0 <= nx < w and 0 <= ny < h:
                    nidx = ny * w + nx
                    if not visited[nidx]:
                        if color_dist(px[nx, ny], bg) <= tol_soft:
                            visited[nidx] = 1
                            q.append((nx, ny))

    # Optional interior pocket removal (pierced jali lattice, chhatri arches, palm gaps)
    if punch_interior:
        for y in range(h):
            for x in range(w):
                idx = y * w + x
                if not bg_mask[idx] and color_dist(px[x, y], bg) <= tol_hard:
                    bg_mask[idx] = 1

    rgba = rgb.convert("RGBA")
    apx = rgba.load()
    for y in range(h):
        for x in range(w):
            idx = y * w + x
            if bg_mask[idx]:
                d = color_dist(px[x, y], bg)
                if d <= tol_hard:
                    apx[x, y] = (px[x, y][0], px[x, y][1], px[x, y][2], 0)
                else:
                    # Smooth feathered edge alpha
                    t = (d - tol_hard) / max(1, (tol_soft - tol_hard))
                    a = int(max(0, min(255, t * 255)))
                    apx[x, y] = (px[x, y][0], px[x, y][1], px[x, y][2], a)

    # Slight 1px soft blur only on alpha channel to eliminate jaggedness
    alpha = rgba.split()[3].filter(ImageFilter.GaussianBlur(radius=0.45))
    rgba.putalpha(alpha)

    # Trim transparent bounding box with small breathing margin
    bbox = rgba.getbbox()
    if bbox:
        pad = 6
        bbox = (max(0, bbox[0] - pad), max(0, bbox[1] - pad), min(w, bbox[2] + pad), min(h, bbox[3] + pad))
        rgba = rgba.crop(bbox)
    return rgba, bg

results = []
total_bytes = 0

for src_name, dst_name, max_dim, th, ts, punch in CUTOUTS:
    src_path = os.path.join(RAW_DIR, src_name)
    if not os.path.exists(src_path):
        continue
    im = Image.open(src_path)
    cut, bg = flood_cutout(im, th, ts, punch)
    w, h = cut.size
    if max(w, h) > max_dim:
        scale = max_dim / max(w, h)
        cut = cut.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)
    dst_path = os.path.join(OUT_DIR, dst_name)
    cut.save(dst_path, "WEBP", quality=86, method=6)
    sz = os.path.getsize(dst_path)
    total_bytes += sz
    print(f"{dst_name}: {cut.size[0]}x{cut.size[1]}, bg={bg}, size={sz/1024:.1f} KB")
    results.append((dst_name, cut, sz))

# Also export distant Taj (full misty sky asset, no cut-out needed)
taj_src = os.path.join(RAW_DIR, "4-distant-taj.jpg")
if os.path.exists(taj_src):
    taj = Image.open(taj_src).convert("RGB")
    taj.thumbnail((1200, 1200), Image.Resampling.LANCZOS)
    taj_dst = os.path.join(OUT_DIR, "4-distant-taj.webp")
    taj.save(taj_dst, "WEBP", quality=84, method=6)
    sz = os.path.getsize(taj_dst)
    total_bytes += sz
    print(f"4-distant-taj.webp: {taj.size[0]}x{taj.size[1]}, size={sz/1024:.1f} KB")
    results.append(("4-distant-taj.webp", taj.convert("RGBA"), sz))

print(f"TOTAL WEBP SIZE: {total_bytes/1024:.1f} KB ({total_bytes/(1024*1024):.2f} MB)")

# Build Contact Sheet showing each asset on LIGHT (#F7F2E7) and DARK (#102E33) side-by-side
cell_w, cell_h = 340, 260
margin = 20
header_h = 64
cols = 2
rows = len(results)
sheet_w = cols * cell_w + (cols + 1) * margin
sheet_h = header_h + rows * (cell_h + margin) + margin

sheet = Image.new("RGB", (sheet_w, sheet_h), (235, 229, 217))
draw = ImageDraw.Draw(sheet)
draw.text((margin, 20), "MOONLIT INLAY — ASSET CONTACT SHEET (LEFT: MARBLE #F7F2E7 | RIGHT: MOONLIGHT #102E33)", fill=(31, 74, 72))

LIGHT = (247, 242, 231)
DARK = (16, 46, 51)

for i, (name, im_rgba, sz) in enumerate(results):
    y = header_h + i * (cell_h + margin)
    for col, bg_col in enumerate((LIGHT, DARK)):
        x = margin + col * (cell_w + margin)
        draw.rectangle([x, y, x + cell_w, y + cell_h], fill=bg_col, outline=(168, 132, 63), width=1)
        thumb = im_rgba.copy()
        thumb.thumbnail((cell_w - 28, cell_h - 46), Image.Resampling.LANCZOS)
        tx = x + (cell_w - thumb.width) // 2
        ty = y + 12 + (cell_h - 44 - thumb.height) // 2
        sheet.paste(thumb, (tx, ty), thumb)
        label_col = (31, 74, 72) if col == 0 else (247, 242, 231)
        side = "LIGHT" if col == 0 else "DARK"
        draw.text((x + 12, y + cell_h - 24), f"{name}  ({sz/1024:.0f} KB) [{side}]", fill=label_col)

sheet.save(CONTACT_PATH, "PNG")
print(f"Saved contact sheet: {CONTACT_PATH}")
