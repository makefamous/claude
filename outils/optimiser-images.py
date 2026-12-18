#!/usr/bin/env python3
"""Prépare les photos du site Rayon de Soleil.

Pour chaque photo listée dans PHOTOS, produit dans site/assets/img/ :
  - <nom>-<largeur réelle>.avif  (format le plus léger, lu par les navigateurs récents)
  - <nom>-<largeur réelle>.webp  (format de secours)
aux largeurs demandées (jamais plus grand que l'original : pas d'agrandissement flou).

Usage (depuis la racine du projet) :
    python3 outils/optimiser-images.py

Pour remplacer une photo : déposez la nouvelle image (jpg, png ou webp)
dans sources/photos/ avec le même nom (ex. tacos.jpg), puis relancez le script.
Une photo nette de 1600 px de large ou plus donne le meilleur résultat.
Besoin : Python 3 et Pillow (pip install pillow).
"""
from pathlib import Path
from PIL import Image, ImageOps

RACINE = Path(__file__).resolve().parent.parent
SOURCES = RACINE / "sources" / "photos"
SORTIE = RACINE / "site" / "assets" / "img"

# nom de fichier source (sans extension) -> largeurs produites
PHOTOS = {
    # Haut de page : bandeau des 4 photos
    "tacos": [360, 640],
    "pz_royale": [360, 640],
    "burger": [360, 640],
    "menu_burger": [360, 640],
    # Carte
    "menu_tacos": [240, 480],
    "galette": [240, 480],
    "roule": [240, 480],
    "sandwich": [240, 480],
    "pz_orientale": [360, 640],
    "pz_boisee": [360, 640],
    "maxi": [360, 640],
    "crunch": [360, 640],
    "frites": [360, 640],
    "assiette": [360, 640],
    "couscous": [360, 760],
    "kids": [360, 740],
    "tiramisu": [360, 550],
}

QUALITE_AVIF = 52
QUALITE_WEBP = 74


def trouver_source(nom: str) -> Path:
    for ext in (".jpg", ".jpeg", ".png", ".webp", ".JPG", ".JPEG", ".PNG"):
        p = SOURCES / f"{nom}{ext}"
        if p.exists():
            return p
    raise FileNotFoundError(f"Photo introuvable : {SOURCES}/{nom}.(jpg|png|webp)")


def main() -> None:
    SORTIE.mkdir(parents=True, exist_ok=True)
    total = 0
    for nom, largeurs in PHOTOS.items():
        src = trouver_source(nom)
        im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
        faites = []
        for w in largeurs:
            w_eff = min(w, im.width)
            if w_eff in faites:
                continue
            faites.append(w_eff)
            h_eff = round(im.height * w_eff / im.width)
            r = im if w_eff == im.width else im.resize((w_eff, h_eff), Image.LANCZOS)
            for ext, opts in (
                ("avif", {"quality": QUALITE_AVIF, "speed": 4}),
                ("webp", {"quality": QUALITE_WEBP, "method": 6}),
            ):
                dest = SORTIE / f"{nom}-{w_eff}.{ext}"
                r.save(dest, ext.upper(), **opts)
                total += dest.stat().st_size
        print(f"{nom:<14} {im.width}×{im.height}  ->  {', '.join(map(str, faites))} px (hauteur {round(im.height * faites[-1] / im.width)})")
    print(f"Total : {total / 1024:.0f} Ko dans {SORTIE.relative_to(RACINE)}")


if __name__ == "__main__":
    main()
