/* Rayon de Soleil — fonctions communes aux 3 versions.
   Fichier généré par outils/construire.py depuis outils/carte.json : ne pas modifier à la main.
   Les horaires sont en minutes depuis minuit, du lundi (0) au dimanche (6), heure de Montluel. */
(function () {
  "use strict";
  var H = [[], [[660, 840], [1080, 1350]], [[660, 840], [1080, 1350]], [[660, 840], [1080, 1350]], [[660, 840], [1080, 1350]], [[660, 840], [1080, 1350]], [[1080, 1320]]];
  var JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
  var EN = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
  var fmtParis;
  try {
    fmtParis = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Paris", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" });
  } catch (e) { fmtParis = null; }

  /* Jour (0 = lundi) et minute courants à Montluel, quel que soit le fuseau du téléphone */
  function paris(date) {
    date = date || new Date();
    if (fmtParis) {
      var p = {};
      fmtParis.formatToParts(date).forEach(function (x) { p[x.type] = x.value; });
      return { jour: EN[p.weekday], min: (parseInt(p.hour, 10) % 24) * 60 + parseInt(p.minute, 10) };
    }
    return { jour: (date.getDay() + 6) % 7, min: date.getHours() * 60 + date.getMinutes() };
  }

  /* État du restaurant pour un jour et une minute donnés */
  function etat(jour, min) {
    var pl = H[jour], i;
    for (i = 0; i < pl.length; i++) {
      if (min >= pl[i][0] && min < pl[i][1]) {
        return { ouvert: true, jour: jour, min: min, service: i, nbServices: pl.length, fin: pl[i][1], reste: pl[i][1] - min,
          phase: i === 0 ? "service1" : "service2" };
      }
    }
    var phase = !pl.length ? "relache" : (min < pl[0][0] ? "avant" : (min >= pl[pl.length - 1][1] ? "apres" : "pause"));
    for (var k = 0; k < 8; k++) {
      var j = (jour + k) % 7, l = H[j];
      for (i = 0; i < l.length; i++) {
        if (k > 0 || l[i][0] > min) {
          return { ouvert: false, jour: jour, min: min, phase: phase,
            prochain: { jour: j, min: l[i][0], dans: k, attente: k * 1440 + l[i][0] - min } };
        }
      }
    }
    return { ouvert: false, jour: jour, min: min, phase: phase, prochain: null };
  }

  function fmt(m) {
    m = ((m % 1440) + 1440) % 1440;
    var h = Math.floor(m / 60), mm = m % 60;
    return h + "h" + (mm ? (mm < 10 ? "0" : "") + mm : "");
  }
  function quand(p) {
    if (!p) return "";
    if (p.dans === 0) return "à " + fmt(p.min);
    if (p.dans === 1) return "demain à " + fmt(p.min);
    return JOURS[p.jour] + " à " + fmt(p.min);
  }
  function duree(m) {
    if (m < 60) return m + " min";
    var h = Math.floor(m / 60), mm = m % 60;
    return h + " h" + (mm ? " " + (mm < 10 ? "0" : "") + mm : "");
  }
  /* Phrase courte et claire, utilisée par les 3 versions */
  function phrase(e) {
    if (e.ouvert) return { titre: "Ouvert", detail: "jusqu'à " + fmt(e.fin) + (e.reste <= 45 ? " · plus que " + duree(e.reste) : "") };
    return { titre: "Fermé", detail: e.prochain ? "ouvre " + quand(e.prochain) + (e.prochain.attente <= 180 ? " · dans " + duree(e.prochain.attente) : "") : "" };
  }

  function maintenant() { var p = paris(); return etat(p.jour, p.min); }

  /* Ligne du jour en surbrillance dans les tableaux d'horaires */
  function marquerAujourdhui() {
    var j = paris().jour;
    var rows = document.querySelectorAll("[data-jour]");
    for (var i = 0; i < rows.length; i++) {
      var auj = +rows[i].getAttribute("data-jour") === j;
      rows[i].classList.toggle("auj", auj);
      if (auj) rows[i].setAttribute("aria-current", "date"); else rows[i].removeAttribute("aria-current");
    }
  }

  /* ?propre dans l'adresse : masque les repères « à confirmer » (pour présenter au client) */
  if (/[?&]propre\b/.test(location.search)) document.documentElement.classList.add("propre");

  /* Barre d'actions du bas : visible quand le haut de page n'est plus à l'écran */
  function barreActions(sel, cible) {
    var barre = document.querySelector(sel), haut = document.querySelector(cible);
    if (!barre || !haut || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (en) {
      barre.classList.toggle("visible", !en[0].isIntersecting);
    }, { threshold: 0 }).observe(haut);
  }

  window.RDS = { H: H, JOURS: JOURS, paris: paris, etat: etat, fmt: fmt, quand: quand, duree: duree, phrase: phrase,
    maintenant: maintenant, marquerAujourdhui: marquerAujourdhui, barreActions: barreActions,
    reduit: window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches };
  document.addEventListener("DOMContentLoaded", marquerAujourdhui);
})();
