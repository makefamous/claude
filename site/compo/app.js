/* Version B « La compo du jour » : statut en direct façon score télé,
   compos par catégorie sur le terrain, fiche joueur pour chaque plat. */
(function () {
  "use strict";
  var R = window.RDS;
  if (!R) return;
  var data = JSON.parse(document.getElementById("compos-data").textContent);
  var bug = document.getElementById("bug");
  var ordi = window.matchMedia("(min-width: 900px)");

  /* ---------- Statut : vocabulaire du match, mot clair en premier ---------- */
  function deux(n) { return (n < 10 ? "0" : "") + n; }
  function statut() {
    var p = R.paris(), e = R.etat(p.jour, p.min), l2;
    document.getElementById("bug-heure").textContent = deux(Math.floor(p.min / 60)) + ":" + deux(p.min % 60);
    document.getElementById("bug-etat").textContent = e.ouvert ? "Ouvert" : "Fermé";
    bug.classList.toggle("ferme", !e.ouvert);
    if (e.ouvert) {
      l2 = (e.nbServices === 1 ? "Match du soir" : (e.service === 0 ? "1re mi-temps" : "2e mi-temps")) +
        " · jusqu'à " + R.fmt(e.fin) + (e.reste <= 45 ? " · plus que " + R.duree(e.reste) : "");
    } else {
      var q = R.quand(e.prochain);
      l2 = { avant: "Avant-match · coup d'envoi " + q, pause: "Mi-temps · reprise " + q,
        apres: "Fin du match · reprise " + q, relache: "Relâche · reprise " + q }[e.phase] || ("Ouvre " + q);
    }
    document.getElementById("bug-mt").textContent = l2;
  }
  statut();
  setInterval(statut, 20000);

  /* ---------- Formations ---------- */
  function formation(n) {
    var lignes, ys, xs, pos = [];
    if (ordi.matches) {
      lignes = { 1: [1], 2: [2], 3: [3], 4: [4], 5: [3, 2], 6: [3, 3], 7: [4, 3] }[n] || [4, 3];
      ys = lignes.length === 1 ? [50] : [29, 73];
      xs = { 1: [50], 2: [33, 67], 3: [22, 50, 78], 4: [13, 37.5, 62.5, 87] };
    } else {
      lignes = { 1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [3, 2], 6: [3, 3], 7: [3, 3, 1] }[n] || [3, 3, 1];
      ys = { 1: [50], 2: [29, 72], 3: [17, 48, 78] }[lignes.length];
      xs = { 1: [50], 2: [29, 71], 3: [17, 50, 83] };
    }
    lignes.forEach(function (k, li) {
      xs[k].forEach(function (x, i) { pos.push([x, ys[li] - (!ordi.matches && k === 3 && i === 1 ? 4 : 0)]); });
    });
    return pos;
  }

  function maillot(num) {
    return '<svg class="maillot" viewBox="0 0 100 92" aria-hidden="true"><path d="M30 4 L12 12 L2 34 L18 42 L22 34 L22 88 L78 88 L78 34 L82 42 L98 34 L88 12 L70 4 Q50 18 30 4Z"/><text x="50" y="68" text-anchor="middle">' + num + "</text></svg>";
  }
  function visuel(j, sizes, prio) {
    if (!j.img) return '<span class="j-img j-sans">' + maillot(j.num) + "</span>";
    return '<picture class="j-img' + (j.img.rond ? " rond" : "") + '"><source type="image/avif" srcset="' + j.img.avif + '" sizes="' + sizes + '"><img src="' + j.img.src + '" srcset="' + j.img.webp + '" sizes="' + sizes + '" width="' + j.img.w + '" height="' + j.img.h + '" alt=""' + (prio ? "" : ' loading="lazy"') + ' decoding="async"></picture>';
  }
  function echap(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var ul = document.getElementById("joueurs");
  var courant = 0;
  function afficher(i, anim) {
    var c = data[i], pos = formation(c.joueurs.length);
    courant = i;
    ul.setAttribute("aria-label", c.titre);
    ul.innerHTML = c.joueurs.map(function (j, k) {
      return '<li class="joueur" style="--x:' + pos[k][0] + "%;--y:" + pos[k][1] + "%;--i:" + k + (anim ? "" : ";animation:none") + '">' +
        '<button type="button" class="j-btn" data-i="' + k + '" aria-haspopup="dialog">' + visuel(j, "(min-width: 900px) 150px, 24vw", true) +
        '<span class="j-num">' + echap(j.num) + "<small>€</small></span>" +
        '<span class="j-nom">' + echap(j.nom) + "</span></button></li>";
    }).join("");
  }
  /* Le terrain livré par le serveur est déjà juste sur mobile ; on recalcule pour l'ordinateur */
  if (ordi.matches) afficher(0, false);
  ordi.addEventListener && ordi.addEventListener("change", function () { afficher(courant, false); });

  /* ---------- Onglets (clavier : flèches, Début, Fin) ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.onglets [role="tab"]'));
  function choisir(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute("aria-selected", on ? "true" : "false");
      x.tabIndex = on ? 0 : -1;
    });
    document.getElementById("terrain").setAttribute("aria-labelledby", t.id);
    if (focus) t.focus();
    t.scrollIntoView({ block: "nearest", inline: "nearest", behavior: R.reduit ? "auto" : "smooth" });
    afficher(+t.getAttribute("data-compo"), !R.reduit);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { choisir(t, false); });
    t.addEventListener("keydown", function (ev) {
      var k = ev.key, n = null;
      if (k === "ArrowRight") n = tabs[(i + 1) % tabs.length];
      else if (k === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (k === "Home") n = tabs[0];
      else if (k === "End") n = tabs[tabs.length - 1];
      if (n) { ev.preventDefault(); choisir(n, true); }
    });
  });

  /* ---------- Fiche joueur ---------- */
  var fiche = document.getElementById("fiche");
  var aide = document.querySelector(".terrain-astuce");
  ul.addEventListener("click", function (ev) {
    var b = ev.target.closest(".j-btn");
    if (!b) return;
    var j = data[courant].joueurs[+b.getAttribute("data-i")];
    document.getElementById("fiche-num").innerHTML = echap(j.num) + "<small>€</small>";
    document.getElementById("fiche-visuel").innerHTML = j.img ? visuel(j, "(min-width: 700px) 300px, 60vw", true) : maillot(j.num);
    document.getElementById("fiche-cat").textContent = j.cat;
    document.getElementById("fiche-nom").textContent = j.nom;
    document.getElementById("fiche-desc").textContent = [j.qte, j.desc].filter(Boolean).join(" · ");
    document.getElementById("fiche-prix").innerHTML = j.prix.map(function (p) {
      return "<li>" + (p[0] ? "<small>" + echap(p[0]) + "</small>" : "") + echap(p[1]) + "\u00a0€</li>";
    }).join("");
    var ac = document.getElementById("fiche-ac");
    if (j.ac) { ac.innerHTML = "<b>À confirmer</b> " + echap(j.ac); ac.hidden = false; } else { ac.hidden = true; }
    document.getElementById("fiche-lien").setAttribute("href", "#" + j.cat_id);
    if (aide) aide.hidden = true;
    if (fiche.showModal) fiche.showModal(); else fiche.setAttribute("open", "");
  });
  function fermer() { if (fiche.close) fiche.close(); else fiche.removeAttribute("open"); }
  document.getElementById("fiche-fermer").addEventListener("click", fermer);
  document.getElementById("fiche-lien").addEventListener("click", fermer);
  fiche.addEventListener("click", function (ev) { if (ev.target === fiche) fermer(); });

  /* ---------- Pizzas : tableau des tailles ---------- */
  var tts = document.querySelectorAll(".tt");
  Array.prototype.forEach.call(tts, function (b) {
    b.addEventListener("click", function () {
      Array.prototype.forEach.call(tts, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      document.getElementById("tt-taille").textContent = b.getAttribute("data-taille");
      document.getElementById("tt-prix").textContent = b.getAttribute("data-prix");
    });
  });

  /* ---------- Catégorie en cours dans la carte ---------- */
  var liens = {};
  Array.prototype.forEach.call(document.querySelectorAll(".cats a"), function (a) { liens[a.getAttribute("href").slice(1)] = a; });
  var barreCats = document.querySelector(".cats ul");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting || !liens[x.target.id]) return;
        Object.keys(liens).forEach(function (k) { liens[k].removeAttribute("aria-current"); });
        var a = liens[x.target.id];
        a.setAttribute("aria-current", "true");
        barreCats.scrollTo({ left: a.offsetLeft - 16, behavior: R.reduit ? "auto" : "smooth" });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    document.querySelectorAll(".ligne-equipe").forEach(function (s) { io.observe(s); });
  }

  R.barreActions(".barre-bas", ".stade .actions");
})();
