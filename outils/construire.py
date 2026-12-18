#!/usr/bin/env python3
"""Construit les 3 versions du site Rayon de Soleil à partir d'une seule carte.

    python3 outils/construire.py

Entrées : outils/carte.json (contenus), outils/gabarits/*.j2 (structure HTML),
          site/assets/cut/tailles.json (dimensions des photos détourées).
Sorties : site/<version>/index.html et mentions-legales.html pour
          soleil, compo et borne ; site/assets/js/commun.js (horaires).
Le style (style.css) et l'interactivité (app.js) de chaque version sont
écrits à la main dans site/<version>/.
Besoin : Python 3 et Jinja2 (pip install jinja2).
"""
import json
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape

RACINE = Path(__file__).resolve().parent.parent
OUTILS = RACINE / "outils"
SITE = RACINE / "site"

VERSIONS = {
    "soleil": "La course du soleil",
    "compo": "La compo du jour",
    "borne": "La borne chromée",
}


def minutes(hhmm: str) -> int:
    h, m = hhmm.split(":")
    return int(h) * 60 + int(m)


def fmt_heure(hhmm: str) -> str:
    h, m = hhmm.split(":")
    return f"{int(h)}h{m if m != '00' else ''}"


def euros(p: str) -> str:
    return f"{p}\u00a0€"


def plages_txt(plages) -> str:
    if not plages:
        return "Fermé"
    return " et ".join(f"{fmt_heure(a)}–{fmt_heure(b)}" for a, b in plages)


# Géométrie de l'arc du soleil (version « soleil ») : 9h à gauche, minuit à droite
ARC = {"cx": 200, "cy": 222, "rx": 178, "ry": 186, "t0": 540, "t1": 1440}


def arc_pt(t: float, dr: float = 0):
    import math
    a = ARC
    th = math.pi * (1 - (t - a["t0"]) / (a["t1"] - a["t0"]))
    return round(a["cx"] + (a["rx"] + dr) * math.cos(th), 2), round(a["cy"] - (a["ry"] + dr) * math.sin(th), 2)


def arc_d(t1: float, t2: float, dr: float = 0) -> str:
    x1, y1 = arc_pt(t1, dr)
    x2, y2 = arc_pt(t2, dr)
    return f"M{x1} {y1}A{ARC['rx'] + dr} {ARC['ry'] + dr} 0 0 1 {x2} {y2}"


def tous_les_articles(d: dict) -> dict:
    """Nom -> article (avec la catégorie), pour composer les « équipes » de la version compo."""
    out = {}
    for c in d["categories"]:
        lots = list(c.get("articles", [])) + list(c.get("snacks", []))
        for g in c.get("groupes", []):
            lots += [dict(a, ac=a.get("ac") or g.get("ac")) for a in g["articles"]]
        if "partage" in c:
            p = c["partage"]
            lots.append({"nom": p["nom"], "prix": [["", p["prix"]]], "desc": p["desc"], "photo": p["photo"]})
        for a in lots:
            out[a["nom"]] = dict(a, cat=c["titre"], cat_id=c["id"])
        for b in c.get("bases", []):
            for nom, desc, ph in b["recettes"]:
                cle = f"Pizza {nom}" if f"Pizza {nom}" not in out else f"Pizza {nom} ({b['nom'].lower()})"
                out[cle] = {"nom": nom, "prix": [[t, p] for t, p in c["tailles"]], "desc": f"{b['nom']} : {desc}",
                            "photo": ph, "cat": c["titre"], "cat_id": c["id"], "ac": c["tailles_ac"]}
    return out


COMPOS = [
    ("type", "Équipe type", ["Tacos", "Burger", "Pizza Royale", "Tenders", "Onion rings", "Frites maison", "Crunch Box"]),
    ("tacos", "Tacos & co", ["Tacos", "Galette", "Roulé", "Sandwich", "Menu tacos"]),
    ("pizzas", "Pizzas", ["Pizza Royale", "Pizza L'Orientale", "Pizza Boisée", "Pizza Margherita", "Pizza 4 fromages", "Pizza Végétarienne", "Pizza Forestière"]),
    ("burgers", "Burgers", ["Burger", "Maxi Burger", "Chicken", "Fish", "Bouchées", "Nuggets"]),
    ("salades", "Salades", ["Niçoise", "Soleil", "L'assiette"]),
    ("orientaux", "Orientaux", ["Couscous", "Tajine aubergine", "Brick", "Tajine petit pois", "Tajine mhamar", "Tajine poulet"]),
    ("menus", "Menus", ["Menu tacos", "Menu burger", "Menu pizza", "Menu Kids"]),
    ("desserts", "Desserts", ["Tarte", "Tiramisu", "Café ou thé"]),
]


def compos(d: dict, tailles: dict) -> list:
    arts = tous_les_articles(d)
    res = []
    for cid, titre, noms in COMPOS:
        joueurs = []
        for n in noms:
            a = arts[n]
            ph = a.get("photo") or ""
            img = None
            if ph and ph in tailles:
                t = tailles[ph]
                img = {"avif": ", ".join(f"../assets/cut/{ph}-{w}.avif {w}w" for w in t["largeurs"]),
                       "webp": ", ".join(f"../assets/cut/{ph}-{w}.webp {w}w" for w in t["largeurs"]),
                       "src": f"../assets/cut/{ph}-{t['largeurs'][0]}.webp",
                       "w": t["largeurs"][-1], "h": round(t["h"] * t["largeurs"][-1] / t["w"]), "rond": ph.startswith("pz_")}
            nom = a["nom"] if not n.startswith("Pizza ") else ("Pizza" if cid == "type" else a["nom"])
            joueurs.append({"nom": nom, "num": a["prix"][0][1], "prix": a["prix"], "desc": a.get("desc", "") or "",
                            "qte": a.get("qte", ""), "cat": a["cat"], "cat_id": a["cat_id"], "ac": a.get("ac", "") or "", "img": img})
        res.append({"id": cid, "titre": titre, "joueurs": joueurs})
    return res


def formation(n: int) -> list:
    """Positions (x %, y %) des joueurs sur le terrain ; même calcul que site/compo/app.js."""
    lignes = {1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [3, 2], 6: [3, 3], 7: [3, 3, 1]}.get(n, [3, 3, 1])
    ys = {1: [50], 2: [29, 72], 3: [17, 48, 78]}[len(lignes)]
    xs = {1: [50], 2: [29, 71], 3: [17, 50, 83]}
    pos = []
    for li, k in enumerate(lignes):
        for i, x in enumerate(xs[k]):
            pos.append((x, ys[li] - (4 if k == 3 and i == 1 else 0)))
    return pos


def jsonld(d: dict) -> str:
    r = d["resto"]
    jours_en = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    spec = []
    for i, j in enumerate(d["horaires"]):
        for a, b in j["plages"]:
            spec.append({"@type": "OpeningHoursSpecification", "dayOfWeek": jours_en[i], "opens": a, "closes": b})
    data = {
        "@context": "https://schema.org",
        "@type": "FastFoodRestaurant",
        "name": r["nom"],
        "description": "Fast-food halal à Montluel : tacos, pizzas, burgers, sandwichs, salades et plats orientaux sur commande.",
        "telephone": "+33 9 84 52 56 67",
        "address": {"@type": "PostalAddress", "streetAddress": r["rue"], "postalCode": r["cp"],
                    "addressLocality": r["ville"], "addressRegion": r["departement"], "addressCountry": "FR"},
        "servesCuisine": ["Tacos", "Pizzas", "Burgers", "Halal", "Cuisine orientale"],
        "acceptsReservations": False,
        "paymentAccepted": "Carte bancaire, espèces",
        "hasMenu": "#carte",
        "sameAs": [r["liens"]["instagram"]],
        "openingHoursSpecification": spec,
    }
    return json.dumps(data, ensure_ascii=False, indent=1).replace("</", "<\\/")


def commun_js(d: dict) -> str:
    h = [[[minutes(a), minutes(b)] for a, b in j["plages"]] for j in d["horaires"]]
    gabarit = (OUTILS / "gabarits" / "commun.js").read_text(encoding="utf-8")
    return gabarit.replace("/*HORAIRES*/[]", json.dumps(h))


def main() -> None:
    d = json.loads((OUTILS / "carte.json").read_text(encoding="utf-8"))
    tailles = json.loads((SITE / "assets" / "cut" / "tailles.json").read_text(encoding="utf-8"))

    # Toutes les notes « à confirmer » rangées par clé, pour les gabarits et le README
    notes = {
        "tacos_sauce": d["categories"][0]["articles"][0]["ac"],
        "tailles_ac": d["categories"][1]["tailles_ac"],
        "paiement_ac": d["resto"]["paiement_ac"],
        "viandes_ac": d["viandes_ac"],
    }
    cats = {c["id"]: c for c in d["categories"]}

    env = Environment(loader=FileSystemLoader(OUTILS / "gabarits"), autoescape=select_autoescape(["j2", "html"]),
                      trim_blocks=True, lstrip_blocks=True)
    env.filters["euros"] = euros
    env.filters["heure"] = fmt_heure
    env.globals.update(d=d, r=d["resto"], cats=cats, tailles=tailles, notes=notes,
                       plages_txt=plages_txt, jsonld=jsonld(d), versions=VERSIONS,
                       arc_pt=arc_pt, arc_d=arc_d, minutes=minutes, ARC=ARC,
                       compos=compos(d, tailles), json=json, formation=formation)

    (SITE / "assets" / "js").mkdir(parents=True, exist_ok=True)
    (SITE / "assets" / "js" / "commun.js").write_text(commun_js(d), encoding="utf-8")

    for v, titre in VERSIONS.items():
        dossier = SITE / v
        dossier.mkdir(exist_ok=True)
        for page, sortie in (("index", "index.html"), ("mentions", "mentions-legales.html")):
            nom = f"{v}.html.j2" if page == "index" else "mentions.html.j2"
            html = env.get_template(nom).render(version=v, titre_version=titre, page=page)
            (dossier / sortie).write_text(html, encoding="utf-8")
    (SITE / "index.html").write_text(env.get_template("choix.html.j2").render(page="choix"), encoding="utf-8")
    print("Construit :", ", ".join(f"site/{v}/" for v in VERSIONS), "+ site/index.html")


if __name__ == "__main__":
    main()
