# Rayon de Soleil · les choix de design

Trois directions, une seule carte. Chaque choix est expliqué en une phrase, pour pouvoir le présenter au restaurant.
Référence de la proposition des directions : seed:c9eee8043405c25c.

## Ce qui est commun aux trois

- **Le statut ouvert/fermé est l'élément le plus visible** : c'est la première question qu'on se pose devant un fast-food, avant même le prix.
- **Appeler, Uber Eats et Deliveroo tiennent dans le premier écran du téléphone** : le site sert à commander, pas à être visité.
- **Le numéro de téléphone est écrit en entier sur le bouton** : on peut le lire à voix haute ou l'appeler depuis un ordinateur.
- **Uber Eats et Deliveroo gardent leurs couleurs** (vert, turquoise) : on les reconnaît sans lire.
- **Les plats sont détourés** (fond enlevé) : ils deviennent des objets qu'on peut poser n'importe où, au lieu de vignettes carrées toutes pareilles.
- **Chaque catégorie de la carte a sa propre mise en page** (pizzas par taille, burgers alignés, menus en grand prix) : une carte où tout se ressemble se lit mal.
- **Atkinson Hyperlegible pour les textes** : une police dessinée pour les personnes malvoyantes, lisible même en petit au soleil.
- **Les repères « À confirmer » sont visibles sur le site de travail et disparaissent avec `?propre`** : rien n'est inventé, et le restaurant voit exactement ce qu'il doit valider.
- **Pas de cookies, pas de traceurs, pas de bibliothèque externe** : la page s'affiche vite même en 4G faible et il n'y a pas de bandeau de consentement.

## A · La course du soleil

L'idée : le nom du restaurant devient l'interface.

- **Le ciel change de couleur selon l'heure à Montluel** (abricot le matin, jaune d'or à midi, orange l'après-midi, rouge le soir, presque noir la nuit) : le site a l'air vivant à chaque visite.
- **Les deux services sont dessinés sur la course du soleil** : on comprend « 11h–14h et 18h–22h30 » sans lire un tableau.
- **On peut faire glisser le soleil** (ou utiliser les flèches du clavier) pour savoir si ce sera ouvert à 21h : c'est l'interaction qu'on retient et qu'on montre à quelqu'un.
- **Après la fermeture, le soleil devient une lune** : un détail qui fait sourire au lieu d'un simple « Fermé ».
- **Le mot OUVERT s'élargit et s'épaissit quand le soleil monte** (police variable Anybody) : le titre lui-même réagit à l'heure.
- **Les plats sont posés sur l'horizon avec leur prix de départ** : en une ligne, on sait ce qu'on mange et combien ça coûte.
- **Brun torréfié, jaune soleil, rouge tomate** : les couleurs du logo et de la cuisine, pas celles d'un modèle.

## B · La compo du jour

L'idée : la culture foot que partagent les clients d'un fast-food de quartier.

- **Les plats sont alignés sur un terrain de nuit comme une équipe** : la carte devient un jeu qu'on a envie de parcourir onglet par onglet.
- **Les prix sont des numéros de maillot** : ils sont énormes, donc impossibles à rater.
- **Le statut est un score en direct** (« 2e mi-temps · jusqu'à 22h30 », « Mi-temps · reprise à 18h ») : l'information est la même, le ton est celui du quartier.
- **Toucher un plat ouvre sa fiche de joueur** (prix, composition, bouton d'appel) : on ne quitte jamais la page pour en savoir plus.
- **La carte complète est une feuille de match sur papier** : après l'ambiance du terrain, une lecture calme et claire.
- **Big Shoulders pour les titres** : une police de stade, étroite et haute, qui tient beaucoup de mots sur un téléphone.

## C · La borne chromée

L'idée : les lettres chromées du logo, prolongées en machine.

- **Le site est une borne de commande en chrome brossé** : il reprend directement la matière du logo.
- **Un voyant vert ou rouge indique l'ouverture** : on le comprend de loin, comme sur une vraie machine.
- **Un écran à points lumineux fait défiler les plats** (police Doto), avec pause et flèches : c'est la vitrine qui tourne, sans vidéo lourde.
- **Le gros bouton rouge rond, c'est Appeler** : l'action principale a la forme qu'on a envie d'enfoncer.
- **Les prix sont alignés sur des pointillés dans des écrans noirs** : lisibles comme un menu de caisse.
- **Les burgers sont rangés dans des casiers de distributeur**, et les plats orientaux sont signalés par un bandeau « Sur commande » rayé : chaque catégorie a son module.

## Accessibilité vérifiée

Contrastes WCAG AA sur toutes les paires texte/fond, navigation au clavier sur chaque interaction (soleil, onglets, fiches, carrousel, tailles de pizza), mouvement réduit respecté, carrousel en pause possible, boutons, onglets et puces d'au moins 44 px de haut pour le pouce.
