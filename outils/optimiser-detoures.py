#!/usr/bin/env python3
"""Prépare les photos détourées (fond transparent) des 3 sites.

Sources : sources/detoures/<nom>.webp (PNG/WebP avec transparence).
Sortie  : site/assets/cut/<nom>-<largeur>.avif et .webp, à 2 largeurs,
jamais agrandies. Le fichier JSON site/assets/cut/tailles.json donne
les dimensions réelles (pour les attributs width/height, sans saut de page).

Les détourages viennent d'Adobe (Photoshop API, via le connecteur Adobe)
et de rembg (modèle isnet-general-use) pour les autres ; les pizzas sont
découpées en disque. Pour ajouter un plat : déposez un PNG transparent
dans sources/detoures/ puis relancez :
    python3 outils/optimiser-detoures.py
"""
import json
from pathlib import Path
from PIL import Image

RACINE = Path(__file__).resolve().parent.parent
SOURCES = RACINE / "sources" / "detoures"
SORTIE = RACINE / "site" / "assets" / "cut"
LARGEURS = [280, 560]


def main() -> None:
    SORTIE.mkdir(parents=True, exist_ok=True)
    tailles = {}
    total = 0
    for src in sorted(SOURCES.glob("*.webp")) + sorted(SOURCES.glob("*.png")):
        nom = src.stem
        im = Image.open(src).convert("RGBA")
        faites = []
        for w in LARGEURS:
            lw = min(w, im.width)
            if lw in faites:
                continue
            faites.append(lw)
            lh = round(im.height * lw / im.width)
            r = im.resize((lw, lh), Image.LANCZOS)
            r.save(SORTIE / f"{nom}-{lw}.avif", quality=58, speed=6)
            r.save(SORTIE / f"{nom}-{lw}.webp", quality=80, method=5)
            total += (SORTIE / f"{nom}-{lw}.avif").stat().st_size + (SORTIE / f"{nom}-{lw}.webp").stat().st_size
        tailles[nom] = {"w": im.width, "h": im.height, "largeurs": faites}
    (SORTIE / "tailles.json").write_text(json.dumps(tailles, ensure_ascii=False, indent=1))
    print(f"{len(tailles)} détourages, {total // 1024} Ko au total")


if __name__ == "__main__":
    main()
