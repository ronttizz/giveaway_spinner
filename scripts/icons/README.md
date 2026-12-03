# App icons

`make_icon.py` draws the icon as SVG (the four wheel colors, a hub and the pointer).
To regenerate after changing it (needs Python 3 and `rsvg-convert`, e.g. `brew install librsvg`):

```bash
cd scripts/icons
python3 make_icon.py
rsvg-convert -w 192 -h 192 icon.svg -o ../../public/icon-192.png
rsvg-convert -w 512 -h 512 icon.svg -o ../../public/icon-512.png
rsvg-convert -w 512 -h 512 icon-maskable.svg -o ../../public/icon-maskable-512.png
rsvg-convert -w 180 -h 180 icon-apple.svg -o ../../public/apple-touch-icon.png
cp icon.svg ../../public/favicon.svg
```

- `icon.svg`: rounded square, used as favicon and the normal app icon.
- `icon-maskable.svg`: full-bleed background with the artwork inside the central 80% "safe zone",
  so Android can crop it to a circle, squircle etc.
- `icon-apple.svg`: square, no transparency; iOS rounds the corners itself.
