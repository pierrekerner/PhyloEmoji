# PhyloEmoji

**KIKEPLUPROCHDEKI ?** Trois organismes s'affichent : lesquels sont les deux plus proches parents ?

PhyloEmoji réunit quatre jeux et un entraînement guidé pour apprendre à lire l'arbre du vivant. Il est gratuit, en français, sans inscription, sur ordinateur comme sur téléphone.

### ▶ [Jouer à PhyloEmoji](https://ssaft.com/phyloemoji.html)

![Page d'accueil de PhyloEmoji](docs/images/accueil.webp)

## Les jeux

| Jeu | Ce qu'on y fait |
|---|---|
| **Le jeu d'origine** | Retrouver les deux plus proches parents parmi trois organismes. 155 espèces en emojis, 413 en mode Expert. |
| **PhyloEmoji DEOV** | Réviser les 89 espèces, les groupes et les synapomorphies du cours « Diversité et évolution des organismes vivants » (L1, Université Paris Cité), avec l'arbre du cours à explorer. |
| **L'Atelier phylogénie** | S'exercer sans fin à lire, coder, enraciner et construire des arbres, et réviser les théories de l'évolution : 24 notions. |
| **PhyloÉtymo** | Retrouver le sens des noms de 447 groupes et 449 espèces à partir de leurs racines, surtout grecques et latines. |
| **S'entraîner** | Apprendre à reconnaître les groupes, avec des caractères, des pièges à éviter, des mémos et des révisions espacées. 486 fiches. |

![Quatre écrans sur téléphone : une question, le choix du caractère, l'arbre, l'étymologie](docs/images/telephone.webp)

Chaque jeu a un tutoriel animé. L'arbre se parcourt de deux façons : en rectangles emboîtés ou en éventail.

![L'arbre du cours DEOV](docs/images/arbre-deov.webp)

## Ce qui est enregistré

La progression reste dans le navigateur du joueur. Depuis l'accueil, il peut la sauvegarder pour les cinq jeux par un lien ou un fichier, et la reprendre sur un autre appareil. Le jeu charge des photos depuis Wikimedia Commons ; le formulaire « Donner mon avis » n'envoie un message que si le joueur le demande.

## Installer le jeu sur un site

Déposer dans un même dossier :

| Fichier | Rôle |
|---|---|
| `phyloemoji.html` | Tout le jeu. |
| `phyloemoji-silhouettes.webp` | Les silhouettes. |
| `phyloemoji-emojis.webp` | Les emojis de secours, chargés seulement si l'appareil n'a pas les plus récents. |
| `phyloemoji-icone.png` | L'icône pour l'écran d'accueil d'un téléphone (facultatif). |
| `phyloemoji-avis.php` | Le formulaire d'avis (facultatif, demande PHP). **Remplacer d'abord l'adresse e-mail au début du fichier.** |

Aucune installation, aucune base de données. `phyloemoji.html` s'ouvre aussi directement dans un navigateur.

## Documentation

- [Historique](docs/HISTORIQUE.md) : tout ce qui a été réalisé, étape par étape.
- [Méthode](docs/METHODE.md) : choix scientifiques et pédagogiques, vérifications, rôle de l'IA, limites connues.
- [Crédits](docs/CREDITS.md) : auteurs et licences des images, polices et bibliothèques.
- [Sources du code](sources/LISEZMOI.md) : organisation et fabrication du jeu.
- [Première version, octobre 2025](docs/2025-premiere-version.md) : le prototype et ses consignes de départ.

## Auteur

**Pierre Kerner**, Université Paris Cité / Institut Jacques Monod, blog [SSAFT](https://ssaft.com).

Le code et une grande partie des textes ont été écrits avec l'assistance de l'IA Claude (Anthropic), sous sa direction ; Gemini a aussi été utilisé. Le détail est dans la [méthode](docs/METHODE.md#le-rôle-de-lia).

Inspiré par [l'arbre d'emojis de Quentin Ruyant](https://zirk.us/@qruyant/112580021520862511), [PlantPhylomoji](https://github.com/ghuertaramos/PlantPhylomoji), [REmojiTree](https://github.com/Matad0n/REmojiTree), [Cladémoji](https://evoluscope.fr/clademoji/index.html) et [Lifemap](https://lifemap.cnrs.fr/).

## Une erreur, une idée ?

Le bouton « Donner mon avis » du jeu et les [tickets GitHub](https://github.com/pierrekerner/PhyloEmoji/issues) sont là pour ça. Le plus utile : la question posée, ce qui vous a gêné et votre appareil.

## Licence

Le code est sous [GPL-3.0](LICENSE). **Les images, polices et bibliothèques de tiers gardent leur propre licence** ; quelques silhouettes interdisent l'usage commercial. Voir les [crédits](docs/CREDITS.md).
