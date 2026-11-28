import { BRAND_LINES, CATALOG_LINES } from './catalog-data.js';

function initAgeGate() {
  const dialog = document.getElementById('age-gate-dialog');
  if (!dialog) return;
  if (sessionStorage.getItem('vb_age_verified') === 'true') return;

  dialog.showModal();
  dialog.addEventListener('cancel', (e) => {
    if (sessionStorage.getItem('vb_age_verified') !== 'true') e.preventDefault();
  });

  document.getElementById('age-confirm-btn')?.addEventListener('click', () => {
    sessionStorage.setItem('vb_age_verified', 'true');
    dialog.close();
  });
  document.getElementById('age-deny-btn')?.addEventListener('click', () => {
    const msg = document.getElementById('age-deny-msg');
    if (msg) msg.hidden = false;
  });
}

function renderHeader(currentLineId) {
  const headerEl = document.getElementById('site-header-mount');
  if (!headerEl) return;

  const lineLinks = BRAND_LINES.map(
    (l) => `
      <a href="${l.href}" class="nav-dropdown__item ${l.id === currentLineId ? 'is-current' : ''}">
        <span class="nav-dropdown__dot" style="background: ${l.accent}"></span>
        <span>
          <strong>${l.name}</strong>
          <small>${l.tag}</small>
        </span>
      </a>`
  ).join('');

  const mobileLinks = BRAND_LINES.map(
    (l) => `<a href="${l.href}" class="${l.id === currentLineId ? 'is-current' : ''}">${l.name} — ${l.tag}</a>`
  ).join('');

  headerEl.innerHTML = `
    <div class="header-pill">
      <a href="index.html" class="brand-mark" aria-label="Velho Barreiro e VB Vibe - Início">
        <span class="brand-mark__emblem" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M5 14A7 7 0 0 1 19 14H5Z" fill="currentColor" />
            <path d="M3 17.5C5.2 19.5 7.4 15.5 9.6 17.5C11.8 19.5 14.2 15.5 16.4 17.5C18.2 19.1 19.8 17.2 21 17.5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" />
          </svg>
        </span>
        <span class="brand-mark__text">
          <span class="brand-mark__title">VELHO BARREIRO</span>
          <span class="brand-mark__sub">&amp; VB VIBE</span>
        </span>
      </a>

      <nav class="site-nav" aria-label="Navegação principal">
        <a href="index.html">Início</a>
        <div class="nav-dropdown">
          <button type="button" class="nav-dropdown__trigger" aria-expanded="false">
            Nossas Linhas <span aria-hidden="true">▾</span>
          </button>
          <div class="nav-dropdown__menu" role="menu">
            ${lineLinks}
          </div>
        </div>
        <a href="index.html#experiencia-3d">Experiência 3D</a>
        <a href="index.html#sobre">Sobre a Marca</a>
        <a href="index.html#onde-comprar">Onde Comprar</a>
      </nav>

      <a href="index.html#experiencia-3d" class="header-cta">Explorar VB Vibe 3D</a>

      <button type="button" class="menu-toggle" id="menu-toggle" aria-expanded="false" aria-controls="mobile-drawer" aria-label="Abrir menu">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
          <line x1="4" y1="7" x2="20" y2="7" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="17" x2="20" y2="17" />
        </svg>
      </button>
    </div>

    <nav id="mobile-drawer" class="mobile-drawer" aria-label="Menu mobile" hidden>
      <a href="index.html">Início</a>
      ${mobileLinks}
      <a href="index.html#experiencia-3d">Experiência 3D</a>
      <a href="index.html#onde-comprar">Onde Comprar</a>
    </nav>
  `;

  const menuBtn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  menuBtn?.addEventListener('click', () => {
    const open = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', String(!open));
    if (drawer) drawer.hidden = open;
  });

  const ddTrigger = headerEl.querySelector('.nav-dropdown__trigger');
  const ddWrap = headerEl.querySelector('.nav-dropdown');
  ddTrigger?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = ddWrap.classList.toggle('is-open');
    ddTrigger.setAttribute('aria-expanded', String(isOpen));
  });
  document.addEventListener('click', () => {
    ddWrap?.classList.remove('is-open');
    ddTrigger?.setAttribute('aria-expanded', 'false');
  });
}

function renderFooter() {
  const footerEl = document.getElementById('site-footer-mount');
  if (!footerEl) return;

  footerEl.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <h3 class="footer-title">Velho Barreiro &amp; VB Vibe</h3>
          <p style="color: var(--ink-light-muted); max-width: 42ch; margin: 0;">
            Reformula&ccedil;&atilde;o completa da marca unindo todas as linhas oficiais da IRB Tatuzinho 3 Fazendas &agrave; nova linha jovem VB Vibe.
          </p>
        </div>
        <div>
          <h4 class="footer-title">Todas as Linhas</h4>
          <ul class="footer-links">
            ${BRAND_LINES.map((l) => `<li><a href="${l.href}">${l.name}</a></li>`).join('')}
          </ul>
        </div>
        <div>
          <h4 class="footer-title">Institucional</h4>
          <ul class="footer-links">
            <li><a href="index.html">P&aacute;gina Inicial</a></li>
            <li><a href="index.html#experiencia-3d">Experi&ecirc;ncia 3D VB Vibe</a></li>
            <li><a href="index.html#sobre">Sobre a Marca &amp; Redesenho</a></li>
            <li><a href="index.html#onde-comprar">Onde Comprar</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-legal">
        <span class="age-badge-18">+18 &bull; APRECIE COM MODERA&Ccedil;&Atilde;O</span>
        <span>Venda proibida para menores de 18 anos. Se beber, n&atilde;o dirija. Projeto conceitual acad&ecirc;mico.</span>
      </div>
    </div>
  `;
}

function renderLinePage(line) {
  const root = document.documentElement;
  root.style.setProperty('--active-accent', line.accent);
  root.style.setProperty('--active-soft', line.accentSoft);
  root.style.setProperty('--active-ink', line.inkOnAccent);

  const mainEl = document.getElementById('line-page-mount');
  if (!mainEl) return;

  const isDark = line.theme === 'dark';
  const otherLines = BRAND_LINES.filter((l) => l.id !== line.id);

  mainEl.innerHTML = `
    <section class="line-hero ${isDark ? 'line-hero--dark' : 'line-hero--light'}">
      <div class="container line-hero__grid">
        <div>
          <nav class="breadcrumb" aria-label="Caminho">
            <a href="index.html">Início</a>
            <span aria-hidden="true">/</span>
            <span>Nossas Linhas</span>
            <span aria-hidden="true">/</span>
            <strong>${line.title.replace(/<[^>]+>/g, '')}</strong>
          </nav>

          <span class="eyebrow-pill" style="margin-top: 1rem;">
            <span class="eyebrow-pill__dot" aria-hidden="true"></span>
            ${line.eyebrow}
          </span>

          <h1 class="hero-title" style="margin-top: 1rem;">${line.title}</h1>
          <p class="hero-lead">${line.lead}</p>

          <div class="line-hero__stats">
            ${line.stats
              .map(
                (s) => `
              <div class="line-stat-box">
                <span class="line-stat-box__label">${s.label}</span>
                <strong class="line-stat-box__val">${s.value}</strong>
              </div>`
              )
              .join('')}
          </div>
        </div>

        <div class="line-hero__visual">
          <div class="line-hero__pedestal ${line.heroIsCutout ? 'is-cutout' : ''}">
            <img src="${line.heroImage}" alt="${line.title.replace(/<[^>]+>/g, '')}" />
          </div>
        </div>
      </div>
    </section>

    <section class="catalog-section ${isDark ? 'catalog-section--dark' : 'catalog-section--light'}">
      <div class="container">
        <div class="catalog-toolbar">
          <div class="channel-filters" id="line-filters" role="group" aria-label="Filtrar produtos da linha">
            ${line.filters
              .map(
                (f, idx) =>
                  `<button type="button" class="filter-pill" data-line-filter="${f.id}" aria-pressed="${idx === 0}">${f.label}</button>`
              )
              .join('')}
          </div>
          <label for="line-search" class="sr-only">Buscar produto nesta linha</label>
          <input type="search" id="line-search" class="buy-input catalog-search-input" placeholder="Buscar produto nesta linha..." />
        </div>

        <div class="catalog-grid" id="line-catalog-grid"></div>
      </div>
    </section>

    <section class="other-lines-section">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow-pill">Universo Velho Barreiro</span>
            <h2 class="section-title">Explore as <em>outras linhas</em></h2>
          </div>
          <a href="index.html#experiencia-3d" class="btn btn-dark">Ver Experiência 3D VB Vibe →</a>
        </div>

        <div class="universe-grid">
          ${otherLines
            .map(
              (l) => `
            <a href="${l.href}" class="universe-card" style="--card-accent: ${l.accent};">
              <div class="universe-card__media ${l.isCutout ? 'is-cutout' : ''}">
                <img src="${l.image}" alt="${l.name}" loading="lazy" />
              </div>
              <div class="universe-card__body">
                <span class="product-badge">${l.tag}</span>
                <h3>${l.name}</h3>
                <p>${l.summary}</p>
                <span class="universe-card__link">Explorar linha (${l.count}) →</span>
              </div>
            </a>`
            )
            .join('')}
        </div>
      </div>
    </section>
  `;

  const gridEl = document.getElementById('line-catalog-grid');
  const filterWrap = document.getElementById('line-filters');
  const searchInput = document.getElementById('line-search');
  const dialog = document.getElementById('product-dialog');
  const dialogContent = document.getElementById('product-dialog-content');
  const dialogClose = document.getElementById('product-dialog-close');

  let activeFilter = 'all';
  let query = '';
  const prodById = new Map(line.products.map((p) => [p.id, p]));

  const renderCards = () => {
    const q = query.trim().toLowerCase();
    const list = line.products.filter((p) => {
      const okCat = activeFilter === 'all' || p.category === activeFilter;
      if (!okCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q)
      );
    });

    if (!list.length) {
      gridEl.innerHTML = `<p style="grid-column: 1 / -1; text-align: center; opacity: 0.8;">Nenhum produto encontrado para "${query}".</p>`;
      return;
    }

    gridEl.innerHTML = list
      .map(
        (p) => `
      <article class="catalog-card ${isDark ? 'catalog-card--dark' : 'catalog-card--light'}" style="--card-accent: ${line.accent}; --card-ink: ${line.inkOnAccent};">
        <div>
          <div class="product-card__top">
            <span class="product-badge">${p.categoryLabel}</span>
            <span class="product-specs-pill">${p.volume}</span>
          </div>

          <div class="catalog-card__studio ${p.isCutout ? 'is-cutout' : ''}">
            <img src="${p.image}" alt="${p.name}" loading="lazy" />
          </div>

          <h2 class="product-card__title" style="font-size: 1.2rem;">${p.name}</h2>
          <p class="product-card__sub">${p.abv} &bull; <strong>${p.price}</strong></p>
          <p class="product-card__desc">${p.description}</p>
        </div>

        <div class="product-card__footer">
          <button type="button" class="btn-card" data-open-catalog="${p.id}">Ver ficha completa →</button>
        </div>
      </article>
    `
      )
      .join('');
  };

  filterWrap?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-line-filter]');
    if (!btn) return;
    activeFilter = btn.dataset.lineFilter;
    filterWrap.querySelectorAll('[data-line-filter]').forEach((el) => {
      el.setAttribute('aria-pressed', String(el.dataset.lineFilter === activeFilter));
    });
    renderCards();
  });

  searchInput?.addEventListener('input', (e) => {
    query = e.target.value;
    renderCards();
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-catalog]');
    if (!btn || !dialog || !dialogContent) return;
    const prod = prodById.get(btn.dataset.openCatalog);
    if (!prod) return;

    dialogContent.innerHTML = `
      <div class="product-modal-grid">
        <div class="product-modal-media" style="background: #ffffff; border: 1px solid rgba(10,34,24,0.08);">
          <img src="${prod.image}" alt="${prod.name}" style="filter: drop-shadow(0 12px 18px rgba(8,35,24,0.16));" />
        </div>
        <div>
          <span class="eyebrow-pill">${prod.categoryLabel}</span>
          <h2 id="modal-product-title" style="font-family: var(--font-display); font-size: clamp(1.45rem, 2.6vw, 2rem); margin: 0.65rem 0 0.3rem;">
            ${prod.name}
          </h2>
          <p style="margin: 0 0 0.85rem; font-weight: 700; color: var(--ink-muted);">
            ${prod.volume} &bull; ${prod.abv} &bull; Ref. Loja Oficial: <strong style="color: var(--ink-dark);">${prod.price}</strong>
          </p>
          <p style="margin: 0 0 1rem; color: var(--ink-dark);">${prod.description}</p>
          <p style="margin: 0 0 1.25rem; font-size: 0.92rem;">
            <strong>Como apreciar:</strong> ${prod.ritual}
          </p>
          <a href="index.html#onde-comprar" class="btn btn-dark" style="padding: 0.72rem 1.25rem; font-size: 0.88rem;">
            Ver onde comprar →
          </a>
        </div>
      </div>
    `;
    dialog.showModal();
  });

  dialogClose?.addEventListener('click', () => dialog?.close());
  dialog?.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  renderCards();
}

document.addEventListener('DOMContentLoaded', () => {
  const lineKey = document.body.dataset.line;
  const line = CATALOG_LINES[lineKey];
  if (!line) return;
  initAgeGate();
  renderHeader(line.id);
  renderLinePage(line);
  renderFooter();
});
