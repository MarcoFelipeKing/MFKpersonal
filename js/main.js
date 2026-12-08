/* marcofelipeking.com — site behaviour (no dependencies) */
(function () {
  'use strict';

  const root = document.documentElement;
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  /* ---------- Theme ---------- */
  const themeBtn = document.getElementById('themeToggle');
  const currentTheme = () => root.getAttribute('data-theme') || (darkQuery.matches ? 'dark' : 'light');
  const syncThemeButton = () => {
    const dark = currentTheme() === 'dark';
    themeBtn.setAttribute('aria-pressed', String(dark));
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  };
  themeBtn.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
    syncThemeButton();
  });
  darkQuery.addEventListener('change', syncThemeButton);
  syncThemeButton();

  /* ---------- Mobile navigation ---------- */
  const header = document.querySelector('.site-header');
  const menuBtn = document.getElementById('menuToggle');
  const setMenu = (open) => {
    header.classList.toggle('nav-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuBtn.addEventListener('click', () => setMenu(!header.classList.contains('nav-open')));
  document.querySelectorAll('.nav-links a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Highlight the section in view ---------- */
  const navLinks = new Map([...document.querySelectorAll('.nav-links a[href^="#"]')].map((a) => [a.hash.slice(1), a]));
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.removeAttribute('aria-current'));
        navLinks.get(entry.target.id)?.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- Click-to-load YouTube (no third-party requests until asked) ---------- */
  document.querySelectorAll('.yt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.id}?autoplay=1&rel=0`;
      iframe.title = btn.dataset.title;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      btn.replaceWith(iframe);
      iframe.focus();
    });
  });

  /* ---------- Publications ---------- */
  const pubList = document.getElementById('pubList');
  const pubUpdated = document.getElementById('pubUpdated');
  const copyStatus = document.getElementById('copyStatus');
  const lightbox = document.getElementById('figureLightbox');
  let pubs = [];

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const venue = (p) => `${p.volume || ''}${p.issue ? `(${p.issue})` : ''}${p.pages ? `${p.volume ? ', ' : ''}${p.pages}` : ''}`;

  const citation = (p) =>
    `${p.authors.map((a) => a.name).join(', ')} (${p.year}). ${p.title}. ${p.journal}, ${venue(p)}. https://doi.org/${p.doi}`;

  const bibtex = (p) => {
    const fields = [
      ['author', p.authors.map((a) => a.name).join(' and ')],
      ['title', `{${p.title}}`],
      ['journal', p.journal],
      ['year', p.year],
      ['volume', p.volume],
      ['number', p.issue],
      ['pages', p.pages && p.pages.replace('–', '--')],
      ['doi', p.doi],
    ].filter(([, v]) => v);
    return `@article{${p.id.replace(/-/g, '')},\n${fields.map(([k, v]) => `  ${k.padEnd(7)} = {${v}}`).join(',\n')}\n}`;
  };

  const pubCard = (p, i) => {
    const authors = p.authors.map((a) => (a.self ? `<span class="me">${esc(a.name)}</span>` : esc(a.name))).join(', ');
    const chips = [
      p.badge === 'New' ? `<span class="chip chip-new">New</span>` : p.badge ? `<span class="chip chip-badge">${esc(p.badge)}</span>` : '',
      p.openAccess ? `<span class="chip chip-oa"><i class="fas fa-lock-open" aria-hidden="true"></i> Open access</span>` : '',
    ].join('');
    const links = [
      `<a class="pub-btn" href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener"><i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i> Article</a>`,
      p.pdf ? `<a class="pub-btn" href="${esc(p.pdf)}" target="_blank" rel="noopener"><i class="fas fa-file-pdf" aria-hidden="true"></i> Accepted manuscript</a>` : '',
      p.preprint ? `<a class="pub-btn" href="${esc(p.preprint)}" target="_blank" rel="noopener"><i class="fas fa-file-lines" aria-hidden="true"></i> Preprint</a>` : '',
      `<button class="pub-btn" type="button" data-copy="cite" data-index="${i}"><i class="fas fa-quote-left" aria-hidden="true"></i> Copy citation</button>`,
      `<button class="pub-btn" type="button" data-copy="bibtex" data-index="${i}"><i class="fas fa-code" aria-hidden="true"></i> BibTeX</button>`,
    ].join('');

    return `
      <li class="pub" id="pub-${esc(p.id)}">
        ${p.image ? `
        <figure class="pub-figure">
          <button class="pub-zoom" type="button" data-index="${i}" aria-label="Enlarge figure from: ${esc(p.title)}">
            <img src="${esc(p.image)}" alt="${esc(p.imageAlt)}" loading="lazy" decoding="async">
            <span class="zoom-hint" aria-hidden="true"><i class="fas fa-expand"></i></span>
          </button>
          ${p.imageCredit ? `<figcaption>${esc(p.imageCredit)}</figcaption>` : ''}
        </figure>` : ''}
        <div class="pub-body">
          <div class="pub-meta">
            <span class="year">${p.year}</span>
            ${p.citations ? `<span>${p.citations} citations</span>` : ''}
            ${chips}
          </div>
          <h3 class="pub-title"><a href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener">${esc(p.title)}</a></h3>
          <p class="pub-authors">${authors}</p>
          <p class="pub-venue"><em>${esc(p.journal)}</em> ${esc(venue(p))}</p>
          ${p.abstract ? `
          <details class="pub-abstract">
            <summary><i class="fas fa-chevron-right" aria-hidden="true"></i> ${esc(p.abstractLabel || 'Abstract')}</summary>
            <p>${esc(p.abstract)}</p>
          </details>` : ''}
          <div class="pub-actions">${links}</div>
        </div>
      </li>`;
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
  };

  const openFigure = (p) => {
    const img = lightbox.querySelector('img');
    img.src = p.image;
    img.alt = p.imageAlt || '';
    lightbox.querySelector('[data-lb="title"]').textContent = p.title;
    lightbox.querySelector('[data-lb="credit"]').textContent = p.imageCredit || '';
    lightbox.querySelector('[data-lb="link"]').href = `https://doi.org/${p.doi}`;
    lightbox.showModal();
  };

  if (lightbox) {
    lightbox.querySelector('[data-lb="close"]').addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });
  }

  pubList.addEventListener('click', async (e) => {
    const zoom = e.target.closest('.pub-zoom');
    if (zoom) { openFigure(pubs[zoom.dataset.index]); return; }

    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    const p = pubs[btn.dataset.index];
    const isBib = btn.dataset.copy === 'bibtex';
    await copyText(isBib ? bibtex(p) : citation(p));
    const original = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i> Copied';
    btn.classList.add('copied');
    copyStatus.textContent = `${isBib ? 'BibTeX' : 'Citation'} copied to clipboard`;
    setTimeout(() => { btn.innerHTML = original; btn.classList.remove('copied'); }, 2000);
  });

  /* Show the most recent few; the rest open with one button (or when a link points at one) */
  const PUBS_SHOWN = 4;
  const pubMore = document.getElementById('pubMore');
  const showAllPubs = () => {
    pubList.querySelectorAll('.pub[hidden]').forEach((li) => { li.hidden = false; });
    if (pubMore) { pubMore.hidden = true; pubMore.setAttribute('aria-expanded', 'true'); }
  };
  const revealTarget = () => {
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target && target.matches('.pub[hidden]')) { showAllPubs(); target.scrollIntoView(); }
  };
  function collapsePubs() {
    const items = [...pubList.querySelectorAll('.pub')];
    if (!pubMore || items.length <= PUBS_SHOWN) return;
    items.slice(PUBS_SHOWN).forEach((li) => { li.hidden = true; });
    pubMore.textContent = `Show all ${items.length} publications`;
    pubMore.hidden = false;
    revealTarget();
  }
  if (pubMore) {
    pubMore.addEventListener('click', () => {
      const first = pubList.querySelector('.pub[hidden]');
      showAllPubs();
      first?.querySelector('a, button')?.focus();
    });
  }
  window.addEventListener('hashchange', revealTarget);

  fetch('data/publications.json')
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => {
      pubs = data.publications;
      pubList.innerHTML = pubs.map(pubCard).join('');
      collapsePubs();
      if (data.lastUpdated && pubUpdated) {
        const d = new Date(data.lastUpdated);
        pubUpdated.textContent = `List updated ${d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}`;
      }
    })
    .catch(() => {
      pubList.innerHTML = `<li class="pub-status">Publications could not be loaded. See the full list on <a href="https://scholar.google.com/citations?user=avLSE_oAAAAJ" target="_blank" rel="noopener">Google Scholar</a>.</li>`;
    });
})();
