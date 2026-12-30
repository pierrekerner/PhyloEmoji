#!/usr/bin/env bash
# Fabrique jeu4/phyloemoji.html à partir des sources.
# Il faut : Python 3 (avec Pillow), Node.js, et les outils : npm install -g terser esbuild
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p jeu4
(cd at   && python3 build.py > /dev/null)        # L'Atelier phylogénie
# etym/etym.json est fourni déjà compilé. Pour le refaire après avoir modifié racines.txt, groupes.txt,
# genres.txt ou epithetes.txt : voir sources/LISEZMOI.md (il faut les dictionnaires du projet Perseus).
(cd ent  && python3 build.py > /dev/null)        # entraînement
(cd tri  && python3 build.py | tail -1 && python3 build4.py | tail -1)  # jeux, arbre et page d'accueil
cp tri/planche/phyloemoji-*.webp jeu4/
echo "Prêt : jeu4/phyloemoji.html"
