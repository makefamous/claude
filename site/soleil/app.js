/* Version A « La course du soleil » : le soleil se place à l'heure réelle de Montluel,
   le ciel change de couleur, et on peut le faire glisser pour voir une autre heure. */
(function () {
  "use strict";
  var R = window.RDS;
  if (!R) return;
  var NS = "http://www.w3.org/2000/svg";
  var ARC = { cx: 200, cy: 222, rx: 178, ry: 186, t0: 540, t1: 1440 };
  var haut = document.getElementById("haut");
  var zone = document.querySelector(".arc-zone");
  var svg = document.querySelector(".arc");
  var pos = document.querySelector(".soleil-pos");
  var bandes = document.querySelector(".bandes");
  var input = document.getElementById("curseur-heure");
  var titre = document.getElementById("etat-titre");
  var detail = document.getElementById("etat-detail");
  var astuce = document.getElementById("astuce-txt");
  var retour = document.getElementById("retour");
  var ici = R.paris();
  var apercu = false;

  function pt(t, dr) {
    dr = dr || 0;
    var th = Math.PI * (1 - (t - ARC.t0) / (ARC.t1 - ARC.t0));
    return [ARC.cx + (ARC.rx + dr) * Math.cos(th), ARC.cy - (ARC.ry + dr) * Math.sin(th), Math.sin(th)];
  }
  function arcD(a, b, dr) {
    dr = dr || 0;
    var p1 = pt(a, dr), p2 = pt(b, dr);
    return "M" + p1[0].toFixed(2) + " " + p1[1].toFixed(2) + "A" + (ARC.rx + dr) + " " + (ARC.ry + dr) + " 0 0 1 " + p2[0].toFixed(2) + " " + p2[1].toFixed(2);
  }
  function phase(t) {
    if (t < 360 || t >= 1350) return "nuit";
    if (t < 660) return "matin";
    if (t < 840) return "midi";
    if (t < 1080) return "aprem";
    if (t < 1260) return "soir";
    return "crepuscule";
  }

  /* Bandes de service du jour (le dimanche n'a qu'un service, le lundi aucun) */
  function dessinerBandes(jour) {
    if (!bandes) return;
    while (bandes.firstChild) bandes.removeChild(bandes.firstChild);
    R.H[jour].forEach(function (pl, i) {
      var b = document.createElementNS(NS, "path");
      b.setAttribute("class", "bande");
      b.setAttribute("d", arcD(pl[0], Math.min(pl[1], ARC.t1)));
      bandes.appendChild(b);
      var id = "lab-j" + i;
      var tr = document.createElementNS(NS, "path");
      tr.setAttribute("id", id);
      tr.setAttribute("class", "lab-trace");
      tr.setAttribute("d", arcD(Math.max(pl[0] - 40, ARC.t0), Math.min(pl[1] + 40, ARC.t1), 17));
      bandes.appendChild(tr);
      var tx = document.createElementNS(NS, "text");
      tx.setAttribute("class", "lab");
      var tp = document.createElementNS(NS, "textPath");
      tp.setAttribute("href", "#" + id);
      tp.setAttribute("startOffset", "50%");
      tp.setAttribute("text-anchor", "middle");
      tp.textContent = R.fmt(pl[0]) + " – " + R.fmt(pl[1]);
      tx.appendChild(tp);
      bandes.appendChild(tx);
    });
  }

  function placer(t, enApercu) {
    var x, y, alt;
    if (t >= ARC.t0) {
      var p = pt(Math.min(t, ARC.t1));
      x = p[0]; y = p[1]; alt = Math.max(0, p[2]);
    } else {
      /* Avant 9h : le soleil se lève derrière l'horizon, à gauche */
      var g = pt(ARC.t0);
      x = g[0]; y = ARC.cy + 46 * (1 - Math.max(0, (t - 360) / 180)); alt = 0;
    }
    pos.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")");
    haut.setAttribute("data-phase", phase(t));
    /* La typo s'élargit et s'épaissit quand le soleil monte */
    titre.style.setProperty("--wdth", Math.round(62 + alt * 58) + "%");
    titre.style.setProperty("--wght", Math.round(720 + alt * 180));

    var e = R.etat(ici.jour, t);
    var ph = R.phrase(e);
    if (enApercu) {
      titre.textContent = e.ouvert ? "Ouvert" : "Fermé";
      detail.textContent = "à " + R.fmt(t) + " · " + (e.ouvert ? "jusqu'à " + R.fmt(e.fin) : (e.prochain ? "ouvre " + R.quand(e.prochain) : ""));
    } else {
      titre.textContent = ph.titre;
      detail.textContent = ph.detail;
    }
    input.setAttribute("aria-valuetext", R.fmt(t) + ", " + (e.ouvert ? "ouvert" : "fermé"));
  }

  function maintenant() {
    ici = R.paris();
    apercu = false;
    retour.hidden = true;
    astuce.textContent = "Faites glisser le soleil pour voir une autre heure";
    input.value = Math.max(ARC.t0, Math.min(ARC.t1, ici.min));
    placer(ici.min, false);
  }

  function versApercu(t) {
    t = Math.max(ARC.t0, Math.min(ARC.t1 - 5, Math.round(t / 5) * 5));
    apercu = true;
    retour.hidden = false;
    astuce.textContent = "Aperçu pour aujourd'hui, " + R.JOURS[ici.jour];
    input.value = t;
    placer(t, true);
  }

  /* Glisser le soleil (souris, doigt) : on ne bloque pas le défilement vertical */
  function tDepuis(ev) {
    var r = svg.getBoundingClientRect();
    var x = (ev.clientX - r.left) / r.width * 400;
    var c = Math.max(-1, Math.min(1, (x - ARC.cx) / ARC.rx));
    var th = Math.acos(c);
    return ARC.t0 + (1 - th / Math.PI) * (ARC.t1 - ARC.t0);
  }
  var actif = false;
  zone.addEventListener("pointerdown", function (ev) {
    if (ev.button > 0) return;
    actif = true;
    zone.classList.add("glisse");
    try { zone.setPointerCapture(ev.pointerId); } catch (e) {}
    versApercu(tDepuis(ev));
  });
  zone.addEventListener("pointermove", function (ev) { if (actif) versApercu(tDepuis(ev)); });
  function fin() { actif = false; zone.classList.remove("glisse"); }
  zone.addEventListener("pointerup", fin);
  zone.addEventListener("pointercancel", fin);

  /* Clavier et lecteurs d'écran : le curseur natif pilote le soleil */
  input.addEventListener("input", function () { versApercu(+input.value); });
  input.addEventListener("focus", function () { zone.classList.add("focus"); });
  input.addEventListener("blur", function () { zone.classList.remove("focus"); });
  retour.addEventListener("click", maintenant);

  /* Repère « maintenant » sur la ligne du jour */
  function repereSemaine() {
    var p = R.paris();
    var li = document.querySelector('.jours li[data-jour="' + p.jour + '"] .j-piste');
    if (li) {
      var v = (p.min - 540) / 900 * 100;
      li.style.setProperty("--now", Math.max(0, Math.min(100, v)) + "%");
      li.querySelector(".j-maint").style.opacity = v < 0 || v > 100 ? 0 : 1;
    }
  }

  /* Lever du soleil à l'ouverture de la page */
  dessinerBandes(ici.jour);
  if (!R.reduit && ici.min > ARC.t0) {
    var debut = null, cible = Math.min(ici.min, ARC.t1);
    var anim = function (ts) {
      if (apercu) return;
      if (!debut) debut = ts;
      var k = Math.min(1, (ts - debut) / 1300);
      var e = 1 - Math.pow(1 - k, 3);
      placer(ARC.t0 + (cible - ARC.t0) * e, false);
      if (k < 1) requestAnimationFrame(anim); else maintenant();
    };
    placer(ARC.t0, false);
    requestAnimationFrame(anim);
  } else {
    maintenant();
  }
  repereSemaine();
  setInterval(function () { if (!apercu) maintenant(); repereSemaine(); }, 30000);

  /* Pizzas : la taille choisie donne le prix de toutes les recettes */
  var tailles = document.querySelectorAll('.tailles input[name="taille"]');
  Array.prototype.forEach.call(tailles, function (r) {
    r.addEventListener("change", function () {
      document.getElementById("taille-txt").textContent = r.parentNode.querySelector(".t-cm").textContent;
      document.getElementById("taille-prix").textContent = r.value + "\u00a0€";
    });
  });

  /* Catégorie en cours dans la barre de navigation de la carte */
  var liens = {};
  Array.prototype.forEach.call(document.querySelectorAll(".cats a"), function (a) { liens[a.getAttribute("href").slice(1)] = a; });
  var barreCats = document.querySelector(".cats ul");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        var a = liens[x.target.id];
        if (!a) return;
        Object.keys(liens).forEach(function (k) { liens[k].removeAttribute("aria-current"); });
        a.setAttribute("aria-current", "true");
        barreCats.scrollTo({ left: a.offsetLeft - 16, behavior: R.reduit ? "auto" : "smooth" });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    document.querySelectorAll(".cat").forEach(function (s) { io.observe(s); });
  }

  R.barreActions(".barre-bas", ".sol-actions");
})();
