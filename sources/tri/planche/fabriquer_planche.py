"""Fabrique la planche de silhouettes de PhyloEmoji.
Usage, depuis le dossier « Planche silhouettes » : python fabriquer_planche.py   (il faut Pillow : pip install pillow)
Lit ../phylopic_silhouettes/*.png, remplacés s'il y a lieu par corrections/<même nom>.png.
Écrit ../phyloemoji-silhouettes.webp et planche.json (nom : x, y, largeur, hauteur).
Après chaque changement, les positions doivent être réinjectées dans phyloemoji.html (tri/build.py des sources)."""
from PIL import Image
import glob, hashlib, json, os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(ICI, '..', 'phylopic_silhouettes')
SORTIE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, '..')
COTE, MARGE, LARGEUR = 208, 4, 3072                      # grand côté d'une silhouette, écart, largeur de la planche
def lire(f):
    im = Image.open(f).convert('RGBA'); fond = Image.new('RGBA', im.size, 'white'); fond.alpha_composite(im); g = fond.convert('L')
    cadre = g.point(lambda v: 255 if v < 200 else 0).getbbox()
    if not cadre: sys.exit('Image vide : ' + f)
    g = g.crop(cadre); e = COTE / max(g.size)
    g = g.resize((max(1, round(g.width * e)), max(1, round(g.height * e))), Image.LANCZOS)
    return g.point(lambda v: round(round(v / 255 * 7) / 7 * 255))          # 8 gris suffisent
images, meme = {}, {}
for f in sorted(glob.glob(os.path.join(SRC, '*.png'))):
    nom = os.path.basename(f)[:-4]; c = os.path.join(ICI, 'corrections', nom + '.png'); g = lire(c if os.path.exists(c) else f)
    images[nom] = g; meme.setdefault(hashlib.md5(g.tobytes() + bytes(str(g.size), 'ascii')).hexdigest(), []).append(nom)
x = y = h = 0; pos = {}
groupes = sorted(meme.values(), key=lambda l: (-images[l[0]].height, -images[l[0]].width, l[0]))
for noms in groupes:
    g = images[noms[0]]
    if x + g.width > LARGEUR: x = 0; y += h + MARGE; h = 0
    for n in noms: pos[n] = [x, y, g.width, g.height]
    x += g.width + MARGE; h = max(h, g.height)
planche = Image.new('L', (LARGEUR, y + h), 255)
for noms in groupes: planche.paste(images[noms[0]], tuple(pos[noms[0]][:2]))
rendu = Image.new('RGBA', planche.size, (0, 0, 0, 0)); rendu.putalpha(planche.point(lambda v: 255 - v))   # noir sur fond transparent
f = os.path.join(SORTIE, 'phyloemoji-silhouettes.webp'); rendu.save(f, lossless=True, quality=100, method=6)
json.dump({'W': LARGEUR, 'H': y + h, 'pos': dict(sorted(pos.items()))}, open(os.path.join(ICI if len(sys.argv) < 2 else SORTIE, 'planche.json'), 'w'))
print(len(images), 'silhouettes,', len(groupes), 'images distinctes,', LARGEUR, 'x', y + h, ',', os.path.getsize(f), 'octets')
