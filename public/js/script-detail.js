// ==========================================
// SCRIPT DETAIL & DYNAMIC LOADER LOGIC
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  // Mock comprehensive database registry for demo frontend testing
  // (This will later be replaced by direct Supabase fetching)
  const scriptDatabase = {
    'red-horizon': {
      title: 'The Red Horizon',
      type: 'TV Pilot',
      genres: 'Drama • Sci-Fi',
      cover: './images/covers/red-horizon-cover.jpg',
      logline: 'When an isolated communication outpost picks up an ancient human radio broadcast from deep space, a cynical technician must decipher it before a militarized corporate fleet destroys the signal source.',
      synopsis: 'Set against the backdrop of the outer Jovian research rings, The Red Horizon explores themes of first contact, corporate militarization of deep space, and psychological isolation. Lead technician Dr. Sibusiso Mthembu faces an impossible dilemma when the decrypted signal reveals not just data, but coordinates pointing directly toward Earth\'s classified defense grid.',
      isTvShow: true,
      episodes: [
        { number: 'Episode 1', title: 'Pilot: The Signal', link: 'reader.html?script=red-horizon-ep1' },
        { number: 'Episode 2', title: 'Frequency Response', link: 'reader.html?script=red-horizon-ep2' },
        { number: 'Episode 3', title: 'Event Horizon Protocol', link: 'reader.html?script=red-horizon-ep3' }
      ]
    },
    'neon-echoes': {
      title: 'Neon Echoes',
      type: 'Feature Film',
      genres: 'Sci-Fi • Thriller',
      cover: './images/covers/neon-echoes-cover.jpg',
      logline: 'A detective specializing in synthetic memory extraction falls down a dangerous rabbit hole after discovering a murder memory that technically belongs to her own deceased twin sister.',
      synopsis: 'In a rain-slicked neon metropolis where memories can be traded like currency on black-market neural servers, Detective Naledi Khumalo uncovers a systemic conspiracy reaching the highest levels of the corporate directorate. As her own neural implants begin bleeding foreign recollections, she must solve the homicide before her own identity dissolves.',
      isTvShow: false,
      pdfLink: 'reader.html?script=neon-echoes-full'
    },
    'behind-the-screen': {
      title: 'Behind the Screen',
      type: 'Web Series',
      genres: 'Comedy • Satire',
      cover: './images/covers/behind-screen-cover.jpg',
      logline: 'Four struggling production assistants accidentally record an A-list actor\'s meltdown and must somehow navigate Hollywood egos, blackmail threats, and terrible catering to secure a promotion.',
      synopsis: 'A fast-paced workplace comedy satire exposing the absolute chaos behind blockbuster film shoots in Cape Town and Johannesburg.',
      isTvShow: true,
      episodes: [
        { number: 'Episode 1', title: 'Craft Services Crisis', link: 'reader.html?script=bts-ep1' },
        { number: 'Episode 2', title: 'The Trailer Tantrum', link: 'reader.html?script=bts-ep2' }
      ]
    },
    'shadow-work': {
      title: 'Shadow Work',
      type: 'Feature Film',
      genres: 'Thriller • Mystery',
      cover: './images/covers/shadow-work-cover.jpg',
      logline: 'An expert art restorer uncovers a hidden message embedded underneath a masterpiece painting, accidentally triggering a deadly game of cat-and-mouse with a secret society.',
      synopsis: 'A taut psychological thriller blending fine-art restoration with cryptographic history and high-stakes espionage.',
      isTvShow: false,
      pdfLink: 'reader.html?script=shadow-work-full'
    }
  };

  // Parse URL query parameters to get script ID
  const urlParams = new URLSearchParams(window.location.search);
  const scriptId = urlParams.get('id') || 'red-horizon'; // Default fallback

  const data = scriptDatabase[scriptId];

  if (data) {
    // Populate UI elements dynamically
    document.title = `${data.title} | Script Details`;
    
    const coverCard = document.querySelector('.detail-cover-card');
    if (coverCard) coverCard.style.backgroundImage = `url('${data.cover}')`;

    const titleEl = document.getElementById('script-title');
    if (titleEl) titleEl.textContent = data.title;

    // Build format type & genre badges
    const genreEl = document.getElementById('script-genre');
    if (genreEl) {
      genreEl.innerHTML = `<span class="script-type" style="margin-right: 0.5rem;">${data.type}</span> <span style="color: var(--text-muted);">${data.genres}</span>`;
    }

    const loglineEl = document.getElementById('script-logline');
    if (loglineEl) loglineEl.textContent = data.logline;

    const synopsisEl = document.getElementById('script-full-desc');
    if (synopsisEl) synopsisEl.textContent = data.synopsis;

    // Handle Conditional Actions (Movie vs. TV Show)
    const actionContainer = document.getElementById('action-btn-container');
    const episodeSection = document.getElementById('episode-section');

    if (data.isTvShow) {
      // TV Show: Button starts Episode 1, and show episode list
      if (actionContainer) {
        const firstEpLink = data.episodes && data.episodes.length > 0 ? data.episodes[0].link : '#';
        actionContainer.innerHTML = `<a href="${firstEpLink}" class="cta-button">Start Episode 1</a>`;
      }

      if (episodeSection && data.episodes) {
        episodeSection.style.display = 'block';
        const stackContainer = episodeSection.querySelector('.episode-cards-stack');
        if (stackContainer) {
          stackContainer.innerHTML = data.episodes.map(ep => `
            <div class="episode-item">
              <div>
                <span class="ep-number">${ep.number}</span>
                <h4>${ep.title}</h4>
              </div>
              <a href="${ep.link}" class="read-btn">Read Script</a>
            </div>
          `).join('');
        }
      }
    } else {
      // Movie / Short Film: Button opens full script, hide episode list
      if (actionContainer) {
        actionContainer.innerHTML = `<a href="${data.pdfLink}" class="cta-button">Read Full Script PDF</a>`;
      }
      if (episodeSection) {
        episodeSection.style.display = 'none';
      }
    }
  } else {
    // Handle missing/invalid script ID gracefully
    const mainContainer = document.querySelector('.detail-container');
    if (mainContainer) {
      mainContainer.innerHTML = `
        <div style="text-align: center; padding: 4rem 0;">
          <h2>Script Not Found</h2>
          <p style="color: var(--text-muted); margin: 1rem 0 2rem;">The script you are looking for does not exist or has been removed.</p>
          <a href="projects.html" class="cta-button">Back to Archive</a>
        </div>
      `;
    }
  }
});
