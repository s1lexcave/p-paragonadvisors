/* Template Cursor-style — hero 100vh + vidéo Pexels
   Base historique : https://github.com/nroadley/Creating-Oneshot-Hero-Landing-Pages
   - Hero 100vh : une accroche, texte visible immédiatement.
   - Nav mobile, pilule active (sessionStorage), reveal, back-top,
     année footer, formulaire local. */
(function () {
  "use strict";

  var nav = document.querySelector(".nav");
  var burger = document.getElementById("burger");
  var backTop = document.getElementById("back-top");

  /* ---- pilule active : plusieurs liens du menu mènent à la même page
     (ex. demo.html = autopromo). On ne garde actif que le lien cliqué. ---- */
  var rememberActive = function () {
    var links = document.querySelectorAll(".nav-links a");
    var current = (location.pathname.split("/").pop() || "index.html").split("?")[0];

    // au clic (sur TOUTES les pages), on mémorise quel libellé a été choisi
    links.forEach(function (a) {
      a.addEventListener("click", function () {
        try { sessionStorage.setItem("nav-active", a.textContent.trim()); } catch (e) {}
      });
    });

    // à l'arrivée : n'appliquer que s'il y a plusieurs liens vers la page courante
    var same = Array.prototype.filter.call(links, function (a) {
      return a.getAttribute("href") === current;
    });
    if (same.length < 2) return; // une seule cible : pas d'ambiguïté

    var wanted = null;
    try { wanted = sessionStorage.getItem("nav-active"); } catch (e) {}
    if (!wanted) return; // pas de choix récent : on garde l'état par défaut du HTML

    var target = Array.prototype.filter.call(same, function (a) {
      return a.textContent.trim() === wanted;
    });
    if (target.length === 0) {
      try { sessionStorage.removeItem("nav-active"); } catch (e) {}
      return; // libellé inconnu : on ne casse rien
    }
    same.forEach(function (a) {
      if (a !== target[0]) a.removeAttribute("aria-current");
    });
    target[0].setAttribute("aria-current", "page");
    try { sessionStorage.removeItem("nav-active"); } catch (e) {}
  };
  rememberActive();

  /* ---- menu mobile ---- */
  if (burger) {
    burger.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.textContent = open ? "Cerrar" : "Menú";
    });
    document.querySelectorAll(".nav-links a").forEach(function (a) {
      a.addEventListener("click", function () {
        document.body.classList.remove("nav-open");
        if (burger) { burger.setAttribute("aria-expanded", "false"); burger.textContent = "Menú"; }
      });
    });
  }

  /* ---- nav scrolled ---- */
  var scrolled = function () {
    if (nav) nav.classList.toggle("scrolled", window.scrollY > 10);
  };
  scrolled();
  window.addEventListener("scroll", scrolled, { passive: true });

  /* ---- back-top ---- */
  var onScroll = function () {
    if (!backTop) return;
    if (window.scrollY > 480) backTop.classList.add("show");
    else backTop.classList.remove("show");
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  if (backTop) {
    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---- HERO : progress-locked text + video scrubbing ---- */
  var hero = document.getElementById("hero");
  if (hero) {
    var slides = Array.prototype.slice.call(hero.querySelectorAll(".hero-slide"));
    var video = hero.querySelector("video");
    var lastPhase = -1;

    var heroTick = function () {
      if (slides.length < 2) return; // hero simplifié (une seule accroche) : rien à piloter
      var rect = hero.getBoundingClientRect();
      var total = hero.offsetHeight - window.innerHeight;
      var scrolledPx = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      var progress = total > 0 ? scrolledPx / total : 0;

      // video scrubbing : la vidéo suit le scroll (si chargée)
      if (video && video.readyState >= 2 && isFinite(video.duration)) {
        try { video.currentTime = progress * video.duration; } catch (e) {}
      }

      // slides : phases sur le scroll (gardé pour compatibilité 400vh)
      var phase = Math.min(Math.floor(progress * slides.length), slides.length - 1);
      var p = (progress * slides.length) - phase; // 0..1 dans la phase

      for (var i = 0; i < slides.length; i++) {
        var el = slides[i];
        if (i < phase) {
          el.style.opacity = "0";
          el.style.transform = "translateY(-18px)";
        } else if (i > phase) {
          el.style.opacity = "0";
          el.style.transform = "translateY(18px)";
        } else {
          el.style.opacity = String(1 - Math.abs(p - 0.5) * 0.9);
          el.style.transform = "translateY(" + ((0.5 - p) * 26) + "px)";
        }
      }
      lastPhase = phase;
    };

    window.addEventListener("scroll", heroTick, { passive: true });
    window.addEventListener("resize", heroTick, { passive: true });
    heroTick();

    // si la vidéo se charge après coup, on relance le tick
    if (video) {
      video.addEventListener("loadedmetadata", heroTick);
      video.addEventListener("loadeddata", heroTick);
    }
  }

  /* ---- reveal au scroll ---- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- année footer ---- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---- formulaire local (contact) : merci + reset, pas de backend ---- */
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var note = document.getElementById("form-note");
      if (note) note.textContent = "✓ Gracias, su mensaje fue recibido. (Demostración: sin envío real.)";
      form.reset();
    });
  }
})();
