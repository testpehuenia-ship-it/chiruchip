(function () {
  "use strict";

  const WA_NUMBER = "5492995805348";
  const BASE_LOCALIDAD = "Villa Pehuenia-Moquehue";
  const HERO_INTERVAL_MS = 6000;
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.dataLayer = window.dataLayer || [];
  function track(eventName, payload) {
    window.dataLayer.push(Object.assign({ event: eventName }, payload || {}));
  }

  // Mobile nav toggle
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav-principal");
  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Abrir menú");
      });
    });
  }

  // Hero en movimiento (Ken Burns + crossfade GPU-only + pausa accesible)
  const heroStage = document.getElementById("hero-stage");
  if (heroStage) {
    const slides = Array.from(heroStage.querySelectorAll(".hero-slide"));
    const dots = Array.from(heroStage.querySelectorAll(".hero-dot"));
    const counterEl = document.getElementById("hero-counter");
    const captionEl = document.getElementById("hero-caption-text");
    const pauseBtn = document.getElementById("hero-pause");
    const progressBar = document.getElementById("hero-progress-bar");

    let activeIndex = 0;
    let timerId = null;
    let userPaused = prefersReducedMotion;
    let inViewport = true;
    let tabVisible = !document.hidden;

    function formatCounter(idx) {
      const current = String(idx + 1).padStart(2, "0");
      const total = String(slides.length).padStart(2, "0");
      return current + "/" + total;
    }

    function restartProgress() {
      if (!progressBar) return;
      heroStage.classList.remove("is-progressing");
      void heroStage.offsetWidth;
      if (!userPaused && inViewport && tabVisible) {
        heroStage.classList.add("is-progressing");
      }
    }

    function showSlide(idx) {
      activeIndex = (idx + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const active = i === activeIndex;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      dots.forEach((dot, i) => {
        const active = i === activeIndex;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", String(active));
      });
      if (counterEl) {
        counterEl.textContent = formatCounter(activeIndex);
      }
      if (captionEl) {
        captionEl.textContent = slides[activeIndex].getAttribute("data-caption") || "";
      }
      restartProgress();
    }

    function stopTimer() {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    }

    function syncPlayback() {
      const shouldPlay = !userPaused && inViewport && tabVisible;
      heroStage.classList.toggle("is-paused", !shouldPlay);
      if (pauseBtn) {
        pauseBtn.setAttribute("aria-pressed", String(userPaused));
        pauseBtn.setAttribute(
          "aria-label",
          userPaused ? "Reanudar movimiento del hero" : "Pausar movimiento del hero"
        );
      }
      stopTimer();
      if (shouldPlay) {
        restartProgress();
        timerId = window.setInterval(() => {
          showSlide(activeIndex + 1);
        }, HERO_INTERVAL_MS);
      } else {
        heroStage.classList.remove("is-progressing");
      }
    }

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const target = Number(dot.getAttribute("data-slide-to"));
        if (!Number.isNaN(target)) {
          showSlide(target);
          if (!userPaused && inViewport && tabVisible) {
            stopTimer();
            timerId = window.setInterval(() => {
              showSlide(activeIndex + 1);
            }, HERO_INTERVAL_MS);
          }
          track("hero_slide_select", { slide: target + 1 });
        }
      });
    });

    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        userPaused = !userPaused;
        syncPlayback();
      });
    }

    document.addEventListener("visibilitychange", () => {
      tabVisible = !document.hidden;
      syncPlayback();
    });

    if ("IntersectionObserver" in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            inViewport = entry.isIntersecting;
            syncPlayback();
          });
        },
        { threshold: 0.2 }
      );
      heroObserver.observe(heroStage);
    }

    syncPlayback();
  }

  // Progressive scroll reveal (GPU-only, once, respeta reduced-motion)
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-motion");
    const revealItems = document.querySelectorAll(".reveal");
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  // Quote builder state
  const state = {
    localidad: BASE_LOCALIDAD,
    servicios: ["Chipeado de ramas"],
    predio: "Terreno o vivienda",
    acceso: "Entrada amplia y plana",
    nota: "",
  };

  const previewEl = document.getElementById("wa-preview");
  const submitEl = document.getElementById("wa-submit");
  const senaAlert = document.getElementById("sena-alert");
  const notaEl = document.getElementById("nota-opcional");
  const copyBtn = document.getElementById("copy-preview");
  const copyFeedback = document.getElementById("copy-feedback");

  function buildMessage() {
    const lines = [
      "Hola ChiruChip, quiero consultar por un trabajo.",
      "Localidad: " + state.localidad,
      "Servicio: " + state.servicios.join(", "),
      "Tipo de predio: " + state.predio,
      "Acceso: " + state.acceso,
    ];
    if (state.nota.trim()) {
      lines.push("Detalle: " + state.nota.trim());
    }
    lines.push("(Ahora adjunto 2 fotos o un video corto de las ramas y la entrada)");
    return lines.join("\n");
  }

  function syncUI() {
    document.querySelectorAll("[data-single]").forEach((group) => {
      const key = group.getAttribute("data-single");
      group.querySelectorAll(".chip").forEach((btn) => {
        const active = btn.getAttribute("data-value") === state[key];
        btn.classList.toggle("is-selected", active);
        btn.setAttribute("aria-pressed", String(active));
      });
    });

    document.querySelectorAll("[data-multi='servicio'] .chip").forEach((btn) => {
      const active = state.servicios.indexOf(btn.getAttribute("data-value")) !== -1;
      btn.classList.toggle("is-selected", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (senaAlert) {
      senaAlert.hidden = state.localidad === BASE_LOCALIDAD;
    }

    const msg = buildMessage();
    if (previewEl) {
      previewEl.textContent = msg;
    }
    if (submitEl) {
      submitEl.href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
    }
  }

  document.querySelectorAll("[data-single]").forEach((group) => {
    const key = group.getAttribute("data-single");
    group.addEventListener("click", (ev) => {
      const btn = ev.target.closest(".chip");
      if (!btn) return;
      state[key] = btn.getAttribute("data-value");
      syncUI();
    });
  });

  const servGroup = document.querySelector("[data-multi='servicio']");
  if (servGroup) {
    servGroup.addEventListener("click", (ev) => {
      const btn = ev.target.closest(".chip");
      if (!btn) return;
      const val = btn.getAttribute("data-value");
      const idx = state.servicios.indexOf(val);
      if (idx === -1) {
        state.servicios.push(val);
      } else if (state.servicios.length > 1) {
        state.servicios.splice(idx, 1);
      }
      syncUI();
    });
  }

  if (notaEl) {
    notaEl.addEventListener("input", () => {
      state.nota = notaEl.value;
      syncUI();
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const msg = buildMessage();
      try {
        await navigator.clipboard.writeText(msg);
        if (copyFeedback) copyFeedback.textContent = "Mensaje copiado";
      } catch (_err) {
        if (copyFeedback) copyFeedback.textContent = "Copiá manualmente el recuadro";
      }
      setTimeout(() => {
        if (copyFeedback) copyFeedback.textContent = "";
      }, 2600);
    });
  }

  if (submitEl) {
    submitEl.addEventListener("click", () => {
      track("click_whatsapp_cotizador", {
        localidad: state.localidad,
        servicio: state.servicios.join(", "),
        tipo_predio: state.predio,
      });
    });
  }

  document.querySelectorAll("[data-wa-direct]").forEach((el) => {
    el.addEventListener("click", () => {
      track("click_whatsapp_directo", { origen: el.getAttribute("data-wa-direct") });
    });
  });

  function scrollToCotizar() {
    const target = document.getElementById("cotizar");
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    }
  }

  document.querySelectorAll(".js-select-zona").forEach((btn) => {
    btn.addEventListener("click", () => {
      const zona = btn.getAttribute("data-zona");
      if (zona) {
        state.localidad = zona;
        syncUI();
        track("select_zona_ruta", { localidad: zona });
        scrollToCotizar();
      }
    });
  });

  document.querySelectorAll(".js-select-servicio").forEach((btn) => {
    btn.addEventListener("click", () => {
      const serv = btn.getAttribute("data-servicio");
      if (serv) {
        state.servicios = [serv];
        syncUI();
        scrollToCotizar();
      }
    });
  });

  document.querySelectorAll(".js-select-colab").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.servicios = ["Chipeado Colaborativo"];
      state.predio = "Vecinos organizados";
      syncUI();
      track("click_colaborativo", { origen: "seccion_colaborativo" });
      scrollToCotizar();
    });
  });

  document.querySelectorAll(".js-select-b2b").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.predio = "Complejo / cabañas";
      syncUI();
      scrollToCotizar();
    });
  });

  const params = new URLSearchParams(window.location.search);
  const urlServ = (params.get("servicio") || "").toLowerCase();
  const servMap = {
    chipeado: "Chipeado de ramas",
    volteo: "Volteo en altura",
    trozado: "Trozado de leña",
    picado: "Picado de leña",
    colaborativo: "Chipeado Colaborativo",
  };
  if (servMap[urlServ]) {
    state.servicios = [servMap[urlServ]];
    if (urlServ === "colaborativo") state.predio = "Vecinos organizados";
  }

  // Before / After view switcher
  const baGrid = document.querySelector(".ba-grid");
  document.querySelectorAll(".ba-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const view = tab.getAttribute("data-ba-view");
      document.querySelectorAll(".ba-tab").forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      if (baGrid && view) {
        baGrid.setAttribute("data-view", view);
      }
    });
  });

  const trabajosEl = document.getElementById("trabajos");
  if (trabajosEl && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            track("scroll_trabajos", {});
            observer.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(trabajosEl);
  }

  syncUI();
})();
