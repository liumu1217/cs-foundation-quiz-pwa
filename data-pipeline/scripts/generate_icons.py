import os
import struct
import zlib

OUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "public", "icons"))
os.makedirs(OUT_DIR, exist_ok=True)


def write_png(path: str, width: int, height: int, rgba_func):
    raw_rows = []
    for y in range(height):
        row = bytearray([0])
        for x in range(width):
            r, g, b, a = rgba_func(x, y, width, height)
            row.extend((r, g, b, a))
        raw_rows.append(bytes(row))
    raw_data = b"".join(raw_rows)

    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    idat = zlib.compress(raw_data, 9)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(png)


def icon_pixel(x: int, y: int, w: int, h: int):
    # Normalized coordinates [0, 1]
    nx = x / w
    ny = y / h
    # Rounded square mask (radius ~ 0.22)
    rx = max(0.0, abs(nx - 0.5) - 0.28)
    ry = max(0.0, abs(ny - 0.5) - 0.28)
    dist = (rx * rx + ry * ry) ** 0.5
    if dist > 0.22:
        return (0, 0, 0, 0)

    # Academic slate-indigo gradient background
    r = int(30 + nx * 18 + ny * 10)
    g = int(41 + nx * 24 + ny * 18)
    b = int(78 + nx * 42 + ny * 38)

    # Minimalist geometric terminal/book emblem in center
    # Outer card frame
    in_card = (0.24 <= nx <= 0.76) and (0.26 <= ny <= 0.74)
    in_border = in_card and (nx < 0.285 or nx > 0.715 or ny < 0.305 or ny > 0.695)
    if in_border:
        return (248, 250, 252, 255)

    # Top bar inside card (accent cyan-blue)
    if (0.33 <= nx <= 0.67) and (0.37 <= ny <= 0.43):
        return (96, 165, 250, 255)

    # Middle checkmark / code line
    if (0.33 <= nx <= 0.58) and (0.50 <= ny <= 0.55):
        return (241, 245, 249, 255)

    # Bottom line
    if (0.33 <= nx <= 0.67) and (0.61 <= ny <= 0.655):
        return (148, 163, 184, 255)

    return (r, g, b, 255)


for name, size in [("icon-192.png", 192), ("icon-512.png", 512), ("apple-touch-icon.png", 180)]:
    write_png(os.path.join(OUT_DIR, name), size, size, icon_pixel)

svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#1E294E"/>
      <stop offset="100%" stop-color="#364C88"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="14" fill="url(#bg)"/>
  <rect x="15" y="16" width="34" height="32" rx="4" stroke="#F8FAFC" stroke-width="3"/>
  <rect x="21" y="23" width="22" height="4" rx="2" fill="#60A5FA"/>
  <rect x="21" y="31" width="16" height="3.5" rx="1.75" fill="#F1F5F9"/>
  <rect x="21" y="38.5" width="22" height="3.5" rx="1.75" fill="#94A3B8"/>
</svg>
'''
with open(os.path.join(OUT_DIR, "favicon.svg"), "w", encoding="utf-8") as f:
    f.write(svg)

print("Icons generated successfully.")
