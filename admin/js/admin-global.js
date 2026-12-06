// ==========================================
// ADMIN PANEL GLOBAL UTILITIES & AUTH HELPERS
// ==========================================
(function () {
  const SESSION_KEY = "thatos_admin_session";

  // Update these once your Supabase project & Vercel API routes are live
  window.ADMIN_CONFIG = {
    apiBaseUrl: "/api",
    supabaseUrl: "", // Optional: set when wiring direct public reads
    supabaseAnonKey: "" // Optional: public anon key only (never service_role here)
  };

  /**
   * Escapes special HTML characters to prevent XSS when rendering dynamic data
   * @param {*} value
   * @returns {string}
   */
  window.escapeHTML = function (value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  /**
   * Displays a non-blocking toast notification in the bottom-right corner
   * @param {string} message
   * @param {'info'|'success'|'warning'|'error'} type
   */
  window.showAdminAlert = function (message, type = "info") {
    let container = document.querySelector(".admin-toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "admin-toast-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `admin-toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add("show");
    });

    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 250);
    }, 3500);
  };

  /**
   * Retrieves stored admin session metadata (frontend session helper)
   * @returns {object|null}
   */
  window.getAdminSession = function () {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  };

  /**
   * Saves admin session metadata after login
   * @param {object} sessionData
   * @param {boolean} remember
   */
  window.setAdminSession = function (sessionData, remember = false) {
    const serialized = JSON.stringify(sessionData);
    sessionStorage.setItem(SESSION_KEY, serialized);
    if (remember) {
      localStorage.setItem(SESSION_KEY, serialized);
    }
  };

  /**
   * Clears admin session and redirects to login page
   */
  window.logoutAdmin = function () {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "login.html";
  };

  /**
   * Guards protected admin pages; set `window.SKIP_AUTH_GUARD = true` during
   * offline UI previewing if you haven't wired login yet.
   * @returns {object|null}
   */
  window.requireAdminSession = function () {
    if (window.SKIP_AUTH_GUARD === true) {
      return { email: "thato@studio.local", role: "admin" };
    }

    const session = window.getAdminSession();
    const isLoginPage = window.location.pathname.endsWith("/login.html") ||
                        window.location.pathname.endsWith("login.html");

    if (!session && !isLoginPage) {
      window.location.href = "login.html";
      return null;
    }
    return session;
  };

  /**
   * Helper for calling Vercel serverless endpoints under /api/*
   * @param {string} endpoint - e.g. '/scripts' or '/inquiries'
   * @param {object} options - fetch options
   */
  window.adminApiFetch = async function (endpoint, options = {}) {
    const session = window.getAdminSession();
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {})
    };

    if (session && session.access_token) {
      headers.Authorization = `Bearer ${session.access_token}`;
    }

    const response = await fetch(`${window.ADMIN_CONFIG.apiBaseUrl}${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || `Request failed with status ${response.status}`);
    }
    return data;
  };

  /**
   * Highlights the active sidebar link based on the current page filename
   */
  function highlightActiveNavLink() {
    const currentPage = window.location.pathname.split("/").pop() || "dashboard.html";
    document.querySelectorAll(".sidebar-link[data-page]").forEach((link) => {
      const targetPage = link.getAttribute("data-page");
      link.classList.toggle("active", targetPage === currentPage);
    });
  }

  /**
   * Sets up mobile sidebar drawer toggle and backdrop dismissal
   */
  function initMobileSidebar() {
    const menuBtn = document.querySelector(".mobile-menu-btn");
    const sidebar = document.querySelector(".admin-sidebar");
    let backdrop = document.querySelector(".sidebar-backdrop");

    if (!sidebar) return;

    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.className = "sidebar-backdrop";
      document.body.appendChild(backdrop);
    }

    function closeDrawer() {
      sidebar.classList.remove("open");
      backdrop.classList.remove("open");
    }

    if (menuBtn) {
      menuBtn.addEventListener("click", () => {
        const isOpen = sidebar.classList.toggle("open");
        backdrop.classList.toggle("open", isOpen);
      });
    }

    backdrop.addEventListener("click", closeDrawer);

    sidebar.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        if (window.innerWidth <= 960) {
          closeDrawer();
        }
      });
    });
  }

  /**
   * Populates user email pill and binds logout buttons if present
   */
  function initSessionUI() {
    const session = window.getAdminSession();
    const userPill = document.querySelector(".admin-user-pill");
    if (userPill && session && session.email) {
      userPill.textContent = session.email;
    }

    document.querySelectorAll("[data-logout-btn]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        window.logoutAdmin();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    highlightActiveNavLink();
    initMobileSidebar();
    initSessionUI();
  });
})();
