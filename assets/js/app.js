(function () {
  "use strict";

  const WA_NUMBER = "5492995805348";
  const BASE_LOCALIDAD = "Villa Pehuenia-Moquehue";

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
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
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
    // Sync chip buttons with state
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

  // Bind single-select chip groups
  document.querySelectorAll("[data-single]").forEach((group) => {
    const key = group.getAttribute("data-single");
    group.addEventListener("click", (ev) => {
      const btn = ev.target.closest(".chip");
      if (!btn) return;
      state[key] = btn.getAttribute("data-value");
      syncUI();
    });
  });

  // Bind multi-select services group (always keep at least 1 selected)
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

  // Copy preview message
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

  // Track WhatsApp clicks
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
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // Route buttons preselect locality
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

  // Service buttons preselect single service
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

  // Colaborativo CTA
  document.querySelectorAll(".js-select-colab").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.servicios = ["Chipeado Colaborativo"];
      state.predio = "Vecinos organizados";
      syncUI();
      track("click_colaborativo", { origen: "seccion_colaborativo" });
      scrollToCotizar();
    });
  });

  // B2B CTA
  document.querySelectorAll(".js-select-b2b").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.predio = "Complejo / cabañas";
      syncUI();
      scrollToCotizar();
    });
  });

  // URL parameter ?servicio= support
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

  // Track scroll to Trabajos section once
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
