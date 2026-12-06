// ==========================================
// ADMIN INQUIRIES INBOX CONTROLLER
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  window.SKIP_AUTH_GUARD = true;
  const session = window.requireAdminSession();
  if (!session) return;

  const fallbackInquiries = [
    {
      id: "inq-101",
      senderName: "Sarah Khumalo",
      company: "Cape Town Films",
      email: "sarah@capetownfilms.co.za",
      phone: "+27 82 123 4567",
      reason: "script-request",
      reasonLabel: "Full Script PDF Request",
      message:
        "Hi Thato,\n\nWe recently reviewed The Red Horizon pitch deck and would love to request the full pilot script along with Episode 2 if available. Our development slate for next year leans heavily into high-concept sci-fi drama.",
      read: false,
      createdAt: "2026-11-29"
    },
    {
      id: "inq-102",
      senderName: "David van der Merwe",
      company: "Highveld Media",
      email: "david@highveldmedia.co.za",
      phone: "",
      reason: "collaboration",
      reasonLabel: "Co-Writing & Collaboration",
      message:
        "Hello Thato,\n\nLoved the tone on Neon Echoes. Let's connect for a quick call regarding co-developing a near-future thriller treatment.",
      read: false,
      createdAt: "2026-11-27"
    },
    {
      id: "inq-103",
      senderName: "Claire Beaumont",
      company: "Northstar Literary",
      email: "c.beaumont@northstarlit.example",
      phone: "+27 11 555 0194",
      reason: "representation",
      reasonLabel: "Representation Inquiry (Agent/Manager)",
      message:
        "Hi Thato,\n\nWe've been following your writing samples and would like to schedule an introductory chat about literary representation.",
      read: true,
      createdAt: "2026-11-21"
    }
  ];

  let inquiriesData = [];
  let activeTab = "all";
  let searchQuery = "";
  let selectedId = null;

  const listContainer = document.getElementById("inquiries-list");
  const readerPane = document.getElementById("inquiry-reader-pane");
  const searchInput = document.getElementById("inquiry-search-input");
  const tabs = document.querySelectorAll(".inbox-tab");
  const countLabel = document.getElementById("inquiries-count-label");
  const syncNote = document.getElementById("inquiries-sync-note");
  const markAllReadBtn = document.getElementById("mark-all-read-btn");
  const sidebarUnreadEl = document.getElementById("sidebar-unread-count");

  function updateUnreadBadge() {
    const unreadCount = inquiriesData.filter((i) => !i.read).length;
    if (sidebarUnreadEl) {
      sidebarUnreadEl.textContent = String(unreadCount);
    }
  }

  function getFilteredInquiries() {
    return inquiriesData.filter((item) => {
      if (activeTab === "unread" && item.read) return false;
      if (activeTab === "script-request" && item.reason !== "script-request") return false;
      if (activeTab === "representation" && item.reason !== "representation") return false;

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const text = [
          item.senderName,
          item.company,
          item.email,
          item.reasonLabel,
          item.message
        ]
          .join(" ")
          .toLowerCase();
        if (!text.includes(q)) return false;
      }

      return true;
    });
  }

  function renderReaderPane(item) {
    if (!readerPane) return;

    if (!item) {
      readerPane.innerHTML = `
        <div class="reader-empty-state">
          <h3>Select an Inquiry</h3>
          <p>Choose a message on the left to inspect full contact details and read the inquiry.</p>
        </div>
      `;
      return;
    }

    const phoneDisplay = item.phone && item.phone.trim() ? item.phone.trim() : "Not provided";
    const companyDisplay = item.company && item.company.trim() ? item.company.trim() : "Independent / Not provided";
    const safeEmail = encodeURIComponent(item.email || "");
    const safeSubject = encodeURIComponent(`Re: ${item.reasonLabel || "Portfolio Inquiry"}`);

    readerPane.innerHTML = `
      <div class="reader-header">
        <div>
          <h2>${window.escapeHTML(item.senderName)}</h2>
          <p class="reader-sub">Received on ${window.escapeHTML(item.createdAt || "Recent")}</p>
        </div>
        <div class="reader-actions">
          <button
            type="button"
            class="btn btn-secondary btn-sm"
            data-inquiry-action="toggle-read"
            data-id="${window.escapeHTML(item.id)}"
          >
            ${item.read ? "Mark Unread" : "Mark Read"}
          </button>
          ${
            item.email
              ? `<a href="mailto:${safeEmail}?subject=${safeSubject}" class="btn btn-primary btn-sm">Reply via Email</a>`
              : ""
          }
          <button
            type="button"
            class="btn btn-danger btn-sm"
            data-inquiry-action="delete"
            data-id="${window.escapeHTML(item.id)}"
          >
            Delete
          </button>
        </div>
      </div>

      <div class="reader-meta-grid">
        <div class="reader-meta-box">
          <span class="reader-meta-label">Email Address</span>
          <span class="reader-meta-value">${window.escapeHTML(item.email || "N/A")}</span>
        </div>
        <div class="reader-meta-box">
          <span class="reader-meta-label">Phone Number (Optional)</span>
          <span class="reader-meta-value">${window.escapeHTML(phoneDisplay)}</span>
        </div>
        <div class="reader-meta-box">
          <span class="reader-meta-label">Company / Production</span>
          <span class="reader-meta-value">${window.escapeHTML(companyDisplay)}</span>
        </div>
        <div class="reader-meta-box">
          <span class="reader-meta-label">Inquiry Category</span>
          <span class="reader-meta-value">${window.escapeHTML(item.reasonLabel || item.reason || "General")}</span>
        </div>
      </div>

      <div class="reader-message-body">${window.escapeHTML(item.message)}</div>
    `;
  }

  function renderInbox() {
    updateUnreadBadge();
    const filtered = getFilteredInquiries();

    if (countLabel) {
      countLabel.textContent = `Showing ${filtered.length} of ${inquiriesData.length} inquiries`;
    }

    if (!listContainer) return;

    if (!filtered.length) {
      listContainer.innerHTML = `<p class="empty-state">No inquiries match this filter.</p>`;
      renderReaderPane(null);
      return;
    }

    if (!filtered.some((i) => String(i.id) === String(selectedId))) {
      selectedId = filtered[0].id;
    }

    listContainer.innerHTML = filtered
      .map((item) => {
        const isSelected = String(item.id) === String(selectedId);
        return `
          <button
            type="button"
            class="inquiry-card-item ${item.read ? "" : "unread"} ${isSelected ? "selected" : ""}"
            data-select-id="${window.escapeHTML(item.id)}"
          >
            <div class="inquiry-item-top">
              <span class="inquiry-sender">${window.escapeHTML(item.senderName)}</span>
              <span class="inquiry-date">${window.escapeHTML(item.createdAt || "")}</span>
            </div>
            ${
              item.company
                ? `<div class="inquiry-company-line">${window.escapeHTML(item.company)}</div>`
                : ""
            }
            <p class="inquiry-preview-text">${window.escapeHTML(item.message)}</p>
            <span class="status-badge ${item.read ? "badge-success" : "badge-warning"}">
              ${item.read ? "Read" : "Unread"}
            </span>
          </button>
        `;
      })
      .join("");

    const activeItem = filtered.find((i) => String(i.id) === String(selectedId)) || null;
    renderReaderPane(activeItem);
  }

  async function toggleReadStatus(id) {
    const target = inquiriesData.find((i) => String(i.id) === String(id));
    if (!target) return;

    target.read = !target.read;
    renderInbox();

    try {
      await window.adminApiFetch(`/inquiries/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ read: target.read })
      });
      window.showAdminAlert(`Marked inquiry from ${target.senderName} as ${target.read ? "read" : "unread"}.`, "success");
    } catch (_err) {
      window.showAdminAlert(`Updated read status in local preview.`, "info");
    }
  }

  async function deleteInquiry(id) {
    const target = inquiriesData.find((i) => String(i.id) === String(id));
    if (!target) return;

    if (!window.confirm(`Delete inquiry from "${target.senderName}"?`)) return;

    inquiriesData = inquiriesData.filter((i) => String(i.id) !== String(id));
    if (String(selectedId) === String(id)) {
      selectedId = null;
    }
    renderInbox();

    try {
      await window.adminApiFetch(`/inquiries/${encodeURIComponent(id)}`, {
        method: "DELETE"
      });
      window.showAdminAlert("Inquiry deleted.", "success");
    } catch (_err) {
      window.showAdminAlert("Removed inquiry from local preview.", "info");
    }
  }

  listContainer.addEventListener("click", (e) => {
    const cardBtn = e.target.closest("[data-select-id]");
    if (!cardBtn) return;

    selectedId = cardBtn.getAttribute("data-select-id");
    const target = inquiriesData.find((i) => String(i.id) === String(selectedId));
    if (target && !target.read) {
      target.read = true;
    }
    renderInbox();
  });

  readerPane.addEventListener("click", (e) => {
    const actionBtn = e.target.closest("[data-inquiry-action]");
    if (!actionBtn) return;

    const action = actionBtn.getAttribute("data-inquiry-action");
    const id = actionBtn.getAttribute("data-id");

    if (action === "toggle-read") {
      toggleReadStatus(id);
    } else if (action === "delete") {
      deleteInquiry(id);
    }
  });

  markAllReadBtn.addEventListener("click", async () => {
    inquiriesData.forEach((item) => {
      item.read = true;
    });
    renderInbox();

    try {
      await window.adminApiFetch("/inquiries/mark-all-read", { method: "PATCH" });
      window.showAdminAlert("All inquiries marked as read.", "success");
    } catch (_err) {
      window.showAdminAlert("Marked all messages as read in local preview.", "info");
    }
  });

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeTab = tab.getAttribute("data-tab") || "all";
      renderInbox();
    });
  });

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value || "";
    renderInbox();
  });

  async function loadInquiries() {
    try {
      const res = await window.adminApiFetch("/inquiries");
      inquiriesData = Array.isArray(res) ? res : res.inquiries || [];
      if (syncNote) syncNote.textContent = "Synced with /api/inquiries";
    } catch (_err) {
      inquiriesData = fallbackInquiries.map((item) => ({ ...item }));
      if (syncNote) {
        syncNote.textContent = "Preview mode: using sample inquiries until /api/inquiries is connected.";
      }
    }

    if (inquiriesData.length > 0 && !selectedId) {
      selectedId = inquiriesData[0].id;
    }
    renderInbox();
  }

  loadInquiries();
});
