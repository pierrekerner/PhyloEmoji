"""Planche des emojis récents, pour les appareils qui ne savent pas les dessiner.
Usage : python fabriquer_emojis.py NotoColorEmoji.ttf sortie.webp
La liste et l'ordre sont dans emojis.txt (49 emojis apparus depuis 2018). Cases de 96 pixels, 10 par rangée.
Dessins : Noto Color Emoji (Google), licence SIL Open Font License 1.1. Il faut Pillow avec libraqm."""
from PIL import Image,ImageDraw,ImageFont
import os,sys
C,N=96,10;E=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'emojis.txt'),encoding='utf-8').read().split()
r=Image.new('RGBA',(N*C,-(-len(E)//N)*C),(0,0,0,0));f=ImageFont.truetype(sys.argv[1],109)
for i,e in enumerate(E):
    t=Image.new('RGBA',(320,200),(0,0,0,0));ImageDraw.Draw(t).text((20,20),e,font=f,embedded_color=True);b=t.getbbox()
    assert b and 60<b[2]-b[0]<150,(e,b)
    t=t.crop(b);k=(C-6)/max(t.size);t=t.resize((round(t.width*k),round(t.height*k)),Image.LANCZOS)
    r.paste(t,(i%N*C+(C-t.width)//2,i//N*C+(C-t.height)//2))
r.save(sys.argv[2],quality=80,alpha_quality=90,method=6);print(len(E),'emojis',r.size,os.path.getsize(sys.argv[2]),'octets')
