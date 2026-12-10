# Verifica el contraste WCAG de los pares de texto y fondo de tokens.css.
# Uso: python3 docs/diseno/verificar-contraste.py docs/diseno/tokens.css
import re,sys
src=open(sys.argv[1]).read()
def L(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    c=[x/12.92 if x<=0.04045 else ((x+0.055)/1.055)**2.4 for x in c]
    return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]
def cr(a,b):
    a,b=L(a),L(b); return (max(a,b)+0.05)/(min(a,b)+0.05)
bloques={'Oscuro':src.split('[data-tema')[0],'Claro':src.split('[data-tema="claro"]')[1]}
pares=[('texto','fondo',4.5),('texto','superficie',4.5),('texto','superficie-2',4.5),
('texto-2','fondo',4.5),('texto-2','superficie',4.5),('texto-2','superficie-2',4.5),
('enlace','superficie',4.5),('enlace','fondo',4.5),('sobre-primario','primario',4.5),('sobre-primario','primario-hover',4.5),
('texto','menu',4.5),('texto-2','menu',4.5),('enlace-hover','superficie',4.5),('enlace','superficie-2',4.5),
('acento','superficie',3.0),
('rojo','superficie',4.5),('rojo','rojo-fondo',4.5),('amarillo','superficie',4.5),('amarillo','amarillo-fondo',4.5),
('verde','superficie',4.5),('verde','verde-fondo',4.5),
('borde-control','superficie',3.0),('foco','fondo',3.0),('foco','superficie',3.0),('primario','fondo',3.0)]
out=["| Par (texto o control sobre fondo) | Mínimo | Oscuro | Claro |","|---|---|---|---|"]
ok=True
vals={}
for t,b in bloques.items():
    vals[t]=dict(re.findall(r'--q-([\w-]+):\s*(#[0-9A-Fa-f]{6})',b))
for a,b,m in pares:
    row=[]
    for t in ('Oscuro','Claro'):
        r=cr(vals[t][a],vals[t][b]); row.append(f"{r:.2f} {'✓' if r>=m else '✗'}"); ok&=r>=m
    out.append(f"| `{a}` sobre `{b}` | {m}:1 | {row[0]} | {row[1]} |")
print("\n".join(out)); print("TODO OK" if ok else "HAY FALLAS",file=sys.stderr)
