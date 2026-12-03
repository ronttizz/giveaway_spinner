import math
COLORS=['#d32f2f','#f9b825','#23803d','#1565c0']
BG='#1d1a3b'
def wheel(cx, cy, r, rot=-22.5):
    parts=[]
    for i in range(8):
        a0=math.radians(rot+i*45); a1=math.radians(rot+(i+1)*45)
        x0,y0=cx+r*math.cos(a0), cy+r*math.sin(a0); x1,y1=cx+r*math.cos(a1), cy+r*math.sin(a1)
        parts.append(f'<path d="M{cx},{cy} L{x0:.2f},{y0:.2f} A{r},{r} 0 0 1 {x1:.2f},{y1:.2f} Z" fill="{COLORS[i%4]}"/>')
    parts.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#ffffff" stroke-width="{r*0.06:.1f}"/>')
    parts.append(f'<circle cx="{cx}" cy="{cy}" r="{r*0.16:.1f}" fill="#ffffff"/>')
    return '\n  '.join(parts)
def pointer(tipx, cy, size):
    # arrow pointing left, tip at tipx
    w=size; h=size*0.9
    return f'<path d="M{tipx},{cy} L{tipx+w},{cy-h/2} L{tipx+w*0.78},{cy} L{tipx+w},{cy+h/2} Z" fill="#ffffff" stroke="{BG}" stroke-width="{size*0.08:.1f}" stroke-linejoin="round"/>'
def icon(scale_r, bg_rounded=True, size=512):
    c=size/2; r=size*scale_r
    cx=c-size*0.04  # nudge left to make room for pointer
    bg=f'<rect width="{size}" height="{size}" rx="{size*0.22 if bg_rounded else 0}" fill="{BG}"/>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}">
  {bg}
  {wheel(cx, c, r)}
  {pointer(cx+r-size*0.05, c, size*0.17)}
</svg>
'''
open('icon.svg','w').write(icon(0.36))                   # favicon / "any" icon, rounded square
open('icon-maskable.svg','w').write(icon(0.29, False))    # full-bleed bg, art inside the 80% safe zone
open('icon-apple.svg','w').write(icon(0.33, False))       # iOS rounds corners itself
