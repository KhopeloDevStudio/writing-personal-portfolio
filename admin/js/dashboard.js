// ==========================================
// ADMIN DASHBOARD CONTROLLER
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  // Temporary preview bypass until login.html is wired; set to false for strict auth
  window.SKIP_AUTH_GUARD = true;
  const session = window.requireAdminSession();
  if (!session) return;

  const fallbackDashboardData = {
    isDemo: true,
    scripts: [
      {
        id: "red-horizon",
        title: "The Red Horizon",
        type: "TV Pilot",
        genres: "Drama • Sci-Fi",
        featured: true,
        updatedAt: "2026-11-24"
      },
      {
        id: "neon-echoes",
        title: "Neon Echoes",
        type: "Feature Film",
        genres: "Sci-Fi • Thriller",
        featured: true,
        updatedAt: "2026-11-20"
      },
      {
        id: "behind-the-screen",
        title: "Behind the Screen",
        type: "Web Series",
        genres: "Comedy • Satire",
        featured: true,
        updatedAt: "2026-11-15"
      },
      {
        id: "shadow-work",
        title: "Shadow Work",
        type: "Feature Film",
        genres: "Thriller • Mystery",
        featured: true,
        updatedAt: "2026-11-10"
      },
      {
        id: "last-call-at-orbit",
        title: "Last Call at Orbit",
        type: "Short Film",
        genres: "Drama • Sci-Fi",
        featured: false,
        updatedAt: "2026-11-02"
      }
    ],
    inquiries: [
      {
        id: "inq-1",
        senderName: "Sarah Khumalo",
        company: "Cape Town Films",
        reason: "Full Script PDF Request",
        snippet: "Requesting the full pilot and series bible for The Red Horizon...",
        read: false,
        createdAt: "2026-11-29"
      },
      {
        id: "inq-2",
        senderName: "David van der Merwe",
        company: "Highveld Media",
        reason: "Co-Writing & Collaboration",
        snippet: "Would love to discuss a sci-fi feature treatment for Q1 development...",
        read: false,
        createdAt: "2026-11-27"
      },
      {
        id: "inq-3",
        senderName: "Lindiwe Nkosi",
        company: "Independent Producer",
        reason: "Hiring / Writing Assignment",
        snippet: "Following up on availability for an hour-long drama room...",
        read: true,
        createdAt: "2026-11-21"
      }
    ]
  };

  function renderStats(scripts, inquiries) {
    const totalScripts = scripts.length;
    const featuredCount = scripts.filter((s) => Boolean(s.featured)).length;
    const tvCount = scripts.filter((s) => /tv|series/i.test(s.type || "")).length;
    const filmCount = totalScripts - tvCount;
    const unreadCount = inquiries.filter((i) => !i.read).length;

    const totalEl = document.getElementById("stat-total-scripts");
    const splitEl = document.getElementById("stat-format-split");
    const featuredEl = document.getElementById("stat-featured-scripts");
    const unreadEl = document.getElementById("stat-unread-inquiries");
    const totalInqEl = document.getElementById("stat-total-inquiries");
    const sidebarScriptsEl = document.getElementById("sidebar-script-count");
    const sidebarUnreadEl = document.getElementById("sidebar-unread-count");

    if (totalEl) totalEl.textContent = String(totalScripts);
    if (splitEl) splitEl.textContent = `${tvCount} TV/Series • ${filmCount} Film/Short`;
    if (featuredEl) featuredEl.textContent = String(featuredCount);
    if (unreadEl) unreadEl.textContent = String(unreadCount);
    if (totalInqEl) totalInqEl.textContent = `${inquiries.length} total messages received`;
    if (sidebarScriptsEl) sidebarScriptsEl.textContent = String(totalScripts);
    if (sidebarUnreadEl) sidebarUnreadEl.textContent = String(unreadCount);
  }

  function renderRecentScripts(scripts) {
    const container = document.getElementById("recent-scripts-list");
    if (!container) return;

    if (!scripts.length) {
      container.innerHTML = `<p class="empty-state">No screenplays published yet.</p>`;
      return;
    }

    const recent = scripts.slice(0, 4);
    container.innerHTML = recent
      .map(
        (script) => `
        <a href="manage-scripts.html" class="activity-item">
          <div>
            <div class="activity-title">${window.escapeHTML(script.title)}</div>
            <div class="activity-sub">${window.escapeHTML(script.type)} &bull; ${window.escapeHTML(script.genres)}</div>
          </div>
          <div class="activity-meta-col">
            <span class="status-badge ${script.featured ? "badge-accent" : "badge-warning"}">
              ${script.featured ? "Featured" : "Archive"}
            </span>
            <span class="activity-date">${window.escapeHTML(script.updatedAt || "")}</span>
          </div>
        </a>
      `
      )
      .join("");
  }

  function renderRecentInquiries(inquiries) {
    const container = document.getElementById("recent-inquiries-list");
    if (!container) return;

    if (!inquiries.length) {
      container.innerHTML = `<p class="empty-state">No client inquiries yet.</p>`;
      return;
    }

    const latest = inquiries.slice(0, 4);
    container.innerHTML = latest
      .map(
        (inq) => `
        <a href="inquiries.html" class="activity-item ${inq.read ? "" : "unread"}">
          <div>
            <div class="activity-title">
              ${window.escapeHTML(inq.senderName)}
              ${inq.company ? `<span class="activity-sub">(${window.escapeHTML(inq.company)})</span>` : ""}
            </div>
            <div class="activity-sub">${window.escapeHTML(inq.snippet)}</div>
          </div>
          <div class="activity-meta-col">
            <span class="status-badge ${inq.read ? "badge-success" : "badge-warning"}">
              ${inq.read ? "Read" : "Unread"}
            </span>
            <span class="activity-date">${window.escapeHTML(inq.createdAt || "")}</span>
          </div>
        </a>
      `
      )
      .join("");
  }

  async function loadDashboard() {
    const noteEl = document.getElementById("dashboard-status-note");

    try {
      const data = await window.adminApiFetch("/dashboard");
      const scripts = Array.isArray(data.scripts) ? data.scripts : [];
      const inquiries = Array.isArray(data.inquiries) ? data.inquiries : [];

      renderStats(scripts, inquiries);
      renderRecentScripts(scripts);
      renderRecentInquiries(inquiries);

      if (noteEl) {
        noteEl.textContent = "Connected to live backend metrics.";
      }
    } catch (_err) {
      // Fallback to demo metrics while backend /api/dashboard is not yet deployed
      renderStats(fallbackDashboardData.scripts, fallbackDashboardData.inquiries);
      renderRecentScripts(fallbackDashboardData.scripts);
      renderRecentInquiries(fallbackDashboardData.inquiries);

      if (noteEl) {
        noteEl.textContent = "Showing preview metrics until /api/dashboard is connected to Supabase.";
      }
    }
  }

  loadDashboard();
});
