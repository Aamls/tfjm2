import sys, base64, fitz  # fitz = PyMuPDF

src_path = sys.argv[1]
out_path = sys.argv[2] if len(sys.argv) > 2 else src_path[:-4] + ".svg"

doc = fitz.open(src_path)
w = max(p.rect.width for p in doc)
h = sum(p.rect.height for p in doc)

parts = [f'<svg xmlns="http://www.w3.org/2000/svg" '
         f'width="{w}" height="{h}" viewBox="0 0 {w} {h}">']

y = 0
for p in doc:
    svg = p.get_svg_image(text_as_path=True)  # polices converties en tracés
    b64 = base64.b64encode(svg.encode("utf-8")).decode()
    x = (w - p.rect.width) / 2
    parts.append(f'<image x="{x}" y="{y}" width="{p.rect.width}" '
                 f'height="{p.rect.height}" '
                 f'href="data:image/svg+xml;base64,{b64}"/>')
    y += p.rect.height

parts.append("</svg>")
with open(out_path, "w", encoding="utf-8") as f:
    f.write("\n".join(parts))