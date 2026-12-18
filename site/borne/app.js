/* Version C « La borne chromée » : voyant d'ouverture, écran défilant des plats,
   touches de catégories, sélecteur de taille des pizzas. */
(function () {
  "use strict";
  var R = window.RDS;
  if (!R) return;
  var borne = document.getElementById("haut");
  var vibrer = function () { if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {} };

  /* ---------- Voyant et afficheur d'état ---------- */
  function statut() {
    var e = R.maintenant(), ph = R.phrase(e);
    borne.classList.toggle("ferme", !e.ouvert);
    document.getElementById("statut-titre").textContent = ph.titre;
    document.getElementById("statut-detail").textContent = ph.detail;
  }
  statut();
  setInterval(statut, 30000);

  /* ---------- Écran : défilement des plats ---------- */
  var ecran = document.getElementById("ecran");
  var items = Array.prototype.slice.call(document.querySelectorAll("#vitrine .v"));
  var cpt = document.getElementById("cpt");
  var lecture = document.getElementById("lecture");
  var i = 0, minuteur = null;
  function deux(n) { return (n < 10 ? "0" : "") + n; }
  function montrer(n) {
    i = (n + items.length) % items.length;
    items.forEach(function (li, k) {
      var on = k === i;
      li.classList.toggle("actif", on);
      if (on) li.removeAttribute("aria-hidden"); else li.setAttribute("aria-hidden", "true");
      if (on) { var img = li.querySelector("img"); if (img) img.loading = "eager"; }
    });
    /* précharge le suivant */
    var suiv = items[(i + 1) % items.length].querySelector("img");
    if (suiv) suiv.loading = "eager";
    cpt.textContent = deux(i + 1);
  }
  function arreter() {
    if (minuteur) { clearInterval(minuteur); minuteur = null; }
    lecture.setAttribute("aria-pressed", "true");
    document.getElementById("lecture-txt").textContent = "Relancer le défilement";
  }
  function lancer() {
    if (minuteur || R.reduit) return;
    minuteur = setInterval(function () { montrer(i + 1); }, 3400);
    lecture.setAttribute("aria-pressed", "false");
    document.getElementById("lecture-txt").textContent = "Arrêter le défilement";
  }
  document.getElementById("prec").addEventListener("click", function () { arreter(); vibrer(); montrer(i - 1); });
  document.getElementById("suiv").addEventListener("click", function () { arreter(); vibrer(); montrer(i + 1); });
  lecture.addEventListener("click", function () { if (minuteur) arreter(); else lancer(); });
  ecran.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowLeft") { arreter(); montrer(i - 1); }
    if (ev.key === "ArrowRight") { arreter(); montrer(i + 1); }
  });
  ecran.addEventListener("focusin", function (ev) { if (ev.target !== lecture) arreter(); });
  /* glisser au doigt */
  var x0 = null;
  ecran.addEventListener("pointerdown", function (ev) { x0 = ev.clientX; });
  ecran.addEventListener("pointerup", function (ev) {
    if (x0 === null) return;
    var dx = ev.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) { arreter(); montrer(i + (dx < 0 ? 1 : -1)); }
  });
  if (!R.reduit) { lecture.hidden = false; lancer(); }
  /* pas de défilement quand l'écran n'est pas visible */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting && minuteur) { clearInterval(minuteur); minuteur = null; ecran.dataset.reprendre = "1"; }
      else if (en[0].isIntersecting && ecran.dataset.reprendre) { delete ecran.dataset.reprendre; lancer(); }
    }).observe(ecran);
  }

  document.querySelector(".touche-appel").addEventListener("click", vibrer);

  /* ---------- Pizzas : sélecteur de taille (groupe radio au clavier) ---------- */
  var st = Array.prototype.slice.call(document.querySelectorAll(".st"));
  function choisir(b, focus) {
    st.forEach(function (x) { var on = x === b; x.setAttribute("aria-checked", on ? "true" : "false"); x.tabIndex = on ? 0 : -1; });
    document.getElementById("sel-taille").textContent = b.getAttribute("data-taille");
    document.getElementById("sel-prix").textContent = b.getAttribute("data-prix");
    if (focus) b.focus();
  }
  st.forEach(function (b, k) {
    b.addEventListener("click", function () { vibrer(); choisir(b, false); });
    b.addEventListener("keydown", function (ev) {
      var n = null;
      if (ev.key === "ArrowRight" || ev.key === "ArrowDown") n = st[(k + 1) % st.length];
      if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") n = st[(k - 1 + st.length) % st.length];
      if (n) { ev.preventDefault(); choisir(n, true); }
    });
  });

  /* ---------- Touche de catégorie allumée ---------- */
  var liens = {};
  Array.prototype.forEach.call(document.querySelectorAll(".tc"), function (a) { liens[a.getAttribute("href").slice(1)] = a; });
  var barre = document.querySelector(".touches-cats ul");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting || !liens[x.target.id]) return;
        Object.keys(liens).forEach(function (k) { liens[k].removeAttribute("aria-current"); });
        var a = liens[x.target.id];
        a.setAttribute("aria-current", "true");
        barre.scrollTo({ left: a.parentNode.offsetLeft - 12, behavior: R.reduit ? "auto" : "smooth" });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    document.querySelectorAll(".carte .module").forEach(function (s) { io.observe(s); });
  }

  R.barreActions(".barre-bas", ".clavier");
})();
