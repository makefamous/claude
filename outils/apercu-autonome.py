#!/usr/bin/env python3
"""Fabrique un aperçu autonome (un seul fichier HTML) de chaque version.

Polices, photos, CSS et JavaScript sont intégrés au fichier : on peut l'ouvrir
sans serveur, l'envoyer par message ou le joindre à un e-mail.
Seul le format WebP est gardé (le plus compatible), à la plus grande largeur.

    python3 outils/apercu-autonome.py   ->  apercu/version-a-soleil.html, etc.
"""
import base64
import json
import mimetypes
import re
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
SITE = RACINE / "site"
SORTIE = RACINE / "apercu"
VERSIONS = {"soleil": "version-a-soleil", "compo": "version-b-compo", "borne": "version-c-borne"}
TYPES = {".woff2": "font/woff2", ".webp": "image/webp", ".avif": "image/avif",
         ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".jpg": "image/jpeg"}
cache = {}


def data_uri(chemin: Path) -> str:
    if chemin not in cache:
        mime = TYPES.get(chemin.suffix) or mimetypes.guess_type(chemin.name)[0] or "application/octet-stream"
        cache[chemin] = f"data:{mime};base64," + base64.b64encode(chemin.read_bytes()).decode()
    return cache[chemin]


def plus_grand(srcset: str) -> str:
    """Dans un srcset, garde l'URL de la plus grande largeur."""
    meilleur, largeur = None, -1
    for morceau in srcset.split(","):
        parts = morceau.strip().split()
        if not parts:
            continue
        w = int(parts[1][:-1]) if len(parts) > 1 and parts[1].endswith("w") else 0
        if w > largeur:
            meilleur, largeur = parts[0], w
    return meilleur


def autonome(version: str) -> str:
    dossier = SITE / version
    html = (dossier / "index.html").read_text(encoding="utf-8")

    def resoudre(url: str) -> Path:
        return (dossier / url).resolve()

    # 1. on retire les sources AVIF et les préchargements (inutiles une fois intégrés)
    html = re.sub(r'<source[^>]*type="image/avif"[^>]*>', "", html)
    html = re.sub(r'<link[^>]*rel="preload"[^>]*>', "", html)

    # 2. srcset WebP -> une seule image intégrée
    def srcset(m):
        url = plus_grand(m.group(1))
        return f'srcset="{data_uri(resoudre(url))}"'
    html = re.sub(r'srcset="([^"]*\.(?:webp|png|jpg)[^"]*)"', srcset, html)

    def src(m):
        url = m.group(2)
        if url.startswith(("data:", "http", "#", "tel:", "mailto:")):
            return m.group(0)
        p = resoudre(url)
        return f'{m.group(1)}="{data_uri(p)}"' if p.exists() else m.group(0)
    html = re.sub(r'(src)="([^"]+\.(?:webp|png|jpg|svg))"', src, html)
    html = re.sub(r'(href)="([^"]+\.(?:ico|png))"', src, html)

    # 2 bis. données JSON des compositions (version B) : leurs photos sont insérées par le script.
    # Chaque image n'est intégrée qu'une fois, dans un dictionnaire, puis substituée avant app.js.
    m = re.search(r'(<script type="application/json" id="compos-data">)(.*?)(</script>)', html, re.S)
    if m:
        donnees = json.loads(m.group(2))
        images = {}
        for compo in donnees:
            for j in compo.get("joueurs", []):
                img = j.get("img")
                if img:
                    url = plus_grand(img["webp"])
                    images[url] = data_uri(resoudre(url))
                    img.update(avif="", webp=url, src=url)
        texte = json.dumps(donnees, ensure_ascii=False).replace("</", "<\\/")
        html = html[:m.start(2)] + texte + html[m.end(2):]
        dico = json.dumps(images).replace("</", "<\\/")
        substitution = ('<script>(function(){var M=' + dico + ';var el=document.getElementById("compos-data");'
                        'var t=el.textContent;for(var k in M)t=t.split(k).join(M[k]);el.textContent=t;})();</script>\n')
        html = html.replace('<script src="../assets/js/commun.js"', substitution + '<script src="../assets/js/commun.js"', 1)
        html = re.sub(r'<source type="image/avif" srcset=""[^>]*>', "", html)

    # 3. CSS intégré (polices et images en data URI)
    def css(m):
        chemin = resoudre(m.group(1))
        texte = chemin.read_text(encoding="utf-8")
        texte = re.sub(r"url\(([^)\"']+)\)",
                       lambda u: f"url({data_uri((chemin.parent / u.group(1)).resolve())})", texte)
        return f"<style>\n{texte}\n</style>"
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)"[^>]*>', css, html)

    # 4. JavaScript intégré
    def js(m):
        texte = resoudre(m.group(1)).read_text(encoding="utf-8")
        return f"<script>\n{texte.replace('</script', '<\\/script')}\n</script>"
    html = re.sub(r'<script(?: defer)? src="([^"]+)"(?: defer)?></script>', js, html)

    # 5. liens internes vers les mentions légales : vers le vrai site
    html = html.replace('href="mentions-legales.html"', f'href="../site/{version}/mentions-legales.html"')
    html = html.replace('href="../"', 'href="../site/index.html"')

    restes = re.findall(r'(?:src|srcset)="(\.\./[^"]+)"', html) + re.findall(r'url\((\.\./[^)]+)\)', html)
    if restes:
        raise SystemExit(f"{version} : références non intégrées : {sorted(set(restes))[:8]}")
    return html


SORTIE.mkdir(exist_ok=True)
for version, nom in VERSIONS.items():
    contenu = autonome(version)
    cible = SORTIE / f"{nom}.html"
    cible.write_text(contenu, encoding="utf-8")
    print(f"{cible.relative_to(RACINE)} : {len(contenu.encode()) / 1024:.0f} Ko")
