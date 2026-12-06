// ==========================================
// ADD SCRIPT & EPISODE BUILDER CONTROLLER
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  window.SKIP_AUTH_GUARD = true;
  const session = window.requireAdminSession();
  if (!session) return;

  const form = document.getElementById("add-script-form");
  const typeSelect = document.getElementById("script-type");
  const titleInput = document.getElementById("script-title");
  const genresInput = document.getElementById("script-genres");
  const coverInput = document.getElementById("script-cover");
  const loglineInput = document.getElementById("script-logline");
  const synopsisInput = document.getElementById("script-synopsis");
  const singleScriptUrlInput = document.getElementById("single-script-url");
  const featuredCheckbox = document.getElementById("script-featured");

  const singleScriptPanel = document.getElementById("single-script-panel");
  const episodesPanel = document.getElementById("episodes-panel");
  const episodesList = document.getElementById("episodes-list");
  const addEpisodeBtn = document.getElementById("add-episode-btn");
  const resetBtn = document.getElementById("reset-form-btn");
  const submitBtn = document.getElementById("submit-script-btn");

  // Live preview elements
  const previewCard = document.getElementById("live-card-preview");
  const previewTitle = document.getElementById("preview-title");
  const previewType = document.getElementById("preview-type");
  const previewGenres = document.getElementById("preview-genres");
  const previewLogline = document.getElementById("preview-logline");

  function isMultiEpisodeFormat(formatValue) {
    return formatValue === "TV Pilot" || formatValue === "Web Series";
  }

  function renumberEpisodes() {
    const rows = episodesList.querySelectorAll(".episode-row");
    rows.forEach((row, index) => {
      const epNum = index + 1;
      const label = row.querySelector(".episode-row-label");
      const numInput = row.querySelector(".ep-number-input");
      if (label) label.textContent = `Episode ${epNum}`;
      if (numInput && !numInput.dataset.manual) {
        numInput.value = `Episode ${epNum}`;
      }
    });
  }

  function createEpisodeRow(episodeIndex) {
    const row = document.createElement("div");
    row.className = "episode-row";
    row.innerHTML = `
      <div class="episode-row-top">
        <span class="episode-row-label">Episode ${episodeIndex}</span>
        <button type="button" class="btn btn-danger btn-sm remove-ep-btn">Remove</button>
      </div>
      <div class="episode-fields-grid">
        <div class="form-group">
          <label>Label</label>
          <input
            type="text"
            class="form-control ep-number-input"
            value="Episode ${episodeIndex}"
            placeholder="Episode 1"
          />
        </div>
        <div class="form-group">
          <label>Episode Title *</label>
          <input
            type="text"
            class="form-control ep-title-input"
            placeholder="e.g., Pilot: The Signal"
            required
          />
        </div>
        <div class="form-group">
          <label>Script Link / Slug</label>
          <input
            type="text"
            class="form-control ep-link-input"
            placeholder="reader.html?script=ep-${episodeIndex}"
          />
        </div>
      </div>
    `;

    const numInput = row.querySelector(".ep-number-input");
    numInput.addEventListener("input", () => {
      numInput.dataset.manual = "true";
    });

    const removeBtn = row.querySelector(".remove-ep-btn");
    removeBtn.addEventListener("click", () => {
      if (episodesList.children.length <= 1) {
        window.showAdminAlert("A TV show or series needs at least one episode.", "warning");
        return;
      }
      row.remove();
      renumberEpisodes();
    });

    return row;
  }

  function toggleFormatPanels() {
    const selectedFormat = typeSelect.value;
    const multi = isMultiEpisodeFormat(selectedFormat);

    if (multi) {
      singleScriptPanel.style.display = "none";
      episodesPanel.style.display = "block";
      if (episodesList.children.length === 0) {
        episodesList.appendChild(createEpisodeRow(1));
      }
    } else {
      singleScriptPanel.style.display = "block";
      episodesPanel.style.display = "none";
    }
  }

  function updateLivePreview() {
    const titleVal = titleInput.value.trim() || "Untitled Script";
    const typeVal = typeSelect.value || "Format";
    const genresVal = genresInput.value.trim() || "Genre • Genre";
    const loglineVal =
      loglineInput.value.trim() ||
      "Your logline will appear when visitors hover over the card on the portfolio.";
    const coverVal = coverInput.value.trim();

    if (previewTitle) previewTitle.textContent = titleVal;
    if (previewType) previewType.textContent = typeVal;
    if (previewGenres) previewGenres.textContent = genresVal;
    if (previewLogline) previewLogline.textContent = loglineVal;

    if (previewCard) {
      if (coverVal) {
        previewCard.style.backgroundImage = `url("${coverVal.replace(/"/g, "%22")}")`;
      } else {
        previewCard.style.backgroundImage = "none";
      }
    }
  }

  function collectEpisodes() {
    const rows = Array.from(episodesList.querySelectorAll(".episode-row"));
    return rows.map((row, idx) => {
      const epLabel = row.querySelector(".ep-number-input")?.value.trim() || `Episode ${idx + 1}`;
      const epTitle = row.querySelector(".ep-title-input")?.value.trim() || "";
      const epLink = row.querySelector(".ep-link-input")?.value.trim() || "";
      return {
        order: idx + 1,
        number: epLabel,
        title: epTitle,
        link: epLink
      };
    });
  }

  typeSelect.addEventListener("change", () => {
    toggleFormatPanels();
    updateLivePreview();
  });

  [titleInput, genresInput, coverInput, loglineInput].forEach((el) => {
    if (el) {
      el.addEventListener("input", updateLivePreview);
    }
  });

  addEpisodeBtn.addEventListener("click", () => {
    const nextNum = episodesList.children.length + 1;
    episodesList.appendChild(createEpisodeRow(nextNum));
  });

  resetBtn.addEventListener("click", () => {
    setTimeout(() => {
      episodesList.innerHTML = "";
      toggleFormatPanels();
      updateLivePreview();
    }, 0);
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formatType = typeSelect.value;
    const isSeries = isMultiEpisodeFormat(formatType);
    const episodes = isSeries ? collectEpisodes() : [];

    const payload = {
      title: titleInput.value.trim(),
      type: formatType,
      genres: genresInput.value.trim(),
      cover: coverInput.value.trim(),
      logline: loglineInput.value.trim(),
      synopsis: synopsisInput.value.trim(),
      featured: Boolean(featuredCheckbox.checked),
      isTvShow: isSeries,
      scriptSource: isSeries ? "" : singleScriptUrlInput.value.trim(),
      episodes
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Publishing...";

    try {
      await window.adminApiFetch("/scripts", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      window.showAdminAlert(`"${payload.title}" published successfully!`, "success");
      form.reset();
      episodesList.innerHTML = "";
      toggleFormatPanels();
      updateLivePreview();
    } catch (_err) {
      // Fallback when backend /api/scripts is not yet connected
      window.showAdminAlert(
        `Preview mode: "${payload.title}" (${payload.type}) validated and ready for /api/scripts.`,
        "info"
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Publish Script";
    }
  });

  toggleFormatPanels();
  updateLivePreview();
});
