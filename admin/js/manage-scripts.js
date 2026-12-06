// ==========================================
// MANAGE SCRIPTS ARCHIVE CONTROLLER
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  window.SKIP_AUTH_GUARD = true;
  const session = window.requireAdminSession();
  if (!session) return;

  const fallbackScripts = [
    {
      id: "red-horizon",
      title: "The Red Horizon",
      type: "TV Pilot",
      genres: "Drama • Sci-Fi",
      cover: "../public/images/covers/red-horizon-cover.jpg",
      logline:
        "When an isolated communication outpost picks up an ancient human radio broadcast from deep space, a cynical technician must decipher it before a militarized fleet arrives.",
      synopsis:
        "Set against the outer Jovian research rings, The Red Horizon explores first contact, corporate militarization, and psychological isolation.",
      featured: true,
      isTvShow: true,
      episodes: [
        { number: "Episode 1", title: "Pilot: The Signal" },
        { number: "Episode 2", title: "Frequency Response" },
        { number: "Episode 3", title: "Event Horizon Protocol" }
      ]
    },
    {
      id: "neon-echoes",
      title: "Neon Echoes",
      type: "Feature Film",
      genres: "Sci-Fi • Thriller",
      cover: "../public/images/covers/neon-echoes-cover.jpg",
      logline:
        "A detective specializing in synthetic memory extraction falls down a dangerous rabbit hole after discovering a murder memory belonging to her deceased twin sister.",
      synopsis:
        "In a rain-slicked neon metropolis where memories are traded on black-market servers, Detective Naledi Khumalo uncovers a deep conspiracy.",
      featured: true,
      isTvShow: false,
      episodes: []
    },
    {
      id: "behind-the-screen",
      title: "Behind the Screen",
      type: "Web Series",
      genres: "Comedy • Satire",
      cover: "../public/images/covers/behind-screen-cover.jpg",
      logline:
        "Four struggling production assistants accidentally record an A-list actor's meltdown and must navigate Hollywood egos to secure a promotion.",
      synopsis:
        "A workplace comedy satire exposing behind-the-scenes chaos on high-budget shoots.",
      featured: true,
      isTvShow: true,
      episodes: [
        { number: "Episode 1", title: "Craft Services Crisis" },
        { number: "Episode 2", title: "The Trailer Tantrum" }
      ]
    },
    {
      id: "shadow-work",
      title: "Shadow Work",
      type: "Feature Film",
      genres: "Thriller • Mystery",
      cover: "../public/images/covers/shadow-work-cover.jpg",
      logline:
        "An expert art restorer uncovers a hidden message embedded underneath a masterpiece painting, triggering a deadly game with a secret society.",
      synopsis:
        "A psychological thriller combining art restoration, hidden ciphers, and high-stakes espionage.",
      featured: true,
      isTvShow: false,
      episodes: []
    },
    {
      id: "last-call-at-orbit",
      title: "Last Call at Orbit",
      type: "Short Film",
      genres: "Drama • Sci-Fi",
      cover: "../public/images/covers/last-call-cover.jpg",
      logline:
        "Two estranged siblings share one final drink inside a decaying orbital station hours before mandatory evacuation.",
      synopsis:
        "An intimate character drama set inside a decommissioned space station.",
      featured: false,
      isTvShow: false,
      episodes: []
    }
  ];

  let scriptsData = [];
  let activeFilter = "all";
  let searchQuery = "";

  const tableBody = document.getElementById("scripts-table-body");
  const searchInput = document.getElementById("script-search-input");
  const filterPills = document.querySelectorAll(".filter-pill");
  const resultCountEl = document.getElementById("scripts-result-count");
  const syncNoteEl = document.getElementById("scripts-sync-note");
  const sidebarCountEl = document.getElementById("sidebar-script-count");

  // Edit Modal elements
  const editModal = document.getElementById("edit-script-modal");
  const editForm = document.getElementById("edit-script-form");
  const closeModalBtn = document.getElementById("close-edit-modal");
  const cancelModalBtn = document.getElementById("cancel-edit-btn");
  const modalBackdrop = document.getElementById("edit-modal-backdrop");

  function isSeriesScript(script) {
    return Boolean(script.isTvShow) || /tv|series/i.test(script.type || "");
  }

  function getFilteredScripts() {
    return scriptsData.filter((script) => {
      const series = isSeriesScript(script);

      if (activeFilter === "featured" && !script.featured) return false;
      if (activeFilter === "series" && !series) return false;
      if (activeFilter === "film" && series) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const haystack = [
          script.title,
          script.type,
          script.genres,
          script.logline
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }

  function updateSidebarBadge() {
    if (sidebarCountEl) {
      sidebarCountEl.textContent = String(scriptsData.length);
    }
  }

  function renderTable() {
    if (!tableBody) return;
    updateSidebarBadge();

    const filtered = getFilteredScripts();
    if (resultCountEl) {
      resultCountEl.textContent = `Showing ${filtered.length} of ${scriptsData.length} scripts`;
    }

    if (!filtered.length) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6" class="empty-state">No scripts match your current search or filter.</td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = filtered
      .map((script) => {
        const series = isSeriesScript(script);
        const epCount = Array.isArray(script.episodes) ? script.episodes.length : 0;
        const structureLabel = series
          ? `<span class="status-badge badge-accent">${epCount || "Multi"} Episode${epCount === 1 ? "" : "s"}</span>`
          : `<span class="status-badge badge-success">Single Script</span>`;

        const safeCover = script.cover
          ? `style="background-image: url('${window.escapeHTML(script.cover)}')"`
          : "";

        return `
          <tr data-id="${window.escapeHTML(script.id)}">
            <td>
              <div class="script-thumb" ${safeCover}></div>
            </td>
            <td>
              <div class="title-cell-wrap">
                <div>
                  <span class="row-script-title">${window.escapeHTML(script.title)}</span>
                  <span class="status-badge badge-accent" style="margin-left: 0.4rem;">${window.escapeHTML(script.type)}</span>
                </div>
                <p class="row-script-logline">${window.escapeHTML(script.logline)}</p>
              </div>
            </td>
            <td>${window.escapeHTML(script.genres)}</td>
            <td>${structureLabel}</td>
            <td>
              <button
                type="button"
                class="featured-toggle-btn ${script.featured ? "is-featured" : ""}"
                data-action="toggle-featured"
                data-id="${window.escapeHTML(script.id)}"
              >
                ${script.featured ? "Featured" : "Not Featured"}
              </button>
            </td>
            <td class="actions-col">
              <div class="row-actions">
                <a
                  href="../public/script-detail.html?id=${encodeURIComponent(script.id)}"
                  target="_blank"
                  rel="noopener"
                  class="btn btn-secondary btn-sm"
                >
                  Preview
                </a>
                <button
                  type="button"
                  class="btn btn-secondary btn-sm"
                  data-action="edit"
                  data-id="${window.escapeHTML(script.id)}"
                >
                  Edit
                </button>
                <button
                  type="button"
                  class="btn btn-danger btn-sm"
                  data-action="delete"
                  data-id="${window.escapeHTML(script.id)}"
                >
                  Delete
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function openEditModal(scriptId) {
    const target = scriptsData.find((s) => String(s.id) === String(scriptId));
    if (!target || !editModal) return;

    document.getElementById("edit-script-id").value = target.id;
    document.getElementById("edit-script-title").value = target.title || "";
    document.getElementById("edit-script-type").value = target.type || "Feature Film";
    document.getElementById("edit-script-genres").value = target.genres || "";
    document.getElementById("edit-script-cover").value = target.cover || "";
    document.getElementById("edit-script-logline").value = target.logline || "";
    document.getElementById("edit-script-synopsis").value = target.synopsis || "";
    document.getElementById("edit-script-featured").checked = Boolean(target.featured);

    editModal.classList.add("open");
    editModal.setAttribute("aria-hidden", "false");
  }

  function closeEditModal() {
    if (!editModal) return;
    editModal.classList.remove("open");
    editModal.setAttribute("aria-hidden", "true");
  }

  async function toggleFeatured(scriptId) {
    const target = scriptsData.find((s) => String(s.id) === String(scriptId));
    if (!target) return;

    const nextFeatured = !target.featured;
    target.featured = nextFeatured;
    renderTable();

    try {
      await window.adminApiFetch(`/scripts/${encodeURIComponent(scriptId)}`, {
        method: "PATCH",
        body: JSON.stringify({ featured: nextFeatured })
      });
      window.showAdminAlert(
        `"${target.title}" ${nextFeatured ? "added to" : "removed from"} homepage carousel.`,
        "success"
      );
    } catch (_err) {
      window.showAdminAlert(
        `Updated "${target.title}" featured status in local preview.`,
        "info"
      );
    }
  }

  async function deleteScript(scriptId) {
    const target = scriptsData.find((s) => String(s.id) === String(scriptId));
    if (!target) return;

    const confirmed = window.confirm(
      `Delete "${target.title}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    scriptsData = scriptsData.filter((s) => String(s.id) !== String(scriptId));
    renderTable();

    try {
      await window.adminApiFetch(`/scripts/${encodeURIComponent(scriptId)}`, {
        method: "DELETE"
      });
      window.showAdminAlert(`"${target.title}" deleted.`, "success");
    } catch (_err) {
      window.showAdminAlert(`Removed "${target.title}" from local preview list.`, "info");
    }
  }

  editForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("edit-script-id").value;
    const target = scriptsData.find((s) => String(s.id) === String(id));
    if (!target) return;

    const updatedFields = {
      title: document.getElementById("edit-script-title").value.trim(),
      type: document.getElementById("edit-script-type").value,
      genres: document.getElementById("edit-script-genres").value.trim(),
      cover: document.getElementById("edit-script-cover").value.trim(),
      logline: document.getElementById("edit-script-logline").value.trim(),
      synopsis: document.getElementById("edit-script-synopsis").value.trim(),
      featured: document.getElementById("edit-script-featured").checked
    };
    updatedFields.isTvShow = isSeriesScript(updatedFields);

    Object.assign(target, updatedFields);
    renderTable();
    closeEditModal();

    try {
      await window.adminApiFetch(`/scripts/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: JSON.stringify(updatedFields)
      });
      window.showAdminAlert(`Saved changes to "${target.title}".`, "success");
    } catch (_err) {
      window.showAdminAlert(`Saved "${target.title}" changes in local preview.`, "info");
    }
  });

  tableBody.addEventListener("click", (e) => {
    const actionEl = e.target.closest("[data-action]");
    if (!actionEl) return;

    const action = actionEl.getAttribute("data-action");
    const id = actionEl.getAttribute("data-id");

    if (action === "toggle-featured") {
      toggleFeatured(id);
    } else if (action === "edit") {
      openEditModal(id);
    } else if (action === "delete") {
      deleteScript(id);
    }
  });

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      filterPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      activeFilter = pill.getAttribute("data-filter") || "all";
      renderTable();
    });
  });

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value || "";
    renderTable();
  });

  [closeModalBtn, cancelModalBtn, modalBackdrop].forEach((el) => {
    if (el) el.addEventListener("click", closeEditModal);
  });

  async function loadScripts() {
    try {
      const response = await window.adminApiFetch("/scripts");
      scriptsData = Array.isArray(response) ? response : response.scripts || [];
      if (syncNoteEl) syncNoteEl.textContent = "Synced with /api/scripts";
    } catch (_err) {
      scriptsData = fallbackScripts.map((item) => ({
        ...item,
        episodes: [...item.episodes]
      }));
      if (syncNoteEl) {
        syncNoteEl.textContent = "Preview mode: using sample scripts until /api/scripts is connected.";
      }
    }
    renderTable();
  }

  loadScripts();
});
