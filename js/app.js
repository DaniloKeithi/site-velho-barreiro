import {
  VIBE_PRODUCTS,
  CLASSIC_PRODUCTS,
  ALL_PRODUCTS,
  STAGE_3D_CHAPTERS,
  BRAND_STORY_TABS,
  RETAILERS,
  QUICK_CITIES,
} from './data.js';
import { BRAND_LINES } from './catalog-data.js';
import { initCanStage } from './scene3d.js';

const productMap = new Map(ALL_PRODUCTS.map((p) => [p.id, p]));
let activeHeroFlavor = 'abacaxi';
let stageController = null;
let currentStageFlavor = 'abacaxi';

/* ======================================================
   1. Age Verification (+18)
   ====================================================== */
function initAgeGate() {
  const dialog = document.getElementById('age-gate-dialog');
  if (!dialog) return;

  if (sessionStorage.getItem('vb_age_verified') === 'true') {
    return;
  }

  dialog.showModal();

  // Prevent Escape bypass before confirming
  dialog.addEventListener('cancel', (e) => {
    if (sessionStorage.getItem('vb_age_verified') !== 'true') {
      e.preventDefault();
    }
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

/* ======================================================
   2. Header Mobile Drawer
   ====================================================== */
function initMobileNav() {
  const btn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (!btn || !drawer) return;

  btn.addEventListener('click', () => {
    const isOpen = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!isOpen));
    drawer.hidden = isOpen;
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      btn.setAttribute('aria-expanded', 'false');
      drawer.hidden = true;
    });
  });
}

/* ======================================================
   3. Global Accent Theme Sync
   ====================================================== */
function applyThemeAccent(flavorId) {
  const product = productMap.get(flavorId);
  if (!product) return;
  const root = document.documentElement;
  root.style.setProperty('--active-accent', product.accent);
  root.style.setProperty('--active-soft', product.accentSoft);
  root.style.setProperty('--active-ink', product.inkOnAccent);
}

/* ======================================================
   4. Hero Interactive Fan Selector
   ====================================================== */
function initHeroShowcase() {
  const flavorButtons = document.querySelectorAll('[data-hero-flavor]');
  const canItems = document.querySelectorAll('.hero-can-item');
  const card = document.getElementById('hero-floating-card');

  const orderMap = {
    abacaxi: { center: 'abacaxi', left: 'limao', right: 'maracuja' },
    limao: { center: 'limao', left: 'maracuja', right: 'abacaxi' },
    maracuja: { center: 'maracuja', left: 'abacaxi', right: 'limao' },
  };

  const updateHero = (flavorId) => {
    activeHeroFlavor = flavorId;
    const prod = productMap.get(flavorId);
    const positions = orderMap[flavorId];
    if (!prod || !positions) return;

    applyThemeAccent(flavorId);

    flavorButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.heroFlavor === flavorId));
    });

    canItems.forEach((item) => {
      const id = item.dataset.canId;
      item.classList.remove('is-center', 'is-left', 'is-right');
      if (id === positions.center) item.classList.add('is-center');
      else if (id === positions.left) item.classList.add('is-left');
      else item.classList.add('is-right');
    });

    if (card) {
      card.querySelector('.hero-floating-card__eyebrow').textContent = `${prod.badge} • ${prod.volume}`;
      card.querySelector('.hero-floating-card__title').textContent = prod.name;
      card.querySelector('.hero-floating-card__meta').textContent = `${prod.subtitle} • ${prod.abv}`;
    }
  };

  flavorButtons.forEach((btn) => {
    btn.addEventListener('click', () => updateHero(btn.dataset.heroFlavor));
  });

  canItems.forEach((item) => {
    item.addEventListener('click', () => updateHero(item.dataset.canId));
  });

  updateHero(activeHeroFlavor);
}

/* ======================================================
   5. Product Grids & Tilt Interaction
   ====================================================== */
function createProductCardHTML(product, darkTheme) {
  const themeClass = darkTheme ? 'product-card--dark' : 'product-card--light';
  return `
    <article class="product-card ${themeClass} reveal" style="--card-accent: ${product.accent}; --card-ink: ${product.inkOnAccent};">
      <div>
        <div class="product-card__top">
          <span class="product-badge">${product.badge}</span>
          <span class="product-specs-pill">${product.volume} • ${product.abv}</span>
        </div>

        <div class="product-card__visual">
          <div class="product-card__glow" aria-hidden="true"></div>
          <img class="product-card__img" src="${product.image}" alt="${product.name}" loading="lazy" />
        </div>

        <h3 class="product-card__title">${product.name}</h3>
        <p class="product-card__sub">${product.subtitle}</p>
        <p class="product-card__desc">${product.tagline}</p>
      </div>

      <div class="product-card__footer">
        <button type="button" class="btn-card" data-open-product="${product.id}">
          Ver notas &amp; ritual →
        </button>
      </div>
    </article>
  `;
}

function attachCardTilt(container) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  container.querySelectorAll('.product-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-4px)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

function renderProducts() {
  const vibeGrid = document.getElementById('vibe-grid');
  const classicGrid = document.getElementById('classic-grid');

  if (vibeGrid) {
    vibeGrid.innerHTML = VIBE_PRODUCTS.map((p) => createProductCardHTML(p, true)).join('');
    attachCardTilt(vibeGrid);
  }

  if (classicGrid) {
    classicGrid.innerHTML = CLASSIC_PRODUCTS.map((p) => createProductCardHTML(p, false)).join('');
    attachCardTilt(classicGrid);
  }
}

/* ======================================================
   6. Product Detail Modal
   ====================================================== */
function openProductModal(productId) {
  const prod = productMap.get(productId);
  const dialog = document.getElementById('product-dialog');
  const content = document.getElementById('product-dialog-content');
  if (!prod || !dialog || !content) return;

  const notesHTML = prod.notes
    .map(
      (n) => `
      <div>
        <div class="note-row__head">
          <span>${n.label}</span>
          <span>${n.value}%</span>
        </div>
        <div class="note-track">
          <div class="note-fill" style="width: ${n.value}%; background: ${prod.accent};"></div>
        </div>
      </div>`
    )
    .join('');

  const pairingsHTML = prod.pairings
    .map((tag) => `<span class="retailer-tag">${tag}</span>`)
    .join('');

  content.innerHTML = `
    <div class="product-modal-grid">
      <div class="product-modal-media" style="background: radial-gradient(circle at 50% 45%, ${prod.accent}33, #082318 75%);">
        <img src="${prod.image}" alt="${prod.name}" />
      </div>
      <div>
        <span class="eyebrow-pill">${prod.badge}</span>
        <h2 id="modal-product-title" style="font-family: var(--font-display); font-size: clamp(1.5rem, 2.8vw, 2.1rem); margin: 0.65rem 0 0.25rem;">
          ${prod.name}
        </h2>
        <p style="margin: 0 0 0.85rem; font-weight: 700; color: var(--ink-muted);">
          ${prod.subtitle} • ${prod.volume} • ${prod.abv} • Servir: ${prod.temp}
        </p>
        <p style="margin: 0 0 1rem; color: var(--ink-dark);">${prod.description}</p>

        <div class="notes-bars">${notesHTML}</div>

        <p style="margin: 0.85rem 0 0.5rem; font-size: 0.9rem;">
          <strong>Ritual de consumo:</strong> ${prod.ritual}
        </p>

        <div class="retailer-tags" style="margin-top: 0.75rem;">${pairingsHTML}</div>
      </div>
    </div>
  `;

  dialog.showModal();
}

function initProductModal() {
  const dialog = document.getElementById('product-dialog');
  const closeBtn = document.getElementById('product-dialog-close');
  if (!dialog) return;

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-product]');
    if (trigger) {
      openProductModal(trigger.dataset.openProduct);
    }
  });

  closeBtn?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
}

/* ======================================================
   7. Central 3D Stage & Scroll Choreography
   ====================================================== */
function init3DExperience() {
  const section = document.getElementById('experiencia-3d');
  const canvas = document.getElementById('can-stage-canvas');
  const fallbackEl = document.getElementById('stage-3d-fallback');
  const chaptersContainer = document.getElementById('stage-chapters');
  const progressFill = document.getElementById('stage-progress-fill');
  const flavorHud = document.getElementById('stage-flavor-hud');
  const statHud = document.getElementById('stage-stat-hud');
  const flavorBtns = document.querySelectorAll('[data-stage-flavor]');
  const spinBtn = document.getElementById('stage-spin-btn');
  const detailsBtn = document.getElementById('stage-details-btn');

  if (!section || !canvas || !chaptersContainer) return;

  chaptersContainer.innerHTML = STAGE_3D_CHAPTERS.map(
    (ch, idx) => `
      <div class="chapter-card ${idx === 0 ? 'is-active' : ''}" data-chapter-idx="${idx}">
        <span class="chapter-card__step">${ch.step}</span>
        <h3 class="chapter-card__title">${ch.title}</h3>
        <p class="chapter-card__body">${ch.body}</p>
      </div>
    `
  ).join('');

  const chapterCards = [...chaptersContainer.querySelectorAll('.chapter-card')];

  const setActiveChapter = (idx) => {
    chapterCards.forEach((c, i) => c.classList.toggle('is-active', i === idx));
    const ch = STAGE_3D_CHAPTERS[idx];
    if (ch && statHud) {
      statHud.textContent = ch.statValue;
    }
  };

  stageController = initCanStage({
    canvas,
    fallbackEl,
    onFlavorChange(id) {
      currentStageFlavor = id;
      const prod = productMap.get(id);
      if (prod && flavorHud) {
        flavorHud.textContent = `${prod.name} • ${prod.volume}`;
      }
      applyThemeAccent(id);
      flavorBtns.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.stageFlavor === id));
      });
    },
  });

  flavorBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      stageController?.setFlavor(btn.dataset.stageFlavor);
    });
  });

  spinBtn?.addEventListener('click', () => {
    stageController?.triggerSpin();
  });

  detailsBtn?.addEventListener('click', () => {
    openProductModal(currentStageFlavor);
  });

  chapterCards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      const targetProgress = idx === 0 ? 0.12 : idx === 1 ? 0.5 : 0.88;
      setActiveChapter(idx);
      stageController?.updateScrollProgress(targetProgress);
      stageController?.triggerSpin();
    });
  });

  // Scroll sync for the sticky 235vh stage
  const updateScroll = () => {
    const rect = section.getBoundingClientRect();
    const totalScrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    const scrolled = Math.min(totalScrollable, Math.max(0, -rect.top));
    const progress = totalScrollable > 10 ? scrolled / totalScrollable : 0.35;

    stageController?.updateScrollProgress(progress);

    if (progressFill) {
      progressFill.style.width = `${Math.max(8, progress * 100).toFixed(1)}%`;
    }

    const activeIdx = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;
    setActiveChapter(activeIdx);
  };

  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          updateScroll();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );

  updateScroll();
}

/* ======================================================
   8. Brand Story Tabs
   ====================================================== */
function initStoryTabs() {
  const tabBtns = document.querySelectorAll('[data-story-tab]');
  const panel = document.getElementById('story-panel');
  if (!panel || !tabBtns.length) return;

  const renderTab = (key) => {
    const data = BRAND_STORY_TABS[key];
    if (!data) return;

    tabBtns.forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.dataset.storyTab === key));
    });

    panel.innerHTML = `
      <span class="story-panel__eyebrow">${data.eyebrow}</span>
      <h3 class="story-panel__title">${data.title}</h3>
      <p class="story-panel__body">${data.body}</p>
      <div class="story-highlights">
        ${data.highlights
          .map(
            (h) => `
          <div class="highlight-box">
            <span class="highlight-box__label">${h.label}</span>
            <span class="highlight-box__val">${h.value}</span>
          </div>`
          )
          .join('')}
      </div>
    `;
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => renderTab(btn.dataset.storyTab));
  });

  renderTab('raizes');
}

/* ======================================================
   9. Where to Buy (Search + Channel Filters)
   ====================================================== */
function initWhereToBuy() {
  const searchInput = document.getElementById('city-search');
  const citiesContainer = document.getElementById('quick-cities');
  const filtersContainer = document.getElementById('channel-filters');
  const grid = document.getElementById('retailers-grid');
  if (!grid || !filtersContainer || !citiesContainer) return;

  const channels = [
    { id: 'all', label: 'Todos os canais' },
    { id: 'delivery', label: 'Delivery Gelado' },
    { id: 'supermercados', label: 'Supermercados' },
    { id: 'bares', label: 'Bares & Conveniência' },
    { id: 'online', label: 'Loja Online' },
  ];

  let activeChannel = 'all';
  let query = '';

  const renderRetailers = () => {
    const q = query.trim().toLowerCase();
    const filtered = RETAILERS.filter((r) => {
      const matchChannel = activeChannel === 'all' || r.category === activeChannel;
      if (!matchChannel) return false;
      if (!q) return true;
      const inCity = r.cities.some((c) => c.toLowerCase().includes(q) || c === 'Todo o Brasil');
      const inName = r.name.toLowerCase().includes(q);
      return inCity || inName;
    });

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="retailer-card" style="grid-column: 1 / -1; text-align: center;">
          <div>
            <h3 class="retailer-card__name">Nenhum ponto específico encontrado para "${query}"</h3>
            <p class="retailer-card__avail">O Empório Oficial entrega em todo o Brasil, ou limpe a busca para ver todos os parceiros.</p>
          </div>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (r) => `
      <article class="retailer-card">
        <div>
          <span class="retailer-card__cat">${r.categoryLabel}</span>
          <h3 class="retailer-card__name">${r.name}</h3>
          <p class="retailer-card__avail">${r.availability}</p>
        </div>

        <div class="retailer-tags">
          ${r.lines.map((l) => `<span class="retailer-tag">${l}</span>`).join('')}
        </div>

        <p class="retailer-card__note">${r.highlight} • ${r.cities.slice(0, 3).join(', ')}</p>
      </article>
    `
      )
      .join('');
  };

  citiesContainer.innerHTML = QUICK_CITIES.map(
    (city) => `<button type="button" class="filter-pill" data-city="${city}">${city}</button>`
  ).join('');

  filtersContainer.innerHTML = channels
    .map(
      (c) =>
        `<button type="button" class="filter-pill" data-channel="${c.id}" aria-pressed="${c.id === 'all'}">${c.label}</button>`
    )
    .join('');

  citiesContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-city]');
    if (!btn || !searchInput) return;
    const city = btn.dataset.city;
    query = query === city ? '' : city;
    searchInput.value = query;
    citiesContainer.querySelectorAll('[data-city]').forEach((el) => {
      el.setAttribute('aria-pressed', String(el.dataset.city === query));
    });
    renderRetailers();
  });

  filtersContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-channel]');
    if (!btn) return;
    activeChannel = btn.dataset.channel;
    filtersContainer.querySelectorAll('[data-channel]').forEach((el) => {
      el.setAttribute('aria-pressed', String(el.dataset.channel === activeChannel));
    });
    renderRetailers();
  });

  searchInput?.addEventListener('input', (e) => {
    query = e.target.value;
    citiesContainer.querySelectorAll('[data-city]').forEach((el) => {
      el.setAttribute('aria-pressed', String(el.dataset.city.toLowerCase() === query.trim().toLowerCase()));
    });
    renderRetailers();
  });

  renderRetailers();
}

/* ======================================================
   10. Scroll Reveal Observer
   ====================================================== */
function initScrollReveal() {
  const nodes = document.querySelectorAll('.reveal');
  if (!nodes.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    nodes.forEach((n) => n.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  nodes.forEach((n) => io.observe(n));
}

/* ======================================================
   11. Home Brand Universe & Dropdown
   ====================================================== */
function initHomeUniverse() {
  const grid = document.getElementById('home-universe-grid');
  if (grid) {
    const officialLines = BRAND_LINES.filter((l) => l.id !== 'vb-vibe');
    grid.innerHTML = officialLines
      .map(
        (l) => `
      <a href="${l.href}" class="universe-card reveal" style="--card-accent: ${l.accent};">
        <div class="universe-card__media ${l.isCutout ? 'is-cutout' : ''}">
          <img src="${l.image}" alt="${l.name}" loading="lazy" />
        </div>
        <div class="universe-card__body">
          <span class="product-badge">${l.tag}</span>
          <h3>${l.name}</h3>
          <p>${l.summary}</p>
          <span class="universe-card__link">Abrir página da linha (${l.count}) →</span>
        </div>
      </a>`
      )
      .join('');
  }

  const ddWrap = document.getElementById('home-lines-dropdown');
  const ddTrigger = ddWrap?.querySelector('.nav-dropdown__trigger');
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

/* ======================================================
   Boot
   ====================================================== */
document.addEventListener('DOMContentLoaded', () => {
  initAgeGate();
  initMobileNav();
  renderProducts();
  initHomeUniverse();
  initHeroShowcase();
  initProductModal();
  init3DExperience();
  initStoryTabs();
  initWhereToBuy();
  initScrollReveal();
});
