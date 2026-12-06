/* Easy Botanics — interactions */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------- year ---------- */
  const yearEl = $("[data-year]");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- nav ---------- */
  const nav = $("[data-nav]");
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- mobile menu ---------- */
  const menuToggle = $("[data-menu-toggle]");
  const mobileMenu = $("[data-mobile-menu]");
  const setMenu = (open) => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    mobileMenu.classList.toggle("is-open", open);
    mobileMenu.setAttribute("aria-hidden", String(!open));
    mobileMenu.inert = !open;
    document.body.style.overflow = open ? "hidden" : "";
  };
  if (menuToggle && mobileMenu) {
    mobileMenu.inert = true;
    menuToggle.addEventListener("click", () =>
      setMenu(menuToggle.getAttribute("aria-expanded") !== "true")
    );
    $$("a", mobileMenu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenu(false);
    });
  }

  /* ---------- reveals ---------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.dataset.delay || 0);
          el.style.setProperty("--d", delay);
          el.classList.add("in");
          io.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- inside points ---------- */
  const points = $$(".inside-point");
  const hotspots = $$(".hotspot");
  if (points.length) {
    let ticking = false;
    const syncPoints = () => {
      ticking = false;
      const mid = window.innerHeight * 0.5;
      let best = null;
      let bestDist = Infinity;
      points.forEach((point, i) => {
        const rect = point.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - mid);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      points.forEach((p, i) => p.classList.toggle("is-active", i === best));
      hotspots.forEach((h, i) => h.classList.toggle("active", i === best));
    };
    const requestSync = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(syncPoints);
    };
    syncPoints();
    window.addEventListener("scroll", requestSync, { passive: true });
    window.addEventListener("resize", requestSync);
  }

  /* ---------- feature scroller ---------- */
  const track = $("[data-feature-track]");
  const featureBar = $("[data-feature-progress]");
  if (track) {
    const updateBar = () => {
      if (!featureBar) return;
      const max = track.scrollWidth - track.clientWidth;
      const pct = max > 0 ? (track.scrollLeft / max) * 100 : 0;
      featureBar.style.width = `${pct}%`;
    };
    track.addEventListener("scroll", updateBar, { passive: true });
    window.addEventListener("resize", updateBar);
    updateBar();

    const prev = $("[data-scroll-prev]");
    const next = $("[data-scroll-next]");
    const card = $(".feature-card", track);
    const step = () => (card ? card.getBoundingClientRect().width + 20 : 340);
    prev?.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    next?.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));

    // drag to scroll (mouse only; touch uses native scrolling)
    let down = false;
    let startX = 0;
    let startLeft = 0;
    let moved = false;
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      down = true;
      moved = false;
      startX = e.clientX;
      startLeft = track.scrollLeft;
      track.setPointerCapture(e.pointerId);
    });
    track.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) {
        moved = true;
        track.classList.add("is-dragging");
      }
      track.scrollLeft = startLeft - dx;
    });
    const endDrag = () => {
      down = false;
      track.classList.remove("is-dragging");
    };
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
    track.addEventListener("click", (e) => {
      if (moved) e.preventDefault();
      moved = false;
    });
  }

  /* ---------- accordion: one open at a time ---------- */
  const faqItems = $$(".faq-item");
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- companion app demo ---------- */
  const appScreen = $("[data-app-screen]");
  if (appScreen) {
    const appTabs = $$(".app-tab", appScreen);
    const appPanels = $$(".app-panel", appScreen);
    const toast = $("[data-app-toast]", appScreen);
    const humidityValue = $("[data-humidity] b", appScreen);
    const tankValues = $$("[data-tank] b", appScreen);
    const tankFill = $("[data-tank-fill]", appScreen);
    const mistButton = $("[data-mist]", appScreen);
    const mistLabel = mistButton ? mistButton.querySelector("span") : null;
    const lightState = $("[data-light-state]", appScreen);

    let toastTimer;
    const showToast = (message) => {
      if (!toast) return;
      toast.textContent = message;
      toast.classList.add("is-visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
    };

    const activateTab = (tab) => {
      appTabs.forEach((other) => {
        const active = other === tab;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-selected", String(active));
        other.tabIndex = active ? 0 : -1;
      });
      appPanels.forEach((panel) => {
        const active = panel.id === tab.getAttribute("aria-controls");
        panel.classList.toggle("is-active", active);
        panel.hidden = !active;
      });
    };

    appTabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab));
      tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const step = e.key === "ArrowRight" ? 1 : -1;
        const next = appTabs[(index + step + appTabs.length) % appTabs.length];
        activateTab(next);
        next.focus();
      });
    });

    let humidity = 92;
    let tank = 68;
    let misting = false;

    const renderReadouts = () => {
      if (humidityValue) humidityValue.textContent = String(humidity);
      tankValues.forEach((el) => {
        el.textContent = String(tank);
      });
      if (tankFill) tankFill.style.width = `${tank}%`;
    };
    renderReadouts();

    if (!reduceMotion) {
      setInterval(() => {
        if (misting) return;
        humidity = Math.min(94, Math.max(90, humidity + (Math.random() < .5 ? -1 : 1)));
        renderReadouts();
      }, 4200);
    }

    if (mistButton) {
      mistButton.addEventListener("click", () => {
        if (misting) return;
        misting = true;
        const restingHumidity = humidity;
        humidity = 96;
        tank = Math.max(0, tank - 1);
        renderReadouts();
        appScreen.classList.add("is-misting");
        mistButton.disabled = true;
        if (mistLabel) mistLabel.textContent = "Misting…";
        showToast("Mist cycle running · 8 seconds");
        setTimeout(() => {
          humidity = restingHumidity;
          misting = false;
          renderReadouts();
          appScreen.classList.remove("is-misting");
          mistButton.disabled = false;
          if (mistLabel) mistLabel.textContent = "Mist now";
        }, 2400);
      });
    }

    $$(".app-switch", appScreen).forEach((sw) => {
      sw.addEventListener("click", () => {
        const on = sw.getAttribute("aria-checked") !== "true";
        sw.setAttribute("aria-checked", String(on));
        sw.classList.toggle("is-on", on);
        const label = sw.dataset.toggle || "Setting";
        if (label === "Grow light" && lightState) {
          lightState.textContent = on ? "Light on · 06:00–18:00" : "Light off · until 06:00";
        }
        showToast(`${label} ${on ? "on" : "off"}`);
      });
    });
  }

  /* ---------- reserve form ---------- */
  const form = $("[data-reserve-form]");
  if (form) {
    const note = $("[data-form-note]", form);
    const button = $("button[type='submit']", form);
    const buttonLabel = $("span", button);
    const input = $("input[type='email']", form);
    const honeypot = $("input[name='website']", form);
    let submitting = false;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (submitting) return;

      if (!input || !input.checkValidity()) {
        input?.reportValidity();
        return;
      }

      submitting = true;
      if (note) {
        note.textContent = "Saving your reservation…";
        note.classList.remove("success", "error");
      }
      if (button) {
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        button.style.opacity = ".7";
        button.style.cursor = "default";
      }
      if (buttonLabel) buttonLabel.textContent = "Reserving…";

      try {
        const response = await fetch("/api/reserve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: input.value,
            website: honeypot ? honeypot.value : "",
          }),
        });
        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(result.error || "Request failed");
        }

        if (note) {
          note.textContent =
            "You’re on the list. We’ll write when the 2026 first run is ready.";
          note.classList.add("success");
        }
        if (buttonLabel) buttonLabel.textContent = "Reserved";
        form.reset();
      } catch (error) {
        submitting = false;
        if (note) {
          note.textContent =
            error.message === "Enter a valid email address."
              ? "Please check your email address and try again."
              : "We couldn’t save that. Please try again.";
          note.classList.add("error");
        }
        if (button) {
          button.disabled = false;
          button.removeAttribute("aria-busy");
          button.style.opacity = "";
          button.style.cursor = "";
        }
        if (buttonLabel) buttonLabel.textContent = "Reserve";
      }
    });
  }
})();
