# Evens out the handwriting font: python3 tools/space-font.py (needs fonttools and brotli)
# Gaegu's own spacing is loose and uneven: a word space nearly as wide as a letter, a 1 with a gap on both sides,
# and digits that sit at different heights. This gives every letter the same visible gap and a common baseline.
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'')
f=TTFont(R+'gaegu-original.woff2');gs=f.getGlyphSet();cm=f.getBestCmap();hm=f['hmtx'];gl=f['glyf']
SPACE=255; GAP=93; DEPTH=75        # word space, visible gap between letters, how far a hollow side counts
XH,CAP=385,535                     # the heights small letters, and capitals and digits, are drawn towards
def outline(g):
    p=DecomposingRecordingPen(gs);gs[g].draw(p);return p
def box(pen):
    b=BoundsPen(None);pen.replay(b);return b.bounds
def flat(pen):                     # the outline as short straight lines
    L=[];cur=start=None
    for op,a in pen.value:
        if op=='moveTo':cur=start=a[0]
        elif op=='lineTo':L.append((cur,a[0]));cur=a[0]
        elif op=='qCurveTo':
            pts=list(a);seg=[]
            if pts[-1] is None:continue
            for i in range(len(pts)-1):
                end=pts[-1] if i==len(pts)-2 else((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2);seg.append((pts[i],end))
            for c,e in seg:
                s=cur
                for k in range(1,9):
                    t=k/8;q=((1-t)**2*s[0]+2*t*(1-t)*c[0]+t*t*e[0],(1-t)**2*s[1]+2*t*(1-t)*c[1]+t*t*e[1]);L.append((cur,q));cur=q
        elif op in('closePath','endPath') and cur!=start:L.append((cur,start));cur=start
    return L
def sides(pen,lo,hi):              # how hollow each side is, on average, between two heights
    L=flat(pen);x0,_,x1,_=box(pen);l=r=n=0
    for i in range(24):
        y=lo+(hi-lo)*(i+.5)/24;X=[a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]) for a,b in L if (a[1]<=y)!=(b[1]<=y)]
        l+=min(DEPTH,min(X)-x0) if X else DEPTH;r+=min(DEPTH,x1-max(X)) if X else DEPTH;n+=1
    return l/n,r/n
new={}
for u,g in cm.items():
    ch=chr(u);p=outline(g);b=box(p)
    if not b:continue
    x0,y0,x1,y1=b;s,dy=1,0
    if ch in 'acemnorsuvwxz':s=max(.92,min(1.1,XH/(y1-y0)));dy=-6-y0*s
    elif ch in 'bdhklti':dy=-6-y0
    elif ch.isdigit():s=max(.9,min(1.08,CAP/(y1-y0)));dy=-5-y0*s
    elif ch.isupper() and ch not in 'QJ':s=max(.93,min(1.05,CAP/(y1-y0)));dy=-5-y0*s
    q=DecomposingRecordingPen(gs);p.replay(TransformPen(q,(s,0,0,s,0,dy)))
    small=ch.islower();l,r=sides(q,0,XH if small else CAP) if ch.isalnum() else (0,0)
    gap=GAP if ch.isalnum() else GAP*.62
    L=max(8,gap/2+34-l*.8) if ch.isalnum() else gap;Rr=max(8,gap/2+34-r*.8) if ch.isalnum() else gap
    x0,_,x1,_=box(q);t=TTGlyphPen(None);q.replay(TransformPen(t,(1,0,0,1,L-x0,0)));new[g]=(t.glyph(),round(x1-x0+L+Rr),round(L))
for g,(o,a,l) in new.items():gl[g]=o;hm[g]=(a,l)
hm[cm[32]]=(SPACE,0)
for t in('GPOS','fpgm','prep','cvt ','gasp'):
    if t in f:del f[t]
for g in f.getGlyphOrder():
    o=gl[g]
    if hasattr(o,'program'):o.removeHinting()
    if o.numberOfContours:o.recalcBounds(gl)
f['name'].setName('This Font Software is licensed under the SIL Open Font License, Version 1.1. Spacing changed for Fernwhistle.',13,3,1,0x409)
f['name'].setName('https://openfontlicense.org',14,3,1,0x409)
f.flavor='woff2';f.save(R+'../fonts/gaegu.woff2')
print('spaced',len(new),'letters')
