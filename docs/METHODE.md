# Méthode

## Choix scientifiques

- **Deux arbres.** Le jeu d'origine suit un arbre de 413 espèces, établi à partir de publications récentes. Le jeu DEOV suit le polycopié du cours, même là où les deux diffèrent.
- **Archées et eucaryotes.** Tous les jeux suivent le modèle à deux domaines, où les eucaryotes sont nichés dans les archées ([Williams et al., 2020](https://doi.org/10.1038/s41559-019-1040-x)). Un rappel s'affiche dans les corrections. Les dates viennent de TimeTree, qui place les deux groupes côte à côte : à cet endroit de l'arbre, elles sont approximatives.
- **Pas de question sans réponse claire.** Les arbres sont dichotomiques, sauf deux multifurcations assumées (tardigrade, avocat), dont le jeu ne fait pas une question de parenté.
- **Synapomorphie ou simple aide.** Un caractère n'est présenté comme une nouveauté du groupe que si une source le soutient. Sinon, il est annoncé comme une aide pour reconnaître le groupe.
- **Pas de caractère plutôt qu'un caractère douteux.** 65 fiches sur 486 n'en ont pas : beaucoup de ces groupes sont surtout établis par l'ADN.

## Choix pédagogiques

- **La parenté d'abord.** L'entraînement demande la paire avant le caractère : le groupe est établi par l'analyse phylogénétique, la synapomorphie s'en déduit.
- **Des réponses fausses qui apprennent.** Elles viennent souvent d'un ancêtre plus ancien ou d'un groupe voisin, et la correction dit pourquoi elles ne conviennent pas. Les caractères apparus aussi chez l'autre espèce sont écartés.
- **Révisions espacées.** L'algorithme FSRS choisit la date de la prochaine révision. Le nombre de groupes nouveaux diminue quand les erreurs s'accumulent.

## Vérifications

| Contenu | Sources principales |
|---|---|
| Parentés et caractères | Articles scientifiques, ouvrages et sites universitaires. Environ 400 références, avec la part réellement lue, dans [`src.txt`](../sources/crit/src.txt) et [`src2.txt`](../sources/crit/src2.txt). |
| Dates | [TimeTree](https://timetree.org/) et arbres datés publiés, réunis par [DateLife](https://github.com/phylotastic/datelife). Liste dans [`dates_sources.txt`](../sources/dates_sources.txt). |
| Étymologies | Bailly, Gaffiot, Liddell-Scott-Jones, Lewis & Short, CNRTL, Wiktionnaire, et des ouvrages spécialisés par groupe. |
| Statuts de conservation | Liste rouge de l'UICN. |

Le jeu est aussi testé par des parties simulées dans un navigateur, en taille téléphone et ordinateur, en thème clair et sombre.

## Le rôle de l'IA

Pierre Kerner a conçu le projet, choisi les règles, fourni son polycopié, ses ressources d'étymologie et des articles, relu les points prioritaires et validé les changements. Claude (Anthropic) a écrit le code, rédigé une grande partie des fiches, cherché et comparé les sources, et simulé des parties. Gemini a aussi servi à écrire du code.

**Conséquence :** beaucoup de textes ont été rédigés par une IA puis comparés à des sources, sans relecture humaine complète. Des erreurs restent possibles, et les signalements sont bienvenus.

## Limites connues

- Les articles ont été consultés par recherche ciblée, pas lus en entier.
- Sources encore fragiles : Théropodes, Testudinidés et une dizaine d'ordres d'oiseaux.
- Quinze explications ajoutées le 30 décembre 2026 (acrosome, cténidie, gènes Hox…) n'ont pas encore été comparées à une source.
- Les dates sont des estimations. Quand aucune date propre n'a été trouvée, la fiche donne un âge maximal.
- La sauvegarde par lien est une copie à un instant donné, pas une synchronisation.
