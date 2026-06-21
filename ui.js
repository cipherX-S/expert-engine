/* =========================================================
   Nadia Govt. Modal Madrasa — Shared UI behaviors
   Renders header/footer from DB settings, theme toggle,
   mobile nav, toast notifications, scroll reveals.
   ========================================================= */

const UI = (() => {
  const NAV_ITEMS = [
    { href: "index.html", label: "Home" },
    { href: "about.html", label: "About" },
    { href: "results.html", label: "Results" },
    { href: "admission.html", label: "Admission" },
    { href: "appointment.html", label: "Appointment" },
    { href: "contact.html", label: "Contact" },
  ];

  function currentFile() {
    const path = window.location.pathname.split("/").pop();
    return path === "" ? "index.html" : path;
  }

  function renderHeader() {
    const mount = document.getElementById("site-header");
    if (!mount) return;
    const s = DB.getSettings();
    const current = currentFile();

    mount.innerHTML = `
      <div class="container nav">
        <a href="index.html" class="brand">
          <div class="brand-mark">ن</div>
          <div class="brand-text">
            <div class="name">${s.schoolName}</div>
            <div class="est">Established ${s.established}</div>
          </div>
        </a>
        <nav class="nav-links" id="nav-links">
          ${NAV_ITEMS.map(
            (item) =>
              `<a href="${item.href}" class="${item.href === current ? "active" : ""}">${item.label}</a>`
          ).join("")}
        </nav>
        <div class="nav-extra">
          <button class="theme-toggle" id="theme-toggle" aria-label="Toggle dark mode" type="button">🌙</button>
          <button class="nav-toggle" id="nav-toggle" aria-label="Toggle menu" type="button">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    `;

    document.getElementById("nav-toggle").addEventListener("click", () => {
      document.getElementById("nav-links").classList.toggle("open");
    });
  }

  function renderFooter() {
    const mount = document.getElementById("site-footer");
    if (!mount) return;
    const s = DB.getSettings();
    const year = new Date().getFullYear();

    mount.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <h4>${s.schoolName}</h4>
            <p>${s.tagline}</p>
            <p>Established ${s.established}</p>
          </div>
          <div>
            <h4>Quick Links</h4>
            <ul>
              ${NAV_ITEMS.map((item) => `<li><a href="${item.href}">${item.label}</a></li>`).join("")}
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li>${s.address}</li>
              <li>${s.phone}</li>
              <li>${s.email}</li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${year} ${s.schoolName}. All rights reserved.</span>
          <span class="credit">Website Developed by <a href="#">Shamim</a></span>
        </div>
      </div>
    `;
  }

  function initTheme() {
    const saved = localStorage.getItem("ngmm_theme") || "light";
    document.documentElement.setAttribute("data-theme", saved);
    updateThemeIcon(saved);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("ngmm_theme", next);
        updateThemeIcon(next);
      });
    }
  }

  function updateThemeIcon(theme) {
    const btn = document.getElementById("theme-toggle");
    if (btn) btn.textContent = theme === "dark" ? "☀️" : "🌙";
  }

  function toast(message, type = "success", duration = 3200) {
    let el = document.getElementById("global-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "global-toast";
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.className = "toast show" + (type === "error" ? " error" : "");
    clearTimeout(el._hideTimer);
    el._hideTimer = setTimeout(() => el.classList.remove("show"), duration);
  }

  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((el) => obs.observe(el));
  }

  function escapeHtml(str) {
    return String(str ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  function formatDate(iso) {
    try {
      return new Date(iso + "T00:00:00").toLocaleDateString(undefined, {
        year: "numeric", month: "short", day: "numeric",
      });
    } catch {
      return iso;
    }
  }

  function formatDateTime(iso) {
    try {
      return new Date(iso).toLocaleString(undefined, {
        year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
      });
    } catch {
      return iso;
    }
  }

  function init() {
    renderHeader();
    renderFooter();
    initTheme();
    initReveal();
  }

  return { init, toast, escapeHtml, formatDate, formatDateTime, initReveal, NAV_ITEMS };
})();

document.addEventListener("DOMContentLoaded", UI.init);
