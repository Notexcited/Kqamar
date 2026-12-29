"""Builds the versions of the brand pages that are pasted into Salla's HTML sections.

Edit pages/src/*.html, pages/pages.css or pages/shell.css, then run: python3 build.py
Output: pages/salla.css (loaded from jsDelivr by the Salla pages) and pages/dist/*.html
"""
import json, pathlib, re

CDN = 'https://cdn.jsdelivr.net/gh/Notexcited/Kqamar@main/'
RAW = 'https://raw.githubusercontent.com/Notexcited/Kqamar/main/'
VERSION = '1'  # raise this when the CSS changes, so browsers fetch the new file
root = pathlib.Path(__file__).parent
ids = json.loads((root / 'pages/salla-pages.json').read_text())
href = {name: f'/pages/{ids["store"]}/{page}' for name, page in ids['pages'].items()}
fonts = '@import url("https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700&family=Gulzar&display=swap");\n'
css = (root / 'pages/pages.css').read_text() + (root / 'pages/shell.css').read_text()
(root / 'pages/salla.css').write_text(fonts + css.replace(RAW, CDN))

nav = [('/', 'الرئيسية', ''), (href['about'], 'من نحن', 'about'), (href['vision'], 'رؤيتنا ورسالتنا', 'vision'),
       (href['routine'], 'روتين العناية', 'routine'), ('/الجسم/c1820365402', 'المنتجات', ''), (href['contact'], 'تواصل معنا', 'contact')]
(root / 'pages/dist').mkdir(exist_ok=True)
for name in ids['pages']:
    body = (root / f'pages/src/{name}.html').read_text()
    links = ''.join(f'<a href="{h}"{" aria-current=page" if key == name else ""}>{label}</a>' for h, label, key in nav)
    foot = ''.join(f'<a href="{h}">{label}</a>' for h, label, _ in nav[1:])
    page = (f'<style>@import url("{CDN}pages/salla.css?v={VERSION}");</style><div class="kp">'
            f'<div class="kp-top">شحن لجميع مناطق المملكة خلال 3 إلى 7 أيام عمل</div>'
            f'<div class="kp-bar"><div class="kp-in-w"><a href="/"><img src="{{{{img}}}}/logo-wide-pink.png" alt="خلطات قمر" width="170" height="55"></a><nav>{links}</nav></div></div>'
            f'{body}<footer class="kp-foot"><div class="kp-in-w"><img src="{{{{img}}}}/logo-wide-white.png" alt="خلطات قمر" width="220" height="71"><nav>{foot}</nav></div></footer></div>')
    page = re.sub(r'\{\{(\w+)\}\}', lambda m: CDN + 'images' if m[1] == 'img' else href[m[1]], page)
    page = re.sub(r'>\s+<', '><', page).strip()
    (root / f'pages/dist/{name}.html').write_text(page + '\n')
    print(name, len(page))
