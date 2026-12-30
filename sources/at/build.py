import re
h=open('../index.html').read();s=[m.group(0) for m in re.finditer(r'<style>.*?</style>',h,re.S)]
base=s[0]
css='''<style>
header{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;color:#fff}
#logo{all:unset;cursor:pointer;font-size:clamp(24px,5vw,34px);font-weight:900;line-height:1.15}#logo:focus-visible{outline:3px solid var(--acc);outline-offset:4px;border-radius:8px}
header a{color:#fff;font-weight:700;padding:10px 0}
h2{font-size:24px;font-weight:900}h3{font-size:20px;font-weight:800;margin:0 0 8px}p{margin:8px 0}
#home .card>p{color:var(--soft);max-width:62ch}
#big{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:10px;margin-top:16px}#big button{font-size:18px;min-height:56px}
#lv{border:0;padding:0;margin:20px 0 0;display:flex;gap:8px;flex-wrap:wrap}#lv legend{font-weight:800;padding:0;margin-bottom:8px}
#lv label{flex:1 1 150px;display:flex;gap:10px;align-items:center;border:2px solid var(--line);border-radius:12px;padding:10px 12px;cursor:pointer}#lv label:has(:checked){border-color:light-dark(#4a3391,#ffd23f);background:var(--tint)}#lv input{width:20px;height:20px;margin:0;accent-color:#6a4bc9;flex:none}
#th{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:10px;margin-top:14px}#th button{display:flex;gap:12px;align-items:center;text-align:left;padding:12px 14px}#th i{font-style:normal;font-size:30px;line-height:1}#th b,#th small{display:block}#th small{color:var(--soft);font-size:14px;line-height:1.35}
button:not(:disabled):hover{filter:brightness(.96)}
.no{display:grid;grid-template-columns:1fr 110px 84px;gap:12px;align-items:center;width:100%;text-align:left;border:0;border-top:1px solid var(--line);border-radius:0;padding:8px 2px}.no i{height:8px;border-radius:8px;background:var(--line);overflow:hidden}.no i b{display:block;height:100%;background:var(--okl)}.no small{color:var(--soft);font-size:14px;text-align:right}
@media(max-width:480px){.no{grid-template-columns:1fr 60px 76px;gap:8px}}
#rz{margin-top:14px}
#bar{display:flex;justify-content:space-between;gap:12px;color:#fff;font-weight:700;margin-bottom:8px}
#prog{height:8px;background:#ffffff33;border-radius:8px;overflow:hidden;margin-bottom:14px}#prog i{display:block;height:100%;background:var(--acc);transition:width .3s}
#kind{color:var(--soft);margin:0 0 4px;font-size:15px}#ask{font-size:clamp(19px,3vw,23px);font-weight:700;line-height:1.3}#ask b{font-weight:900}
#fig{margin:14px 0}#zone{display:grid;gap:10px}#zone.pics{grid-template-columns:repeat(auto-fit,minmax(min(100%,350px),1fr))}
.op{text-align:left;font-weight:700;padding:12px 14px;overflow-wrap:anywhere}.pics .op{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px 8px}
.op em,.as em{display:block;font-style:normal;font-size:14px;margin-top:4px}
.sel{border-color:light-dark(#4a3391,#ffd23f);background:var(--tint)}.ck::before{content:"☐";margin-right:10px}.ck.sel::before{content:"☑"}
.good{border-color:var(--okl)!important;background:var(--ok)!important}.bad{border-color:var(--nol)!important;background:var(--no)!important}
button:disabled,select:disabled{cursor:default;opacity:1;color:inherit}.go:disabled,.ks button:disabled{opacity:.45}
#ok{width:100%;margin-top:14px;min-height:52px;font-size:18px}
.yes{border:3px solid var(--okl)}.nope{border:3px solid var(--nol)}#fb h3{font-size:22px;outline:0}.yes h3{color:var(--okl)}.nope h3{color:var(--nol)}#nx{width:100%;margin-top:10px;min-height:52px}
.leg{color:var(--soft);font-size:15px}code,.fo{font:600 16px/1.6 ui-monospace,Consolas,monospace;overflow-wrap:anywhere}.fo{font-size:18px;background:var(--tint);border:2px solid transparent;border-radius:12px;padding:12px 14px;margin:0}
.tr{display:block;width:100%;height:auto;margin:6px auto}.tr path{fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.tr text{fill:currentColor;font:600 15px Nunito,sans-serif}
.hl{fill:#ffd23f}.tr .ht{fill:#211642;font-weight:800}
.br{cursor:pointer}.br circle{fill:var(--card);stroke:currentColor;stroke-width:2}.br text{font-size:14px;font-weight:800;pointer-events:none}.br.on circle{fill:#ffd23f}.br.on text{fill:#211642}.br.gd circle{fill:var(--ok);stroke:var(--okl);stroke-width:4}.br.bd circle{fill:var(--no);stroke:var(--nol);stroke-width:4}.br.gd text,.br.bd text{fill:var(--ink)}.br:focus-visible{outline:none}.br:focus-visible circle{stroke:#e09b00;stroke-width:5}
.nest{display:flex;justify-content:center;font-weight:600;font-size:15px;max-width:460px;margin:auto}.nest div{border:2px solid currentColor;border-radius:12px;padding:7px;display:flex;flex-wrap:wrap;gap:7px;align-items:center;justify-content:center;background:color-mix(in srgb,#8b6fe0 13%,transparent)}.nest span{padding:2px 5px}
.duo{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px;align-items:center}
#rp{width:100%;margin:0 0 10px;border-color:light-dark(#4a3391,#ffd23f);font-weight:800}.zoo{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:8px}.zoo figure{margin:0;background:light-dark(#f7f4ff,#e9e3fb);color:#211642;border-radius:14px;padding:8px;text-align:center;font-weight:800}.zoo svg{width:100%;max-width:130px;display:block;margin:auto}.zoo small{display:block;font-weight:600;font-size:14px}
.scr{overflow-x:auto}.scr:focus-visible{outline:3px solid var(--acc);outline-offset:2px}.mx{border-collapse:collapse;margin:8px 0}.mx th,.mx td{border:1px solid var(--line);padding:6px 10px;text-align:center}.mx th{background:var(--tint)}.mx th[scope=row]{text-align:left}.mx small{font-weight:400;font-size:14px}.mx td:has(button){padding:4px}.mx td button{width:100%;min-width:48px;padding:4px;font-weight:800;font-size:18px}
@media(max-width:480px){.mx th,.mx td{padding:5px 6px;font-size:14px}.mx td:has(button){padding:3px}}
.as{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:4px 14px;align-items:center;border:2px solid var(--line);border-radius:12px;padding:10px 12px;font-weight:700}select,#nu{font:inherit;color:inherit;background:var(--card);border:2px solid var(--line);border-radius:10px;min-height:44px;padding:6px 8px;max-width:100%}select:focus-visible{outline:3px solid var(--acc)}.tx{line-height:2.9;font-size:17px}#nu{font-size:24px;font-weight:800;width:min(100%,260px)}
.or{display:flex;gap:12px;align-items:center}.nb{flex:none;width:32px;height:32px;border-radius:50%;border:2px solid var(--line);display:grid;place-items:center}.sel .nb{background:#ffd23f;color:#211642;border-color:#ffd23f}
.bu{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.bu .op{max-width:100%}.bu .tr{width:min(100%,420px);min-width:200px}.ks{display:flex;flex-wrap:wrap;gap:8px}.ky{font-size:22px;font-weight:900;min-width:56px}
#score{font-size:clamp(48px,12vw,84px);font-weight:900;line-height:1;margin:14px 0 20px}.row{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}.row button{flex:1 1 240px}
footer{color:#fff;font-size:14px}footer a{color:#fff}
</style>'''
out=f'''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Atelier phylogénie DEOV</title>
{base}
{open('font.html').read()}
{css}
</head>
<body>
<header><button id="logo">🌿 Atelier phylogénie</button><a href="https://ssaft.com/phyloemoji-deov.html">Jouer à PhyloEmoji</a></header>
<main>
<section id="home">
<div class="card"><h2>Exercices sur les arbres et l'évolution</h2>
<p>Les arbres, les matrices et les créatures sont tirés au sort : chaque séance est nouvelle, et chaque réponse est expliquée avec la page du polycopié.</p>
<fieldset id="lv"><legend>Taille des arbres</legend><label><input type="radio" name="lv" value="0">Petite</label><label><input type="radio" name="lv" value="1" checked>Moyenne</label><label><input type="radio" name="lv" value="2">Grande</label></fieldset>
<button id="rp" hidden></button><div id="big"><button class="go" id="enq">Mener l'enquête complète</button><button id="mel">Tout mélanger</button></div>
<p>L'enquête suit la méthode hennigienne du début à la fin sur un même jeu de créatures.</p></div>
<div class="card"><h2>Par thème</h2><div id="th"></div></div>
<div class="card"><h2>Par notion</h2><p>Tes résultats restent sur cet appareil. Touche une notion pour la travailler.</p><div id="nl"></div><button id="rz">Effacer mes résultats</button></div>
</section>
<section id="play" hidden><div id="bar"></div><div id="prog"><i></i></div>
<div class="card"><p id="kind"></p><div id="ask"></div><div id="fig"></div><div id="zone"></div><button class="go" id="ok">Valider</button></div>
<div id="fb" class="card" aria-live="polite" hidden></div><button id="quit">Quitter la séance</button></section>
<section id="end" hidden></section>
</main>
<footer>UE Diversité et Évolution des Organismes Vivants (DEOV), L1, Université Paris Cité. Les relations de parenté entre espèces réelles suivent le polycopié 2026.</footer>
<script type="application/json" id="tree">{open('tree.json').read()}</script>
<script>
{open('bank.js').read()}
{open('app.js').read()}
</script>
</body>
</html>'''
open('exos.html','w').write(out);print(len(out))
