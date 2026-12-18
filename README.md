# Rayon de Soleil · nouveau site (3 versions)

Refonte complète du site du fast-food halal **Rayon de Soleil**, 165 Grande Rue, 01120 Montluel.
Trois versions complètes, avec la même carte, les mêmes prix et les mêmes informations. Seule la mise en scène change.

| Version | Dossier | Idée |
|---|---|---|
| A · La course du soleil | `site/soleil/` | Le haut de page est un ciel qui suit l'heure réelle à Montluel. Les services (11h–14h, 18h–22h30) sont tracés sur la course du soleil, qu'on peut faire glisser pour voir si c'est ouvert à une autre heure. |
| B · La compo du jour | `site/compo/` | Un match de nuit : les plats sont alignés sur le terrain, les prix sont des numéros de maillot, le statut s'affiche comme un score en direct (« 2e mi-temps · jusqu'à 22h30 »), la carte est une feuille de match. |
| C · La borne chromée | `site/borne/` | Le site devient une borne de commande en chrome, assortie aux lettres chromées du logo : voyant d'ouverture, écran à points lumineux qui fait défiler les plats, grand bouton rouge pour appeler. |

Page de choix : `site/index.html`. Aperçus à ouvrir directement (un seul fichier, sans serveur) : `apercu/version-a-soleil.html`, `apercu/version-b-compo.html`, `apercu/version-c-borne.html`. Captures d'écran : `apercu/captures/`. Les choix de design, expliqués un par un pour la présentation au restaurant : `DESIGN.md`.

## Voir les sites

```bash
cd site && python3 -m http.server 8000
# puis http://localhost:8000/
```

Ajoutez `?propre` à l'adresse (ex. `http://localhost:8000/soleil/?propre`) pour masquer les repères « à confirmer » et montrer la page telle qu'elle sera en ligne.

## Ce qui a changé par rapport au site actuel

- **Commander sans chercher** : appeler pour emporter, Uber Eats et Deliveroo sont visibles dès l'ouverture, sans défiler (avant : premier lien Uber Eats à 13 700 px sur mobile). Une barre d'actions reste en bas de l'écran ensuite.
- **Ouvert ou fermé, tout de suite** : le statut est calculé à l'heure de Montluel, même si le téléphone est réglé sur un autre fuseau, avec l'heure de réouverture (« ouvre à 18h · dans 2 h », « ouvre mardi à 11h »).
- **Page 5 à 10 fois plus légère** : 270 à 670 Ko au lieu de 3,4 Mo ; 14 à 25 requêtes au lieu de plus de 58 ; 3 polices au lieu de 8 fichiers ; plus d'animation qui retarde l'affichage.
- **Carte plus courte et lisible** : catégories une seule fois, plus de photo de tacos répétée ni de vignettes de viandes répétées 5 fois ; prix alignés et grands ; la taille de pizza choisie donne le prix de toutes les recettes.
- **Plats orientaux expliqués clairement** : sur commande, 2 plats minimum, par téléphone, avec un bouton d'appel juste à côté (sans ajouter d'autre information).
- **« Photos non contractuelles » une seule fois**, en pied de page.
- **Avis** : les avis « reformulés » de l'ancien site ne sont pas repris (on ne peut pas présenter comme des avis des phrases réécrites). La note 4,6/5 renvoie vers Google ; un emplacement attend de vrais avis.
- **Accessibilité** : contrastes vérifiés (WCAG AA), navigation au clavier (curseur du soleil, onglets, carrousel, sélecteur de taille), mouvement réduit respecté, lien d'évitement vers la carte.
- **Référencement** : données structurées `FastFoodRestaurant` avec horaires, adresse et paiement ; titres et descriptions en français.

## Ce que le restaurant doit fournir ou confirmer

Chaque point est signalé sur le site par un cadre en pointillés « À confirmer » ou « À fournir ».

**Contradictions à trancher (je n'ai pas tranché)**

1. **Sauce du tacos** : la fiche dit « sauce fromagère », l'ancienne FAQ dit « la sauce de votre choix ».
2. **Tailles de pizza** : le brief parle de 33 et 50 cm ; le site actuel affiche aussi une 40 cm à 16 €.
3. **Menu pizza à 10 €** alors que la pizza 33 cm seule coûte 10,50 € : quelle taille, quel prix ?
4. **Assiette** : la photo montre des frites, la description n'en parle pas.

**Informations à confirmer**

5. Titres-restaurant non acceptés (réponse « je crois »).
6. Note Google 4,6/5 à vérifier le jour de la mise en ligne.
7. Jambon, lardons, bacon, chorizo dans une carte halal : préciser la viande (dinde, bœuf…).
8. Origine halal : le site dit « cuisine halal » sans détail par produit.
9. Conditions du menu étudiant (carte étudiante ? horaires ?).
10. Horaires des jours fériés et congés annuels.

**À fournir**

11. Liste des sauces.
12. Composition des burgers (Burger, Maxi, Chicken, Fish).
13. 3 à 5 vrais avis Google copiés mot pour mot (prénom, date, accord de l'auteur).
14. **Mentions légales** (`mentions-legales.html` de chaque version) : raison sociale, forme juridique, SIRET, TVA si elle existe, directeur ou directrice de la publication, hébergeur, prestataire. Rien n'a été inventé : les champs portent `[à compléter]`.
15. **Photos** : droits d'utilisation à vérifier pour les photos qui ne viennent pas du restaurant (certaines ressemblent à des photos de banque d'images). Idéalement, de vraies photos des plats sur fond neutre : roulé, sandwich, tiramisu, tajines, nuggets n'ont pas encore de photo détourée.
16. Nom de domaine définitif (pour l'adresse du site dans les données structurées et le partage).

## Modifier la carte, les prix ou les horaires

Tout le contenu vient d'un seul fichier : `outils/carte.json`. Après modification :

```bash
pip install jinja2          # une seule fois
python3 outils/construire.py
```

Les 3 versions sont régénérées, ainsi que `site/assets/js/commun.js` (horaires utilisés par le statut ouvert/fermé).

Aperçus autonomes : `python3 outils/apercu-autonome.py` (à relancer après chaque construction). Version figée pour Figma : `node outils/figer-pour-figma.js` (Playwright requis).

Photos : `python3 outils/optimiser-detoures.py` produit les versions AVIF et WebP des photos détourées de `sources/detoures/` (déposez-y un PNG transparent pour ajouter un plat). Les détourages viennent d'Adobe (Photoshop) et de rembg ; les pizzas sont découpées en disque.

## Mettre en ligne une version

Le site est statique (HTML, CSS, un peu de JavaScript, aucune base de données, aucun cookie). Une fois la version choisie, déposez chez l'hébergeur le dossier de la version (ex. `site/soleil/`) avec `site/assets/`, `site/favicon.ico` et `site/apple-touch-icon.png`, en gardant la même organisation (les pages pointent vers `../assets/`). Pour la publier à la racine du domaine, il suffit de remonter `index.html`, `style.css`, `app.js` et `mentions-legales.html` d'un niveau et de remplacer `../` par rien dans ces 4 fichiers.

## Organisation

```
site/                 le site prêt à publier
  index.html          page de choix entre les 3 versions
  soleil/ compo/ borne/   index.html, mentions-legales.html (générés), style.css, app.js (écrits à la main)
  assets/             polices (licence OFL), photos détourées (cut/), photos (img/), logo, commun.js
outils/               carte.json, gabarits Jinja, scripts de construction et d'images
sources/              photos d'origine du site actuel, détourages en pleine qualité, logo
apercu/               aperçus autonomes et captures d'écran
```

## Prochaines améliorations possibles

1. **Vraies photos des plats** (une séance d'une demi-journée, fond neutre) pour remplacer les photos de banque d'images et compléter les plats sans photo : c'est ce qui donnera le plus faim.
2. **Commande à emporter en ligne** (formulaire simple ou module de commande) pour ne plus dépendre uniquement du téléphone et des commissions Uber Eats et Deliveroo.
3. **Fiche Google à jour et avis visibles** : relier les vrais avis, ajouter les horaires des jours fériés, et suivre les appels et clics vers Uber Eats et Deliveroo avec un outil de mesure sans cookie.
