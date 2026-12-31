"""Builds paste-ready copies of the brand pages for Salla's HTML info pages.

Edit pages/src/*.html, then run: python3 build.py
Each file in pages/dist/ goes into one page: Store channels > Info pages > New page > type "HTML Code".
"""
import json, pathlib, re

CDN = 'https://cdn.jsdelivr.net/gh/Notexcited/Kqamar@main/'
root = pathlib.Path(__file__).parent
pages = json.loads((root / 'ataa.json').read_text())['pages']
(root / 'pages/dist').mkdir(exist_ok=True)
for name in pages:
    if 'instead_of' in pages[name]:  # already exists as a page in Salla
        continue
    body = (root / f'pages/src/{name}.html').read_text()
    # Links between the pages keep the ?kq= form; the store script points them at the real pages.
    body = re.sub(r'\{\{(\w+)\}\}', lambda m: CDN + 'images' if m[1] == 'img' else f'/?kq={m[1]}', body)
    body = re.sub(r'>\s+<', '><', body).strip()
    (root / f'pages/dist/{name}.html').write_text(
        f'<style>@import url("{CDN}pages/pages.css?v=2");</style><div class="kp">{body}</div>\n')
    print(name, len(body))
