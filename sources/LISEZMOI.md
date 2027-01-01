# Sources du code

`phyloemoji.html` est fabriqué à partir de ces fichiers. Il ne faut pas le modifier à la main.

## Fabriquer le jeu

Il faut Python 3, Node.js et deux outils :

```bash
npm install -g terser esbuild
bash fabriquer.sh
```

Le résultat est dans `jeu4/`. Lors de chaque mise à jour du dépôt, on vérifie que cette commande redonne exactement le fichier `phyloemoji.html` du dépôt ; une autre version des outils peut changer quelques octets.

## Où se trouve quoi

| Dossier ou fichier | Contenu |
|---|---|
| `tri/arbre.txt` | L'arbre et les espèces du jeu d'origine. |
| `tri/jeu.js`, `tri/jeu.html` | Le jeu d'origine. |
| `index.html` | PhyloEmoji DEOV, avec les données du cours. |
| `at/` | L'Atelier phylogénie. `bank.js` : les questions. |
| `ent/` | L'entraînement. `ent.js` : le code ; `gloss.txt` : les explications des caractères. |
| `crit/` | Les caractères, pièges et mémos de chaque groupe (`r1`, `r2`, `bota`, `reste`, `deov`) et leurs références (`src`, `src2`). |
| `etym/` | PhyloÉtymo et les étymologies : `racines`, `groupes`, `genres`, `epithetes`. |
| `carte.js` | L'arbre navigable, commun à tous les jeux. |
| `tri/hub.html`, `tri/coffre.js` | La page d'accueil et la sauvegarde de la progression. |
| `tri/tour.js`, `tri/tours.js` | Les tutoriels animés. |
| `tri/planche/` | Les images réunies et leurs crédits. |
| `dates.json` | Les dates estimées. |

## Modifier les étymologies

`etym/etym.json` est fourni déjà compilé. Pour le refaire après avoir modifié les fichiers `.txt`, il faut les dictionnaires du [projet Perseus](https://github.com/PerseusDL/lexica) (Liddell-Scott-Jones et Lewis & Short), trop lourds pour ce dépôt :

1. Placer dans `lex/` le fichier `lat.ls.perseus-eng1.xml` et les fichiers du Liddell-Scott-Jones, renommés `lsj1.xml`, `lsj2.xml`, etc.
2. Lancer `python3 idx.py` dans `lex/`, puis `bash fabriquer.sh` une première fois.
3. Lancer `python3 build_etym.py` dans `etym/`, puis `bash fabriquer.sh` de nouveau.

## À savoir avant de modifier

Des joueurs ont une progression enregistrée. **Ne pas changer les clés de stockage du navigateur ni les noms des groupes sans prévoir une reprise** (voir `RENOMMES` dans `ent/ent.js`).
