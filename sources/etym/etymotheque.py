"""Épisodes d'Étymothèque (Pierre Kerner) : liens, notes par nom et par racine. Textes tirés de ses scripts, recoupés avec LSJ, Lewis & Short, le CNRTL et « L'Étonnante Histoire… »."""
B='https://ssaft.com/Blog/dotclear/?post/';Y='https://www.youtube.com/'
H={'chiro':['Chiroptère',B+'2025/03/17/Etymotheque-Chiroptere',Y+'shorts/pmZ86WNRpxQ'],'baleine':['Baleine',B+'2025/04/01/Etymotheque-Baleine',Y+'shorts/gyfSF4YKhfk'],'capri':['Caprimulgus',B+'2025/03/10/Etymotheque-Caprimulgus',Y+'shorts/fGI7hYOD6_w'],'dendro':['Dendrobate',B+'2025/03/25/Etymotheque-Dendrobate',Y+'shorts/NybZT6OQ6vw'],'rhino':['Rhinocéros',B+'2025/04/09/Etymotheque-Rhinoceros',Y+'shorts/dgyGIpNi-pk'],'pyg':['Pygargue',B+'2025/04/14/Etymotheque-Pygargue',Y+'shorts/dRezaflSqDc'],
'gymno':['Gymnophione',B+'2025/04/22/Etymotheque-Gymnophione',Y+'watch?v=CcJJ9lvf-Aw'],'clo':['Cloporte',B+'2025/04/28/Etymotheque-Cloporte',Y+'shorts/lNsL7B-KWdU'],'orchi':['Orchidée',B+'2025/05/06/Etymotheque-Orchidee',Y+'shorts/qdjRash7WEo'],'sperm':['Spermophile',B+'2025/05/12/Etymotheque-Spermophile',Y+'shorts/ElXpgM_s-JQ'],'hippo':['Hippopotame',B+'2025/05/22/Etymotheque-Hippopotame',Y+'shorts/be9p5XO3W2U'],'corn':['Corneille',B+'2025/05/27/Etymotheque-Corneille',Y+'shorts/MpuBZn4YISw'],
'dino':['Dinosaure',B+'2025/06/03/Etymotheque-Dinosaure',Y+'shorts/7TqI1OnXUvs'],'buce':['Bucéphale',B+'2025/06/12/Etymotheque-Bucephale',Y+'shorts/UUvBctywV_c'],'poule':['Poule',B+'2025/06/18/Etymotheque-Poule',Y+'shorts/8FwNMdWAPFI'],'axo':['Axolotl',B+'2026/04/22/Etymotheque-Axolotl',Y+'shorts/Wrc5LmRCC0Q'],'cs':['Chauves-souris',Y+'watch?v=UgwEEyhZoiY'],'coul':['Couleurs',Y+'watch?v=fy5VwdDtolM']}
g=lambda w,t:f'<i lang="grc">{w}</i> (<i>{t}</i>)'
l=lambda w:f'<i lang="la">{w}</i>'
CS=f"<b>Chauve-souris</b> : ni chauve ni souris. Le nom viendrait d'un gallo-romain <i>cawa sorix</i>, « chouette-souris », déformé en {l('calvas sorices')}, « souris chauves ». L'origine reste discutée : le CNRTL juge plus probable un simple composé de « chauve » et « souris »."
BA=f"<b>Baleine</b> : du latin {l('ballaena')}, du grec {g('φάλλαινα','phallaina')}. Ce nom est rapproché de <i>phallos</i>, par une racine qui évoque ce qui est gonflé."
PO=f"<b>Poule</b> : du latin {l('pullus')}, « petit d'un animal », comme poulet, poulain, pouillot et pulluler."
SA="<b>Salamandre</b> : du grec <i>salamandra</i>, que l'épisode rattache au persan <i>sâm</i>, « feu », et <i>andar</i>, « dedans ». On a longtemps cru que l'animal vivait dans le feu. Le CNRTL, lui, s'arrête au grec."
RH=f"<b>Rhinocéros</b> : du grec {g('ῥίς','rhis')}, « nez », et {g('κέρας','keras')}, « corne ». On retrouve le premier dans « otorhino », le second dans « kératine »."
OR=f"<b>Orchidée</b> : du grec {g('ὄρχις','orkhis')}, « testicule », à cause des tubercules souvent jumelés des espèces terrestres."
VA=f" <b>Vanille</b> : du latin {l('vagina')}, « gaine, fourreau », par l'espagnol <i>vainilla</i>, « petite gousse »."
PI=f"<b>Piment</b> : du latin {l('pigmentum')}, « couleur pour peindre », comme « pigment »."
N={'Chiroptères':['chiro cs',CS+" « Chiro- » se retrouve dans chirurgie, « travail de la main », et « ptère » dans hélicoptère."],'Myotis myotis':['cs',CS],
'Pteropus vampyrus':['cs',"<b>Roussette</b> : diminutif de « roux », donné par Buffon à des chauves-souris pourtant parmi les plus grandes. En anglais, c'est un « renard volant », <i>flying fox</i>."],
'Cetacea':['baleine',BA],'Balaenoptera musculus':['baleine',BA+f" {l('Musculus')} veut dire « petite souris » ou « muscle ». On ne sait pas si Linné plaisantait."],'Physeter macrocephalus':['baleine',"<b>Cachalot</b> : de l'espagnol ou du portugais <i>cachalote</i>, « grosse tête ». L'anglais <i>sperm whale</i> vient de l'huile de sa tête, que l'on prenait pour du sperme."],
'Hippopotamus amphibius':['hippo',"« Hippo- » se retrouve dans hippocampe, Hippolyte et Philippe, « qui aime les chevaux » ; « potame » dans Mésopotamie, « entre les fleuves »."],
'Rhinocérotidés':['rhino',RH],'Ceratotherium simum':['rhino',RH],
'Armadillidium vulgare':['clo',"<b>Cloporte</b> : origine discutée. Soit « clore » et « porte », car il se referme sur lui-même, soit <i>croteporque</i>, « porc de grotte »."],
'Ambystoma mexicanum':['axo',"<b>Axolotl</b> : mot nahuatl, d'<i>atl</i>, « eau », et <i>xolotl</i>, un nom aux sens multiples (jumeau, chien, esclave…), qui est aussi celui d'un dieu capable de se métamorphoser."],
'Salamandra salamandra':['axo',SA],'Salamandra sp.':['axo',SA],'Salamandridés':['axo',SA],
'Gallus gallus':['poule',PO],'Gallus gallus domesticus':['poule',PO],
'Corvus frugilegus':['corn',f"<b>Corbeau</b> et <b>corneille</b> : leurs noms imitent leur cri rauque. Le grec {g('κορώνη','korônê')}, « corneille », a aussi désigné des objets recourbés comme un bec, d'où « couronne »… et « coronavirus »."],
'Orchidacées':['orchi',OR],'Vanilla planifolia':['orchi',VA.strip()+' '+OR],
'Gymnophiones':['gymno',"Un « serpent nu » qui n'est pas un serpent : c'est un amphibien sans pattes ni écailles apparentes."],'Gymnophiona':['gymno',"Un « serpent nu » qui n'est pas un serpent : c'est un amphibien sans pattes ni écailles apparentes."],
'Dinosaures':['dino',"Le nom a été créé par Richard Owen pour des reptiles fossiles. On sait aujourd'hui que les oiseaux sont aussi des dinosaures."],
'Sepia officinalis':['coul',f"La couleur <b>sépia</b> tient son nom de l'encre de la seiche, en grec {g('σηπία','sêpia')}."],
'Capsicum annuum':['coul',PI],'Capsicum (piments)':['coul',PI],
'Crocus sativus':['coul',"<b>Safran</b> : de l'arabe <i>za'farân</i>, le nom de l'épice."]}
N['Ichthyophis glutinosus']=N['Gymnophiones']
Q={'ptère':['chiro',"« Ptère » se retrouve dans hélicoptère et dans chiroptère, le nom savant des chauves-souris."],'cheira':['chiro',f"On retrouve {g('χείρ','kheir')} dans chirurgie, « travail de la main », et dans chiroptère, le nom savant des chauves-souris."],
'hippo':['hippo',"« Hippo- » se retrouve dans hippopotame, Hippolyte et Philippe, « qui aime les chevaux »."],
'rhino':['rhino',"« Rhino- » se retrouve dans rhinocéros et otorhino."],'cère':['rhino',f"De {g('κέρας','keras')}, « corne », viennent aussi « kératine » et « rhinocéros »."],'kératos':['rhino',f"De {g('κέρας','keras')}, « corne », viennent aussi « kératine » et « rhinocéros »."],
'bos':['buce',f"Le cousin grec de {l('bos')}, {g('βοῦς','bous')}, se cache dans Bucéphale, « tête de bœuf », bucolique et boulimie, « faim de bœuf »."],
'capra':['capri',f"{l('Capra')} se retrouve dans <i>Caprimulgus</i>, l'engoulevent, « qui trait les chèvres » : on croyait qu'il les tétait la nuit."],
'sperma':['sperm',"« Sperma » se retrouve dans spermophile, un rongeur « qui aime les graines »."],
'pygo':['pyg',f"{g('πυγή','pugê')} se retrouve dans pygargue, l'oiseau « aux fesses blanches »."],
'dendro':['dendro',"« Dendro » se retrouve dans dendrobate, la grenouille « qui marche sur les arbres »."],
'cyano':['coul',f"{g('κύανος','kuanos')} désignait un bleu sombre, loin de notre cyan clair."],
'chloro':['coul',f"{g('χλωρός','khlôros')} allait du jaune au vert pâle. On le retrouve dans chlore et chlorophylle, « feuille verte »."],
'leuco':['coul',f"{g('λευκός','leukos')} se retrouve dans leucocyte, le globule blanc, et leucémie."],
'melano':['coul',f"{g('μέλας','melas')} se retrouve dans mélanine et mélancolie, la « bile noire »."],
'albus':['coul',f"{l('Albus')} se retrouve dans album, albumine et albinos."],
'candidus':['coul',f"{l('Candidus')} a donné candide, mais aussi candidat : à Rome, celui qui briguait une charge portait une toge blanchie."],
'=niger':['coul',f"Le latin avait deux noirs : {l('niger')}, le noir brillant, et {l('ater')}, le noir mat."],
'ruber':['coul',f"De {l('ruber')} vient aussi rubrique : les titres étaient écrits à l'ocre rouge."],
'viridis':['coul',f"{l('Viridis')}, « vert », voulait dire aussi « frais, vigoureux »."],'=viridis':['coul',f"{l('Viridis')}, « vert », voulait dire aussi « frais, vigoureux »."],
'rhodo':['coul',"« Rhodo- » se retrouve dans rhododendron, « arbre à roses »."],
'purpureus':['coul',f"{l('Purpura')} désignait d'abord un coquillage, dont on tirait la teinture pourpre."]}
# Racines parentes : [identifiants], phrase. Contrôlées dans Lewis et Short ou dans les livres de Walter et Avenas.
P=[[['simum','simia'],f"{l('Simus')}, « au nez plat », a peut-être donné {l('simia')}, « singe », d'où « simien » : la plupart des singes ont le visage aplati. L'origine de {l('simia')} reste discutée."],
[['mus','myo','=musculus','=muscipula'],f"Le latin {l('mus')} et le grec {g('μῦς','mys')} sont apparentés. {l('Musculus')}, « petite souris », a aussi donné « muscle », et {l('muscipula')} est un piège à souris."],
[['pes','pode'],f"Le latin {l('pes')} et le grec {g('πούς','pous')}, « pied », sont apparentés : pinnipède d'un côté, tétrapode de l'autre."],
[['dent','odon'],f"Le latin {l('dens')} et le grec {g('ὀδούς','odous')}, « dent », sont apparentés : tubulidenté d'un côté, odontocète de l'autre."],
[['bi','di'],f"Le latin {l('bis')} et le grec {g('δίς','dis')}, « deux fois », sont apparentés : bivalve d'un côté, diprotodonte de l'autre."],
[['equus','hippo'],f"Le latin {l('equus')} et le grec {g('ἵππος','hippos')}, « cheval », sont apparentés : équitation d'un côté, hippodrome de l'autre."],
[['lupus','lyco'],f"Le latin {l('lupus')} et le grec {g('λύκος','lykos')}, « loup », sont apparentés : le houblon, <i>lupulus</i>, et la tomate, <i>lycopersicum</i>, cachent tous deux un loup."],
[['folium','phylle'],f"Le latin {l('folium')} et le grec {g('φύλλον','phyllon')}, « feuille », sont apparentés : trifolié d'un côté, chlorophylle de l'autre."],
[['rosa','rhodo'],f"Le latin {l('rosa')} et le grec {g('ῥόδον','rhodon')}, « rose », sont apparentés."],
[['ruber','rubeo','rufus'],f"{l('Ruber')}, « rouge », {l('rubeo')}, « être rouge », et {l('rufus')}, « roux », sont de la même famille."],
[['decem','déca'],f"Le latin {l('decem')} et le grec {g('δέκα','deka')}, « dix », sont apparentés : décimal d'un côté, décapode de l'autre."],
[['serp','herpestes'],f"Le latin {l('serpo')} et le grec {g('ἕρπω','herpô')}, « ramper », sont apparentés : serpent d'un côté, herpétologie de l'autre."],
[['formica','myrméco'],f"Le latin {l('formica')} est rapproché du grec {g('μύρμηξ','myrmêx')}, « fourmi »."],
[['navicula','nautile'],f"Le latin {l('navis')} et le grec {g('ναῦς','naus')}, « navire », sont apparentés : {l('navicula')} est un petit bateau, {g('ναυτίλος','nautilos')} un marin."],
[['hémi','semi'],f"Le latin {l('semi-')} et le grec {g('ἡμι-','hêmi')}, « à moitié », sont apparentés."],
[['ursus','arcto'],f"Le latin {l('ursus')} et le grec {g('ἄρκτος','arktos')}, « ours », sont apparentés. L'Arctique doit son nom à la constellation de l'Ourse."],
[['cère','=cornu'],f"Le latin {l('cornu')} et le grec {g('κέρας','keras')}, « corne », sont apparentés."],
[['salinae','halo'],f"Le latin {l('sal')} et le grec {g('ἅλς','hals')}, « sel », sont apparentés : saline d'un côté, halogène de l'autre."],
[['unguiculus','ongul','onycho'],f"Le latin {l('unguis')}, « ongle », d'où {l('ungula')}, « sabot », est apparenté au grec {g('ὄνυξ','onyx')}, « ongle, griffe »."],
[['genat','géno'],f"Le latin {l('gigno')} et le grec {g('γεννάω','gennaô')}, « engendrer », sont apparentés."],
[['spira','spiro'],f"Le latin {l('spira')} vient du grec {g('σπεῖρα','speira')}, « spirale »."],
[['thon','=thunnus'],f"{l('Thunnus')} et {l('thynnus')} sont deux formes du même mot, venu du grec."],
[['=leo','léon'],f"Le latin {l('leo')} et le grec {g('λέων','leôn')}, « lion », sont le même mot. Le caméléon est un « lion à terre »."],
[['=pardus','pardalis'],f"Le latin {l('pardus')} et le grec {g('πάρδαλις','pardalis')} désignent la panthère ou le léopard. Léopard vient de {l('leo')} et {l('pardus')}."],
[['canis','procyon'],f"Le latin {l('canis')} et le grec {g('κύων','kyôn')}, « chien », sont apparentés : canidé d'un côté, cynologie de l'autre."],
[['=corvus','corac'],f"Le latin {l('corvus')} et le grec {g('κόραξ','korax')}, « corbeau », imitent tous deux un cri rauque."],
[['delphin','delphys'],f"{g('δελφίς','delphis')}, « dauphin », est rapproché de {g('δελφύς','delphys')}, « utérus »."],
[['ptère','ptéryg','aptère'],f"{g('πτερόν','pteron')}, « plume, aile », et {g('πτέρυξ','pteryx')}, « aile, nageoire », sont de la même famille."],
[['ops','opsi'],f"{g('ὤψ','ôps')}, « œil, visage », et {g('ὄψις','opsis')}, « vue », sont de la même famille."],
[['luceo','leuco'],f"Le latin {l('luceo')}, « briller », est apparenté au grec {g('λευκός','leukos')}, « brillant, blanc »."],
[['auricula','auritus'],f"{l('Auricula')} et {l('auritus')} viennent tous deux de {l('auris')}, « oreille »."],
[['sus','hyène'],f"Le latin {l('sus')} et le grec {g('ὗς','hys')}, « porc », sont apparentés. La hyène tient son nom du second."],
[['hydro','=hydra'],f"L'hydre, {l('hydra')} en latin, vient du grec {g('ὕδωρ','hydôr')}, « eau »."]]
for v in P:v[1]=v[1].replace('« ','«\u00a0').replace(' »','\u00a0»').replace(' :','\u00a0:')
for t in(N,Q):
    for v in t.values():v[1]=v[1].replace('« ','«\u00a0').replace(' »','\u00a0»').replace(' :','\u00a0:').replace(' ;','\u00a0;')
if __name__=='__main__':
    import json
    d=json.load(open('etym.json'))
    print('noms absents',[n for n in N if n not in d['g'] and n not in d['e']],'racines absentes',[r for r in Q if r not in d['r']])
