/* Easy Botanicals — small interactions, no framework */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);

  /* ---------- year ---------- */
  const yearEl = $("[data-year]");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- sticky header shade ---------- */
  const nav = $("[data-nav]");
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 12);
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
    mobileMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => setMenu(false));
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenu(false);
    });
  }

  /* ---------- reservation form (static demo) ---------- */
  const form = $("[data-reserve-form]");
  if (form) {
    const note = $("[data-form-note]", form);
    const button = $("button[type='submit']", form);
    const buttonLabel = $("span", button);
    const input = $("input[type='email']", form);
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
        note.textContent = "Sending…";
        note.classList.remove("success", "error");
      }
      if (button) {
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
      }
      if (buttonLabel) buttonLabel.textContent = "Sending…";

      // Static product page: there is no server, so confirm it here.
      await new Promise((resolve) => setTimeout(resolve, 450));

      if (note) {
        note.textContent = "You're on the list. I will email you before the first run.";
        note.classList.add("success");
      }
      if (buttonLabel) buttonLabel.textContent = "Reserved";
      form.reset();
    });
  }
})();
