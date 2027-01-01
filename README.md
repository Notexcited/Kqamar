# Kqamar

Styling and brand pages for the Ataa theme on the Salla store.

- `ataa.css`: the styling and animations. Edits on `main` reach the store a few minutes after they are pushed.
- `ataa.json`: menu links, page list, top strip text, WhatsApp number and wording changes.
- `pages/src/`: the brand pages (about, vision, routine, contact). The Ataa theme shows them at `/?kq=about` and so on.
- `pages/dist/`: the same pages, ready to paste into Salla's HTML info pages. Built by `python3 build.py`.
- `images/`: logos, leaf pattern and wide banners.
- `salla-loader.js`: pasted once into the Ataa theme's JavaScript box in Salla. Editing it here changes nothing until it is pasted into Salla again. It only reads styling, text and links from this repo; it removes anything that could run code.

After creating the info pages in Salla, put their links in `pages` and `nav` in `ataa.json`.

This repo is public: never put passwords, keys or customer data in it.

## Before publishing Ataa

- Home page card "البكجات" (section 1432466217) links to the preview address `https://salla.design/gmalk-731-fi7g?kq=bundles`. Change it to `https://kqamar.com/?kq=bundles`, or to a real category if one is created in Salla.
