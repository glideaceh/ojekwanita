const refreshTimers = {
  nearby: null,
  latest: null
};

let modalCloseTimer = null;

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeUrl(rawUrl, fallback = '#') {
  const val = String(rawUrl ?? '').trim();
  if (!val || val === '#') return fallback;
  if (val.startsWith('/') || val.startsWith('./') || val.startsWith('../') || val.startsWith('#')) {
    return val;
  }
  try {
    const parsed = new URL(val, window.location.origin);
    if (['http:', 'https:', 'tel:', 'mailto:'].includes(parsed.protocol)) {
      return val;
    }
  } catch (e) {}
  return fallback;
}

function getAppState() {
  if (typeof window.state === 'object' && window.state) return window.state;
  window.state = {
    activeTab: 'home',
    balanceHidden: false,
    balanceRaw: '{saldo}',
    searchOpen: false,
    carouselIndex: 0,
    carouselTotal: 3,
    carouselTimer: null,
    carouselTouchStartX: 0,
    imageSwiperIndex: 0,
    imageSwiperTotal: 0,
    imageSwiperGapPx: 14,
    imageSwiperTimer: null,
    imageSwiperTouchStartX: 0,
    services: []
  };
  return window.state;
}

function getMenuLinksConfig() {
  return typeof MENU_LINKS === 'object' && MENU_LINKS ? MENU_LINKS : {};
}

function getWalletLinksConfig() {
  return typeof WALLET_LINKS === 'object' && WALLET_LINKS ? WALLET_LINKS : {};
}

function getMenuUrl(menuId) {
  const links = getMenuLinksConfig();
  const url = links[menuId];
  return url && String(url).trim().length > 0 ? sanitizeUrl(url, '#') : '#';
}

function navigateToMenu(menuId) {
  const url = getMenuUrl(menuId);
  if (url && url !== '#') {
    window.location.href = url;
  }
}

function applyLinksConfig() {
  const walletLinks = getWalletLinksConfig();
  const heroCta = document.getElementById('heroCtaLink');
  if (heroCta) heroCta.href = getMenuUrl('ojek');

  document.querySelectorAll('[data-menu-link]').forEach((el) => {
    const menuId = el.getAttribute('data-menu-link');
    if (menuId) el.setAttribute('href', getMenuUrl(menuId));
  });

  const topupEl = document.getElementById('topupLink');
  if (topupEl && walletLinks.topup) topupEl.href = sanitizeUrl(walletLinks.topup, '#');

  const withdrawEl = document.getElementById('withdrawLink');
  if (withdrawEl && walletLinks.withdraw) withdrawEl.href = sanitizeUrl(walletLinks.withdraw, '#');

  const balanceHistoryEl = document.getElementById('balanceHistoryLink');
  if (balanceHistoryEl && walletLinks.balanceHistory) {
    balanceHistoryEl.href = sanitizeUrl(walletLinks.balanceHistory, '#');
  }
}

function syncStickyHeroDarkState() {
  const appState = getAppState();
  const hero = document.getElementById('heroBanner');
  if (!hero || appState.activeTab !== 'home') {
    hero?.classList.remove('is-scrolled');
    return;
  }
  const scrollY = window.scrollY || window.pageYOffset || 0;
  hero.classList.toggle('is-scrolled', scrollY > 18);
}

function formatSaldoDisplay(rawVal) {
  const trimmed = String(rawVal ?? '').trim();
  if (!trimmed || trimmed === '{saldo}') return '{saldo}';
  if (/^rp\b/i.test(trimmed)) return trimmed;
  const numericOnly = trimmed.replace(/[^\d-]/g, '');
  if (numericOnly && /^-?\d+$/.test(numericOnly)) {
    return 'Rp ' + Math.abs(Number(numericOnly)).toLocaleString('id-ID');
  }
  return trimmed;
}

function getServiceBadgeHTML(service) {
  const badgeClass = escapeHtml(service.badgeClass || 'badge-lainnya');
  const icon = escapeHtml((service.icon || 'fa-border-all').replace(/^fa-solid\s+/, ''));
  return `
    <div class="service-circle-badge ${badgeClass}">
      <i class="fa-solid ${icon}"></i>
    </div>`;
}

function renderServiceGrid() {
  const appState = getAppState();
  const grid = document.getElementById('serviceGrid');
  if (!grid || !Array.isArray(appState.services)) return;

  grid.innerHTML = appState.services.map((srv) => `
    <a href="${escapeHtml(getMenuUrl(srv.id))}" data-service-id="${escapeHtml(srv.id || '')}" class="service-tile">
      ${getServiceBadgeHTML(srv)}
      <span class="service-label">${escapeHtml(srv.name || '')}</span>
    </a>
  `).join('');
}

/* ---------------------------------------------------------
   SAFE HELPERS (Kompatibel dengan Widget Jagel)
---------------------------------------------------------- */
const NEARBY_IMAGE_FALLBACK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 240'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23f1f5f9'/%3E%3Cstop offset='100%25' stop-color='%23e2e8f0'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='320' height='240' fill='url(%23g)'/%3E%3Ccircle cx='160' cy='96' r='34' fill='%2300aa5b' fill-opacity='0.14'/%3E%3Cpath d='M143 111V88l17-12 17 12v23h-12V97h-10v14z' fill='%2300aa5b'/%3E%3Ctext x='160' y='156' text-anchor='middle' font-family='sans-serif' font-size='14' font-weight='700' fill='%23475569'%3EFoto Toko Belum Ada%3C/text%3E%3C/svg%3E";

function bindNearbyImageFallback(imgEl) {
  if (!imgEl) return;
  if (imgEl.dataset.fallbackBound !== '1') {
    imgEl.dataset.fallbackBound = '1';
    imgEl.addEventListener('error', () => {
      if (imgEl.dataset.fallbackApplied === '1') return;
      imgEl.dataset.fallbackApplied = '1';
      imgEl.classList.add('is-fallback-image');
      imgEl.src = NEARBY_IMAGE_FALLBACK;
    });
  }

  const src = (imgEl.getAttribute('src') || '').trim();
  if (!src || src === 'null' || src === 'undefined' || src.includes('{')) {
    imgEl.dataset.fallbackApplied = '1';
    imgEl.classList.add('is-fallback-image');
    imgEl.src = NEARBY_IMAGE_FALLBACK;
  } else if (imgEl.complete && imgEl.naturalWidth === 0) {
    imgEl.dataset.fallbackApplied = '1';
    imgEl.classList.add('is-fallback-image');
    imgEl.src = NEARBY_IMAGE_FALLBACK;
  }
}

function hitungWaktuTempuh(distanceStr) {
  const km = parseFloat(String(distanceStr || '').replace(/[^\d.]/g, ''));
  if (isNaN(km)) return '15-25 min';
  const waktuMin = Math.round(km * 3) + 10;
  const waktuMax = Math.round(km * 4) + 15;
  return `${waktuMin}-${waktuMax} min`;
}

function detectNearbyClosedState(row, explicitClosed) {
  if (typeof explicitClosed === 'boolean') return explicitClosed;
  const rawText = ((row?.innerText || row?.textContent || '') + ' ' + (row?.className || '')).toLowerCase();
  return (
    rawText.includes('tutup') ||
    rawText.includes('closed') ||
    rawText.includes('close') ||
    rawText.includes('luar operasional') ||
    rawText.includes('status-tutup')
  );
}

function extractNearbyDistanceText(row, fallbackDist) {
  const distEl = row?.querySelector?.('.item-nearby-distance, .meta-item[data-distance]');
  const sourceText = distEl ? distEl.textContent : (fallbackDist || '0.0 km');
  const cleaned = String(sourceText || '')
    .replace(/[^\d.,\s-]|(km|m)\b/gi, (match) => (/^(km|m)$/i.test(match) ? match : ''))
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return fallbackDist || '0.0 km';
  return /\b(km|m)\b/i.test(cleaned) ? cleaned : `${cleaned} km`;
}

function buildNearbyMetaRowHtml(isClosed, distanceText, waktuTempuh) {
  const statusClass = isClosed ? 'status-tutup' : 'status-buka';
  const statusIcon = isClosed ? 'fa-door-closed' : 'fa-store';
  const statusLabel = isClosed ? 'Tutup' : 'Buka';

  return `
    <span class="badge-status ${statusClass} is-animated">
      <i class="fas ${statusIcon}" aria-hidden="true"></i>
      <span>${statusLabel}</span>
    </span>
    <div class="meta-item meta-distance">
      <i class="fas fa-map-marker-alt" aria-hidden="true"></i>
      <span>${escapeHtml(distanceText)}</span>
    </div>
    <div class="meta-item meta-eta">
      <i class="far fa-clock" aria-hidden="true"></i>
      <span>${escapeHtml(waktuTempuh)}</span>
    </div>
  `;
}

function susunUlangStrukturCard(row, options = {}) {
  if (!row) return;

  if (typeof window.susunUlangStrukturCardImpl === 'function') {
    window.susunUlangStrukturCardImpl(row);
  }

  const link = row.querySelector('a.item-nearby-link, a') || row;
  if (link.tagName === 'A') {
    link.classList.add('item-nearby-link');
    link.setAttribute('href', sanitizeUrl(link.getAttribute('href'), '#'));
  }

  const isClosed = detectNearbyClosedState(row, options.isClosed);
  const titleEl = row.querySelector('.item-nearby-title, .item-title, h3, h4, [class*="title"]');
  const titleText = (
    options.title ||
    titleEl?.textContent ||
    link.getAttribute('title') ||
    'Toko Pilihan'
  ).replace(/\s+/g, ' ').trim();

  const subtitleText = (options.subtitle || 'Toko Sekitaran anda').trim();
  const distanceText = extractNearbyDistanceText(row, options.distance || '0.0 km');
  const waktuTempuh = hitungWaktuTempuh(distanceText);

  row.classList.toggle('is-store-closed', isClosed);
  row.classList.toggle('is-store-open', !isClosed);

  const existingImg = link.querySelector('img.item-nearby-image, img');
  const imgSrc = sanitizeUrl(options.image || existingImg?.getAttribute('src') || NEARBY_IMAGE_FALLBACK, NEARBY_IMAGE_FALLBACK);

  const imgWrapper = document.createElement('div');
  imgWrapper.className = 'item-nearby-img-wrapper';
  if (isClosed) imgWrapper.classList.add('img-tutup-mode');

  const imgEl = existingImg || document.createElement('img');
  imgEl.className = 'item-nearby-image';
  imgEl.alt = titleText;
  imgEl.loading = 'lazy';
  if (!existingImg || options.image) {
    imgEl.src = imgSrc;
  }
  bindNearbyImageFallback(imgEl);
  imgWrapper.appendChild(imgEl);

  if (isClosed) {
    const floatingLabel = document.createElement('div');
    floatingLabel.className = 'closed-badge-image';
    floatingLabel.innerHTML = `<i class="fas fa-moon" aria-hidden="true"></i><span>Di Luar Operasional</span>`;
    imgWrapper.appendChild(floatingLabel);
  }

  const rightContent = document.createElement('div');
  rightContent.className = 'item-nearby-content-right';

  const titleDiv = document.createElement('div');
  titleDiv.className = 'item-nearby-title';
  titleDiv.textContent = titleText;

  const subtitleDiv = document.createElement('div');
  subtitleDiv.className = 'item-nearby-subtitle';
  subtitleDiv.textContent = subtitleText;

  const metaRow = document.createElement('div');
  metaRow.className = 'item-nearby-meta-row';
  metaRow.innerHTML = buildNearbyMetaRowHtml(isClosed, distanceText, waktuTempuh);

  rightContent.appendChild(titleDiv);
  rightContent.appendChild(subtitleDiv);
  rightContent.appendChild(metaRow);

  link.innerHTML = '';
  link.appendChild(imgWrapper);
  link.appendChild(rightContent);

  row.dataset.normalized = '1';
  row.dataset.storeStatus = isClosed ? 'closed' : 'open';
  requestAnimationFrame(() => row.classList.add('is-card-ready'));
}

function toggleNearbyFallback(container, show) {
  if (!container) return;
  const fallback = container.querySelector('#nearbyFallbackEmpty, #emptyNearbyCard, .nearby-empty-card');
  if (fallback) {
    fallback.style.display = show ? '' : 'none';
  }
}

function isPlaceholderOrEmptyProductText(container, placeholderToken) {
  if (!container) return true;

  const clone = container.cloneNode(true);
  clone.querySelectorAll(
    '#emptyNearbyCard, #emptyLatestCard, #nearbyFallbackEmpty, .empty-nearby-card, .empty-latest-card, .nearby-empty-card, script, style'
  ).forEach((el) => el.remove());

  const hasProductNode = clone.querySelector(
    '.item-row, .item-nearby-row, .product-card, .store-card, .merchant-card, .item-card, [data-product-id], [data-store-id]'
  ) !== null;
  if (hasProductNode) return false;

  const text = (clone.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
  if (!text) return true;

  const emptyMarkers = [
    String(placeholderToken || '').toLowerCase(),
    '{lokasi_terdekat}',
    '{loakasi_terdekat}',
    '{produk_terdekat}',
    '{produk_baru}',
    'belum ada produk terdekat',
    'produk terbaru belum ada',
    'tidak ada toko',
    'tidak ada produk',
    'kosong',
    'null',
    'undefined'
  ].filter(Boolean);

  return emptyMarkers.some((marker) => text === marker || text.includes(marker));
}

function renderEmptyNearbyCard(immediateMount = false) {
  const container = document.getElementById('nearbyProductsContainer');
  if (!container) return;

  container.innerHTML = `
    <div id="emptyNearbyCard" class="empty-nearby-card ${immediateMount ? 'is-mounted' : ''}" role="status" aria-live="polite">
      <div class="empty-nearby-orb" aria-hidden="true"></div>
      <div class="empty-radar-wrap" aria-hidden="true">
        <span class="empty-radar-ring"></span>
        <div class="empty-radar-core">
          <i class="fa-solid fa-location-dot"></i>
        </div>
      </div>
      <div class="empty-state-content">
        <h4 class="empty-state-title">Belum Ada Produk Terdekat di Sini</h4>
        <p class="empty-state-desc">
          Saat ini belum tersedia produk terdekat di sekitar lokasimu. Coba muat ulang area atau cek promo lainnya.
        </p>
        <div class="empty-state-actions">
          <button id="refreshNearbyBtn" type="button" onclick="refreshNearbyProducts()" class="empty-refresh-btn">
            <i class="fa-solid fa-rotate-right"></i>
            <span>Cek Ulang Lokasi</span>
          </button>
        </div>
      </div>
    </div>
  `;

  if (!immediateMount) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById('emptyNearbyCard')?.classList.add('is-mounted');
      });
    });
  }
}

function renderEmptyLatestCard(immediateMount = false) {
  const container = document.getElementById('latestProductsContainer');
  if (!container) return;

  container.innerHTML = `
    <div id="emptyLatestCard" class="empty-latest-card ${immediateMount ? 'is-mounted' : ''}" role="status" aria-live="polite">
      <div class="empty-latest-ribbon" aria-hidden="true"></div>
      <div class="empty-shopper-stage" aria-hidden="true">
        <svg viewBox="0 0 110 110" class="empty-shopper-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="48" cy="56" r="36" fill="#ff1f8a" fill-opacity="0.11" />
          <path d="M22 96C24 72 35 60 51 60C67 60 78 72 80 96H22Z" fill="#ff3b9a" />
          <path d="M36 63L51 92L66 63" stroke="#ffe3f1" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
          <ellipse cx="51" cy="37" rx="14.5" ry="15.5" fill="#ffe1ce" />
          <ellipse cx="41.5" cy="40.5" rx="3.4" ry="2" fill="#ff8ab8" fill-opacity="0.65" />
          <ellipse cx="60.5" cy="40.5" rx="3.4" ry="2" fill="#ff8ab8" fill-opacity="0.65" />
          <circle cx="45.5" cy="36.5" r="2.3" fill="#23161e" />
          <circle cx="56.5" cy="36.5" r="2.3" fill="#23161e" />
          <path d="M47 43.5C49 46.5 53 46.5 55 43.5" stroke="#b8296a" stroke-width="2" stroke-linecap="round" />
          <path d="M30 34C30 17 39.5 9 51 9C62.5 9 72 17 72 34C66.5 26.5 59 23.5 51 23.5C43 23.5 35.5 26.5 30 34Z" fill="#ff1f8a" />
          <path d="M38 18C43 13.5 49 12 56 12.5" stroke="white" stroke-opacity="0.65" stroke-width="2.4" stroke-linecap="round" />
          <path d="M65 67C73 68 78 65 81 60" stroke="#ff5ca8" stroke-width="7.5" stroke-linecap="round" />
          <path d="M65 67C73 68 78 65 81 60" stroke="#ffd2b8" stroke-width="4.5" stroke-linecap="round" />
          <g class="empty-shopper-bag">
            <path d="M74 58C74 51.5 87 51.5 87 58" stroke="#c20863" stroke-width="2.6" stroke-linecap="round" fill="none" />
            <rect x="68" y="58" width="25" height="29" rx="5" fill="#ffffff" stroke="#ff1f8a" stroke-width="2.2" />
            <rect x="69.2" y="59.2" width="22.6" height="26.6" rx="4" fill="#ffe6f2" />
            <path d="M77.5 69.5H83.5M80.5 66.5V72.5" stroke="#e60c73" stroke-width="2" stroke-linecap="round" />
            <circle cx="74" cy="63" r="1.4" fill="#ff1f8a" />
            <circle cx="87" cy="63" r="1.4" fill="#ff1f8a" />
          </g>
        </svg>
      </div>

      <div class="empty-latest-body">
        <span class="empty-latest-chip">
          <i class="fa-solid fa-bag-shopping"></i> Katalog Segera Hadir
        </span>
        <h4 class="empty-latest-title">Produk Terbaru Belum Ada</h4>
        <p class="empty-latest-desc">
          Koleksi produk baru sedang disiapkan untukmu. Nantikan pilihan segar dengan penawaran menarik!
        </p>
        <button id="refreshLatestBtn" type="button" onclick="refreshLatestProducts()" class="empty-latest-btn">
          <i class="fa-solid fa-rotate-right"></i>
          <span>Perbarui Katalog</span>
        </button>
      </div>
    </div>
  `;

  if (!immediateMount) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById('emptyLatestCard')?.classList.add('is-mounted');
      });
    });
  }
}

function renderNearbyProducts(immediateMount = false) {
  const container = document.getElementById('nearbyProductsContainer');
  if (!container) return;

  const nearbyList = Array.isArray(window.NEARBY_PRODUCTS)
    ? window.NEARBY_PRODUCTS
    : (typeof NEARBY_PRODUCTS !== 'undefined' && Array.isArray(NEARBY_PRODUCTS) ? NEARBY_PRODUCTS : []);

  if (nearbyList.length > 0) {
    const target = container.querySelector('#produk-tambahan-api') || container;
    const cardsHtml = nearbyList.map((item, idx) => {
      const closed = Boolean(item.isClosed);
      const distText = extractNearbyDistanceText(null, item.distance || '0.0 km');
      const etaText = hitungWaktuTempuh(distText);
      const imgSrc = sanitizeUrl(item.image || NEARBY_IMAGE_FALLBACK, NEARBY_IMAGE_FALLBACK);
      const safeUrl = sanitizeUrl(item.url, '#');

      return `
        <div class="item-nearby-row ${closed ? 'is-store-closed' : 'is-store-open'}" style="--card-delay:${Math.min(idx, 8) * 55}ms">
          <a href="${escapeHtml(safeUrl)}" class="item-nearby-link">
            <div class="item-nearby-img-wrapper ${closed ? 'img-tutup-mode' : ''}">
              <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.title || 'Toko Pilihan')}" loading="lazy" class="item-nearby-image" />
              ${closed ? '<div class="closed-badge-image"><i class="fas fa-moon" aria-hidden="true"></i><span>Di Luar Operasional</span></div>' : ''}
            </div>
            <div class="item-nearby-content-right">
              <div class="item-nearby-title">${escapeHtml(item.title || 'Toko Pilihan')}</div>
              <div class="item-nearby-subtitle">${escapeHtml(item.subtitle || 'Toko Sekitaran anda')}</div>
              <div class="item-nearby-meta-row">
                ${buildNearbyMetaRowHtml(closed, distText, etaText)}
              </div>
            </div>
          </a>
        </div>
      `;
    }).join('');

    if (target.id === 'produk-tambahan-api') {
      target.innerHTML = cardsHtml;
    } else {
      container.innerHTML = `<div class="item-nearby-head">${cardsHtml}</div>`;
    }

    container.querySelectorAll('.item-nearby-row').forEach((row, idx) => {
      const item = nearbyList[idx] || {};
      susunUlangStrukturCard(row, {
        title: item.title,
        subtitle: item.subtitle,
        distance: item.distance,
        image: item.image,
        isClosed: Boolean(item.isClosed)
      });
    });
    toggleNearbyFallback(container, false);
    return;
  }

  const injectedRows = Array.from(container.querySelectorAll('.item-nearby-row, .item-row'))
    .filter((el) => !el.closest('#nearbyFallbackEmpty, #emptyNearbyCard'));

  if (injectedRows.length > 0) {
    injectedRows.forEach((row, idx) => {
      row.style.setProperty('--card-delay', `${Math.min(idx, 8) * 55}ms`);
      susunUlangStrukturCard(row);
    });
    toggleNearbyFallback(container, false);
    return;
  }

  if (!isPlaceholderOrEmptyProductText(container, '{lokasi_terdekat}')) {
    toggleNearbyFallback(container, false);
    return;
  }

  renderEmptyNearbyCard(immediateMount);
}

function refreshNearbyProducts() {
  const btn = document.getElementById('refreshNearbyBtn');
  if (btn) {
    btn.disabled = true;
    btn.classList.add('is-spinning');
  }

  if (refreshTimers.nearby) clearTimeout(refreshTimers.nearby);

  refreshTimers.nearby = setTimeout(() => {
    renderNearbyProducts(true);
    const nextBtn = document.getElementById('refreshNearbyBtn');
    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.classList.remove('is-spinning');
    }
  }, 420);
}

function renderLatestProducts(immediateMount = false) {
  const container = document.getElementById('latestProductsContainer');
  if (!container) return;

  const latestList = Array.isArray(window.LATEST_PRODUCTS)
    ? window.LATEST_PRODUCTS
    : (typeof LATEST_PRODUCTS !== 'undefined' && Array.isArray(LATEST_PRODUCTS) ? LATEST_PRODUCTS : []);

  if (latestList.length > 0) {
    const cardsHtml = latestList.map((item, idx) => {
      const strikeHtml = item.strikePrice
        ? `<strike class="item-price-coret">${escapeHtml(item.strikePrice)}</strike>`
        : '';
      return `
        <div class="item-row" style="animation-delay: ${idx * 0.06}s;">
          <a href="${escapeHtml(sanitizeUrl(item.url, '#'))}" class="item-link">
            <img src="${escapeHtml(sanitizeUrl(item.image, NEARBY_IMAGE_FALLBACK))}" alt="${escapeHtml(item.title || '')}" loading="lazy" class="item-image" />
            <div class="item-title">${escapeHtml(item.title || '')}</div>
            ${strikeHtml}
            <div class="item-price-format">${escapeHtml(item.price || '')}</div>
          </a>
        </div>
      `;
    }).join('');

    container.innerHTML = `<div class="item-head">${cardsHtml}</div>`;
    return;
  }

  const injectedRows = Array.from(container.querySelectorAll('.item-row'))
    .filter((el) => !el.closest('#emptyLatestCard'));
  if (injectedRows.length > 0) return;

  if (!isPlaceholderOrEmptyProductText(container, '{produk_baru}')) return;

  renderEmptyLatestCard(immediateMount);
}

function refreshLatestProducts() {
  const btn = document.getElementById('refreshLatestBtn');
  if (btn) {
    btn.disabled = true;
    btn.classList.add('is-spinning');
  }

  if (refreshTimers.latest) clearTimeout(refreshTimers.latest);

  refreshTimers.latest = setTimeout(() => {
    renderLatestProducts(true);
    const nextBtn = document.getElementById('refreshLatestBtn');
    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.classList.remove('is-spinning');
    }
  }, 420);
}

function initWalletBalance() {
  const appState = getAppState();
  const textEl = document.getElementById('walletBalanceText');
  if (textEl) {
    const currentText = (textEl.textContent || '').trim();
    if (currentText && currentText !== '{saldo}') {
      appState.balanceRaw = currentText;
    }
  }
  renderWalletBalance();
}

function renderWalletBalance() {
  const appState = getAppState();
  const textEl = document.getElementById('walletBalanceText');
  const eyeEl = document.getElementById('balanceEyeIcon');
  if (!textEl || !eyeEl) return;

  if (appState.balanceHidden) {
    textEl.textContent = 'Rp ••••••';
    eyeEl.className = 'fa-regular fa-eye-slash';
  } else {
    textEl.textContent = formatSaldoDisplay(appState.balanceRaw);
    eyeEl.className = 'fa-regular fa-eye';
  }
  syncWalletBalanceScaling();
}

function toggleBalanceVisibility() {
  const appState = getAppState();
  appState.balanceHidden = !appState.balanceHidden;
  renderWalletBalance();
}

function toggleSearchBox(forceState) {
  const appState = getAppState();
  const nextOpen = typeof forceState === 'boolean' ? forceState : !appState.searchOpen;
  appState.searchOpen = nextOpen;

  const drawer = document.getElementById('searchDrawer');
  const btn = document.getElementById('searchToggleBtn');
  const icon = document.getElementById('searchToggleIcon');
  const input = document.getElementById('search');
  const clearBtn = document.getElementById('searchClearBtn');

  if (drawer) {
    drawer.classList.toggle('is-open', nextOpen);
    drawer.setAttribute('aria-hidden', String(!nextOpen));
  }
  if (btn) {
    btn.classList.toggle('is-active', nextOpen);
    btn.setAttribute('aria-expanded', String(nextOpen));
    btn.setAttribute('aria-label', nextOpen ? 'Tutup pencarian' : 'Buka pencarian');
  }
  if (icon) {
    icon.className = nextOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-magnifying-glass';
  }
  if (input) {
    input.tabIndex = nextOpen ? 0 : -1;
    if (nextOpen) {
      setTimeout(() => input.focus({ preventScroll: true }), 120);
    } else {
      input.blur();
    }
  }
  if (clearBtn) {
    clearBtn.tabIndex = nextOpen ? 0 : -1;
  }
}

function toggleSearchClearBtn() {
  const input = document.getElementById('search');
  const clearBtn = document.getElementById('searchClearBtn');
  if (!input || !clearBtn) return;
  clearBtn.classList.toggle('hidden', input.value.length === 0);
}

function clearSearchInput() {
  const input = document.getElementById('search');
  if (!input) return;
  input.value = '';
  toggleSearchClearBtn();
  input.focus();
}

function updatePromoCarouselUI() {
  const appState = getAppState();
  const track = document.getElementById('promoBannerTrack');
  if (track) track.style.transform = `translateX(-${appState.carouselIndex * 100}%)`;

  const dots = document.querySelectorAll('#promoCarouselDots .banner-dot');
  dots.forEach((dot, idx) => {
    dot.classList.toggle('is-active', idx === appState.carouselIndex);
  });
}

function goToPromoSlide(index) {
  const appState = getAppState();
  const total = Math.max(1, appState.carouselTotal || 3);
  appState.carouselIndex = ((index % total) + total) % total;
  updatePromoCarouselUI();
  restartCarouselAutoSlide();
}

function startCarouselAutoSlide() {
  const appState = getAppState();
  stopCarouselAutoSlide();
  const total = Math.max(1, appState.carouselTotal || 3);
  appState.carouselTimer = setInterval(() => {
    appState.carouselIndex = (appState.carouselIndex + 1) % total;
    updatePromoCarouselUI();
  }, 4200);
}

function stopCarouselAutoSlide() {
  const appState = getAppState();
  if (appState.carouselTimer) {
    clearInterval(appState.carouselTimer);
    appState.carouselTimer = null;
  }
}

function pauseCarouselAutoSlide() { stopCarouselAutoSlide(); }
function resumeCarouselAutoSlide() { startCarouselAutoSlide(); }
function restartCarouselAutoSlide() { startCarouselAutoSlide(); }

function handleCarouselTouchStart(e) {
  const appState = getAppState();
  pauseCarouselAutoSlide();
  if (e.touches && e.touches.length > 0) {
    appState.carouselTouchStartX = e.touches[0].clientX;
  }
}

function handleCarouselTouchEnd(e) {
  const appState = getAppState();
  if (e.changedTouches && e.changedTouches.length > 0) {
    const deltaX = e.changedTouches[0].clientX - appState.carouselTouchStartX;
    if (Math.abs(deltaX) > 40) {
      if (deltaX < 0) goToPromoSlide(appState.carouselIndex + 1);
      else goToPromoSlide(appState.carouselIndex - 1);
      return;
    }
  }
  resumeCarouselAutoSlide();
}

function renderImageSwiperSlides() {
  const appState = getAppState();
  const track = document.getElementById('imageSwiperTrack');
  const dotsWrap = document.getElementById('imageSwiperDots');
  if (!track || !dotsWrap) return;

  const slides = Array.isArray(window.IMAGE_SWIPER_SLIDES)
    ? window.IMAGE_SWIPER_SLIDES
    : (typeof IMAGE_SWIPER_SLIDES !== 'undefined' && Array.isArray(IMAGE_SWIPER_SLIDES) ? IMAGE_SWIPER_SLIDES : []);

  appState.imageSwiperTotal = slides.length;
  if (!slides.length) {
    track.innerHTML = '';
    dotsWrap.innerHTML = '';
    return;
  }

  track.innerHTML = slides.map((slide) => {
    const targetUrl = sanitizeUrl(slide.link, '#');
    const safeImg = sanitizeUrl(slide.image, NEARBY_IMAGE_FALLBACK);
    return `
      <div data-slide-url="${escapeHtml(targetUrl)}" role="button" tabindex="0" class="image-swiper-slide">
        <div class="image-swiper-media">
          <img src="${escapeHtml(safeImg)}" alt="${escapeHtml(slide.alt || slide.title || '')}" loading="lazy" class="image-swiper-img" />
        </div>
        <div class="image-swiper-body">
          <div class="image-swiper-text">
            <span class="image-swiper-tag">
              <i class="fa-solid ${escapeHtml(slide.badgeIcon || 'fa-sparkles')}"></i> ${escapeHtml(slide.badgeText || '')}
            </span>
            <h4 class="image-swiper-heading">${escapeHtml(slide.title || '')}</h4>
            <p class="image-swiper-sub">${escapeHtml(slide.subtitle || '')}</p>
          </div>
          <a href="${escapeHtml(targetUrl)}" class="image-swiper-cta">
            <span>${escapeHtml(slide.ctaText || 'Lihat')}</span>
            <i class="fa-solid ${escapeHtml(slide.ctaIcon || 'fa-arrow-right')}"></i>
          </a>
        </div>
      </div>
    `;
  }).join('');

  track.querySelectorAll('.image-swiper-slide').forEach((slideEl) => {
    const url = slideEl.getAttribute('data-slide-url') || '#';
    const go = () => {
      if (url && url !== '#') window.location.href = url;
    };
    slideEl.addEventListener('click', (ev) => {
      if (ev.target.closest('a')) return;
      go();
    });
    slideEl.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        go();
      }
    });
  });

  dotsWrap.innerHTML = slides.map((_, idx) => `
    <button type="button" data-swiper-slide="${idx}" onclick="goToImageSwiperSlide(${idx})"
      aria-label="Gambar ${idx + 1}" class="swiper-dot-btn ${idx === appState.imageSwiperIndex ? 'is-active' : ''}"></button>
  `).join('');
}

function updateImageSwiperUI() {
  const appState = getAppState();
  const frame = document.getElementById('imageSwiperFrame');
  const track = document.getElementById('imageSwiperTrack');
  if (track && frame) {
    const slideWidth = frame.clientWidth;
    const offsetPx = appState.imageSwiperIndex * (slideWidth + (appState.imageSwiperGapPx || 14));
    track.style.transform = `translate3d(-${offsetPx}px, 0, 0)`;
  }

  const dots = document.querySelectorAll('#imageSwiperDots .swiper-dot-btn');
  dots.forEach((dot, idx) => {
    dot.classList.toggle('is-active', idx === appState.imageSwiperIndex);
  });
}

function goToImageSwiperSlide(index) {
  const appState = getAppState();
  const total = appState.imageSwiperTotal;
  if (!total) return;
  appState.imageSwiperIndex = ((index % total) + total) % total;
  updateImageSwiperUI();
  startImageSwiperAutoSlide();
}

function nextImageSwiperSlide() {
  goToImageSwiperSlide(getAppState().imageSwiperIndex + 1);
}

function prevImageSwiperSlide() {
  goToImageSwiperSlide(getAppState().imageSwiperIndex - 1);
}

function startImageSwiperAutoSlide() {
  const appState = getAppState();
  stopImageSwiperAutoSlide();
  if (!appState.imageSwiperTotal) return;
  appState.imageSwiperTimer = setInterval(() => {
    appState.imageSwiperIndex = (appState.imageSwiperIndex + 1) % appState.imageSwiperTotal;
    updateImageSwiperUI();
  }, 4600);
}

function stopImageSwiperAutoSlide() {
  const appState = getAppState();
  if (appState.imageSwiperTimer) {
    clearInterval(appState.imageSwiperTimer);
    appState.imageSwiperTimer = null;
  }
}

function pauseImageSwiperAutoSlide() { stopImageSwiperAutoSlide(); }
function resumeImageSwiperAutoSlide() { startImageSwiperAutoSlide(); }

function handleImageSwiperTouchStart(e) {
  const appState = getAppState();
  pauseImageSwiperAutoSlide();
  if (e.touches && e.touches.length > 0) {
    appState.imageSwiperTouchStartX = e.touches[0].clientX;
  }
}

function handleImageSwiperTouchEnd(e) {
  const appState = getAppState();
  if (e.changedTouches && e.changedTouches.length > 0) {
    const deltaX = e.changedTouches[0].clientX - appState.imageSwiperTouchStartX;
    if (Math.abs(deltaX) > 38) {
      if (deltaX < 0) nextImageSwiperSlide();
      else prevImageSwiperSlide();
      return;
    }
  }
  resumeImageSwiperAutoSlide();
}

function openModal(title, bodyHtml) {
  const backdrop = document.getElementById('modalBackdrop');
  const sheet = document.getElementById('bottomSheet');
  const titleEl = document.getElementById('sheetTitle');
  const bodyEl = document.getElementById('sheetBody');
  if (!backdrop || !sheet || !titleEl || !bodyEl) return;

  if (modalCloseTimer) {
    clearTimeout(modalCloseTimer);
    modalCloseTimer = null;
  }

  titleEl.textContent = title;
  bodyEl.innerHTML = bodyHtml;

  backdrop.classList.remove('hidden');
  requestAnimationFrame(() => {
    backdrop.classList.add('is-open');
    sheet.classList.add('is-open');
  });
}

function closeModal() {
  const backdrop = document.getElementById('modalBackdrop');
  const sheet = document.getElementById('bottomSheet');
  if (!backdrop || !sheet) return;

  backdrop.classList.remove('is-open');
  sheet.classList.remove('is-open');
  if (modalCloseTimer) clearTimeout(modalCloseTimer);
  modalCloseTimer = setTimeout(() => {
    backdrop.classList.add('hidden');
    modalCloseTimer = null;
  }, 320);
  document.body.style.overflow = '';
}

/* ---------------------------------------------------------
   5A. EMPTY STATE TOKO TERDEKAT & PRODUK TERBARU
---------------------------------------------------------- */
let isRenderingNearbyEmpty = false;
let isRenderingLatestEmpty = false;

function hasRealNearbyStore(container) {
  if (!container) return false;

  const extraApi = container.querySelector('#produk-tambahan-api');
  const hasApiItems = !!(extraApi && extraApi.querySelector('.item-nearby-row, .item-row, a, [data-product-id], [data-store-id]'));
  if (hasApiItems) return true;

  const nodes = container.querySelectorAll(
    '.item-nearby-row, .item-row, .product-card, .store-card, .merchant-card, .item-card, [data-product-id], [data-store-id]'
  );
  const realNodes = Array.from(nodes).filter((el) => !el.closest('#nearbyFallbackEmpty, #emptyNearbyCard'));
  if (realNodes.length > 0) return true;

  return !isPlaceholderOrEmptyProductText(container, '{lokasi_terdekat}');
}

function syncNearbyEmptyState() {
  const container = document.getElementById('nearbyProductsContainer');
  if (!container || isRenderingNearbyEmpty) return;

  isRenderingNearbyEmpty = true;
  if (hasRealNearbyStore(container)) {
    container.querySelectorAll('.item-nearby-row, .item-row').forEach((row, idx) => {
      if (!row.closest('#nearbyFallbackEmpty, #emptyNearbyCard')) {
        if (row.dataset.normalized !== '1') {
          row.style.setProperty('--card-delay', `${Math.min(idx, 8) * 55}ms`);
          susunUlangStrukturCard(row);
        } else {
          row.querySelectorAll('img').forEach(bindNearbyImageFallback);
        }
      }
    });
    toggleNearbyFallback(container, false);
  } else if (!container.querySelector('#emptyNearbyCard')) {
    renderNearbyProducts(true);
  }
  requestAnimationFrame(() => { isRenderingNearbyEmpty = false; });
}

function syncLatestEmptyState() {
  const container = document.getElementById('latestProductsContainer');
  if (!container || isRenderingLatestEmpty) return;

  isRenderingLatestEmpty = true;
  const injectedRows = Array.from(container.querySelectorAll('.item-row'))
    .filter((el) => !el.closest('#emptyLatestCard'));
  if (injectedRows.length === 0 && isPlaceholderOrEmptyProductText(container, '{produk_baru}') && !container.querySelector('#emptyLatestCard')) {
    renderLatestProducts(true);
  }
  requestAnimationFrame(() => { isRenderingLatestEmpty = false; });
}

function initNearbyEmptyStateObserver() {
  syncNearbyEmptyState();
  syncLatestEmptyState();

  if (typeof MutationObserver === 'undefined') return;

  const nearbyContainer = document.getElementById('nearbyProductsContainer');
  if (nearbyContainer) {
    let debounceTimer = null;
    const observer = new MutationObserver(() => {
      if (isRenderingNearbyEmpty) return;
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(syncNearbyEmptyState, 80);
    });
    observer.observe(nearbyContainer, { childList: true, characterData: true, subtree: true });
  }

  const latestContainer = document.getElementById('latestProductsContainer');
  if (latestContainer) {
    let latestTimer = null;
    const latestObserver = new MutationObserver(() => {
      if (isRenderingLatestEmpty) return;
      clearTimeout(latestTimer);
      latestTimer = setTimeout(syncLatestEmptyState, 80);
    });
    latestObserver.observe(latestContainer, { childList: true, characterData: true, subtree: true });
  }
}

/* ---------------------------------------------------------
   5B. AUTO-SCALE NOMINAL SALDO (>= 1.000.000)
---------------------------------------------------------- */
function parseBalanceNumber(rawText) {
  if (!rawText) return 0;
  const cleaned = String(rawText).trim();
  if (cleaned.includes('{saldo}')) return 0;

  if (/^[•*]+$/.test(cleaned)) {
    return cleaned.length >= 9 ? 10000000 : (cleaned.length >= 7 ? 1000000 : 0);
  }

  const beforeComma = cleaned.split(',')[0];
  const digitsOnly = beforeComma.replace(/[^\d]/g, '');
  if (!digitsOnly) return 0;

  const parsed = Number(digitsOnly);
  return Number.isFinite(parsed) ? parsed : 0;
}

function syncWalletBalanceScaling() {
  const balanceEl = document.getElementById('walletBalanceText');
  if (!balanceEl) return;

  const text = (balanceEl.textContent || '').trim();
  const amount = parseBalanceNumber(text);

  balanceEl.classList.remove('is-million', 'is-multi-million');
  balanceEl.style.fontSize = '';

  if (amount >= 100000000 || text.length >= 16) {
    balanceEl.classList.add('is-multi-million');
  } else if (amount >= 1000000 || text.length >= 11) {
    balanceEl.classList.add('is-million');
  }

  const wrap = balanceEl.parentElement;
  if (wrap && balanceEl.scrollWidth > wrap.clientWidth && wrap.clientWidth > 0) {
    const computed = parseFloat(window.getComputedStyle(balanceEl).fontSize) || 16;
    const ratio = wrap.clientWidth / balanceEl.scrollWidth;
    const nextSize = Math.max(11, Math.floor(computed * ratio * 0.96));
    balanceEl.style.fontSize = nextSize + 'px';
  }
}

function initWalletBalanceObserver() {
  const balanceEl = document.getElementById('walletBalanceText');
  syncWalletBalanceScaling();
  if (!balanceEl || typeof MutationObserver === 'undefined') return;

  const observer = new MutationObserver(() => {
    requestAnimationFrame(syncWalletBalanceScaling);
  });
  observer.observe(balanceEl, { childList: true, characterData: true, subtree: true });
  window.addEventListener('resize', () => {
    requestAnimationFrame(syncWalletBalanceScaling);
  }, { passive: true });
}

/* ---------------------------------------------------------
   5C. POIN REAL {poin}, LEVEL, KARCIS GAS & KARCIS HARIAN
---------------------------------------------------------- */
let lastRenderedVoucherLevel = '';

function getLevelSettingsConfig() {
  return typeof LEVEL_SETTINGS === 'object' && LEVEL_SETTINGS ? LEVEL_SETTINGS : {
    Bronze: { key: 'Bronze', min: 0, next: 500, nextName: 'Silver', icon: 'fa-shield', pillIcon: 'fa-medal', bgStart: '#fff7ed', bgEnd: '#ffedd5', border: '#fdba74', text: '#9a3412', accent: 'linear-gradient(135deg, #ea580c, #9a3412)', pillBg: 'linear-gradient(135deg, #f97316, #9a3412)', pillShadow: 'rgba(194,65,12,0.34)', bar: 'linear-gradient(90deg, #f97316, #c2410c)' },
    Silver: { key: 'Silver', min: 500, next: 1500, nextName: 'Gold', icon: 'fa-award', pillIcon: 'fa-gem', bgStart: '#f8fafc', bgEnd: '#dbeafe', border: '#93c5fd', text: '#1d4ed8', accent: 'linear-gradient(135deg, #475569, #1d4ed8)', pillBg: 'linear-gradient(135deg, #64748b, #1d4ed8)', pillShadow: 'rgba(29,78,216,0.34)', bar: 'linear-gradient(90deg, #64748b, #1d4ed8)' },
    Gold: { key: 'Gold', min: 1500, next: 3000, nextName: 'Platinum', icon: 'fa-crown', pillIcon: 'fa-crown', bgStart: '#fffbeb', bgEnd: '#fef3c7', border: '#fcd34d', text: '#92400e', accent: 'linear-gradient(135deg, #f59e0b, #92400e)', pillBg: 'linear-gradient(135deg, #f59e0b, #92400e)', pillShadow: 'rgba(180,83,9,0.34)', bar: 'linear-gradient(90deg, #f59e0b, #b45309)' },
    Platinum: { key: 'Platinum', min: 3000, next: null, nextName: null, icon: 'fa-gem', pillIcon: 'fa-star', bgStart: '#faf5ff', bgEnd: '#fce7f3', border: '#e879f9', text: '#86198f', accent: 'linear-gradient(135deg, #7c3aed, #db2777)', pillBg: 'linear-gradient(135deg, #7c3aed, #db2777)', pillShadow: 'rgba(124,58,237,0.34)', bar: 'linear-gradient(90deg, #7c3aed, #db2777)' }
  };
}

function getVoucherConfig() {
  return typeof VOUCHER_CONFIG === 'object' && VOUCHER_CONFIG ? VOUCHER_CONFIG : {
    Bronze: { bgClass: 'v-bg-bronze', discount: '10%', code: 'BRONZE10', info: 'Voucher member Bronze', actionLink: '#' }
  };
}

function parsePointsValue(rawText) {
  if (!rawText) return 0;
  const str = String(rawText).trim();
  if (!str || str.includes('{poin}')) return 0;
  const num = Number(str.replace(/[^\d.-]/g, ''));
  return Number.isFinite(num) ? Math.max(0, Math.floor(num)) : 0;
}

function resolveGasLevel(points) {
  const levels = getLevelSettingsConfig();
  if (levels.Platinum && points >= levels.Platinum.min) return levels.Platinum;
  if (levels.Gold && points >= levels.Gold.min) return levels.Gold;
  if (levels.Silver && points >= levels.Silver.min) return levels.Silver;
  return levels.Bronze;
}

function syncTicketNotchBackground() {
  const sheet = document.querySelector('.home-white-sheet');
  const bgColor = sheet ? (window.getComputedStyle(sheet).backgroundColor || '#ffffff') : '#ffffff';
  document.querySelectorAll('.ticket-level-card, .daily-ticket-card').forEach((el) => {
    el.style.setProperty('--ticket-bg', bgColor);
  });
}

function copyVoucherCode(code, btnEl) {
  if (!code) return;
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(code).catch(() => {});
  } else {
    const ta = document.createElement('textarea');
    ta.value = code;
    ta.style.position = 'fixed';
    ta.style.left = '-999999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
  }

  if (btnEl && btnEl.classList && (btnEl.classList.contains('ticket-btn-copy') || btnEl.classList.contains('daily-copy-btn'))) {
    const orig = btnEl.dataset.origHtml || btnEl.innerHTML;
    btnEl.dataset.origHtml = orig;
    btnEl.classList.add('copied');
    btnEl.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i><span>Tersalin</span>';
    clearTimeout(btnEl._t);
    btnEl._t = setTimeout(() => {
      btnEl.classList.remove('copied');
      btnEl.innerHTML = orig;
    }, 1800);
  }

  if (typeof showToast === 'function') {
    showToast('Kode voucher ' + code + ' tersalin', 'success');
  }
}

function scrollDailyTickets(delta) {
  const container = document.getElementById('dailyVoucherContainer');
  if (!container) return;
  container.scrollBy({ left: delta, behavior: 'smooth' });
}

async function getGasVoucherExpiry(userId, levelName) {
  const gasUrl = typeof GAS_WEB_APP_URL === 'string' ? GAS_WEB_APP_URL.trim() : '';
  if (!gasUrl) {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString();
  }
  try {
    const safeUserId = encodeURIComponent(userId || '{userid}');
    const safeLevel = encodeURIComponent(levelName);
    const res = await fetch(`${gasUrl}?userId=${safeUserId}&level=${safeLevel}`);
    return await res.text();
  } catch (e) {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString();
  }
}

async function renderLevelVoucherCard(levelKey, forceRender = false) {
  const container = document.getElementById('levelVoucherContainer');
  if (!container) return;

  const voucherConf = getVoucherConfig();
  const vConf = voucherConf[levelKey] || voucherConf.Bronze || {
    bgClass: 'v-bg-bronze',
    discount: '10%',
    code: 'BRONZE10',
    info: 'Voucher member',
    actionLink: '#'
  };

  if (forceRender || lastRenderedVoucherLevel !== levelKey || !container.innerHTML.trim()) {
    const safeCode = escapeHtml(vConf.code || '');
    const safeLink = escapeHtml(sanitizeUrl(vConf.actionLink, '#'));
    container.innerHTML = `
      <div class="ticket-level-card ${escapeHtml(vConf.bgClass || 'v-bg-bronze')}">
        <div class="ticket-level-stub">
          <span class="ticket-stub-label">Diskon</span>
          <h4 class="ticket-stub-value">${escapeHtml(vConf.discount || '')}</h4>
          <span class="ticket-stub-tag" style="margin-top: 10px; text-align: center">Pakai Segera</span>
        </div>
        <div class="ticket-level-body">
          <div>
            <div class="ticket-meta-top">
              <span class="ticket-expiry-badge">
                <span class="ticket-expiry-dot" aria-hidden="true"></span>
                <span id="gasVoucherExpiryText">Memuat...</span>
              </span>
              <span class="ticket-code-pill" role="button" tabindex="0" data-voucher-code="${safeCode}" title="Klik untuk salin kode">
                <i class="fa-solid fa-barcode" aria-hidden="true"></i>
                <span>${safeCode}</span>
              </span>
            </div>

            <h4 class="ticket-level-title">
              <i class="fa-solid fa-ticket-simple" aria-hidden="true"></i>
              <span>Voucher Level ${escapeHtml(levelKey)}</span>
            </h4>
            <p class="ticket-level-desc">${escapeHtml(vConf.info || '')}</p>
          </div>
          <div class="ticket-level-actions">
            <button type="button" class="ticket-btn-copy" data-voucher-code="${safeCode}">
              <i class="fa-regular fa-copy" aria-hidden="true"></i>
              <span>Salin</span>
            </button>
            <a href="${safeLink}" class="ticket-btn-use">
              <span>Gunakan</span>
              <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </a>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-voucher-code]').forEach((el) => {
      const codeVal = el.getAttribute('data-voucher-code') || '';
      el.addEventListener('click', () => copyVoucherCode(codeVal, el));
      if (el.getAttribute('role') === 'button') {
        el.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            copyVoucherCode(codeVal, el);
          }
        });
      }
    });

    lastRenderedVoucherLevel = levelKey;
    syncTicketNotchBackground();
  }

  const jagelConf = typeof JAGEL_CONFIG === 'object' && JAGEL_CONFIG ? JAGEL_CONFIG : {};
  const expiryRaw = await getGasVoucherExpiry(jagelConf.userId, levelKey);
  const expiryEl = document.getElementById('gasVoucherExpiryText');
  if (expiryEl) {
    const parsed = new Date(expiryRaw);
    const formatted = Number.isNaN(parsed.getTime())
      ? String(expiryRaw)
      : parsed.toLocaleDateString('id-ID') + ' ' + parsed.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    expiryEl.textContent = formatted;
  }
}

function renderDailyVouchers() {
  const section = document.getElementById('dailyVoucherSection');
  const container = document.getElementById('dailyVoucherContainer');
  if (!section || !container) return;

  const dailyList = typeof DAILY_VOUCHER_CONFIG !== 'undefined' && Array.isArray(DAILY_VOUCHER_CONFIG)
    ? DAILY_VOUCHER_CONFIG
    : [];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const activeVouchers = dailyList.filter((v) => {
    if (!v.show) return false;
    const exp = new Date(v.expiry);
    exp.setHours(0, 0, 0, 0);
    return Number.isNaN(exp.getTime()) || today <= exp;
  });

  if (!activeVouchers.length) {
    section.style.display = 'none';
    container.innerHTML = '';
    return;
  }

  section.style.display = 'block';
  container.innerHTML = activeVouchers.map((v, idx) => `
    <div class="daily-ticket-card ${escapeHtml(v.class || 'dv-1')}" style="--idx:${idx};">
      <div class="daily-ticket-top">
        <span class="daily-ticket-badge"><i class="fa-solid fa-bolt" aria-hidden="true"></i> ${escapeHtml(v.usage || '')}</span>
        <div class="daily-ticket-name">${escapeHtml(v.name || '')}</div>
        <div class="daily-ticket-disc">${escapeHtml(v.disc || '')}</div>
        <div class="daily-ticket-sub">Karcis Harian</div>
        <div class="daily-ticket-code"><i class="fa-solid fa-ticket" aria-hidden="true"></i><span>${escapeHtml(v.code || '')}</span></div>
      </div>
      <div class="daily-ticket-tear"></div>
      <div class="daily-ticket-bottom">
        <button type="button" class="daily-copy-btn" data-voucher-code="${escapeHtml(v.code || '')}">
          <i class="fa-regular fa-copy" aria-hidden="true"></i><span>SALIN KODE</span>
        </button>
        <div class="daily-ticket-expiry">s/d ${escapeHtml(v.expiry || '')}</div>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.daily-copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => copyVoucherCode(btn.getAttribute('data-voucher-code') || '', btn));
  });

  syncTicketNotchBackground();
}

function syncLoyaltyCards(overridePoints, forceVoucherRender = false) {
  const pointsEl = document.getElementById('userPointsText');
  const hintEl = document.getElementById('pointsHintText');
  const cardEl = document.getElementById('loyaltyLevelCard');
  const pillIconEl = document.getElementById('loyaltyPillIcon');
  const levelTextEl = document.getElementById('loyaltyLevelText');
  const iconEl = document.getElementById('loyaltyLevelIcon');
  const fillEl = document.getElementById('loyaltyProgressFill');
  const statusEl = document.getElementById('loyaltyStatusText');
  const nextEl = document.getElementById('loyaltyNextText');
  if (!pointsEl || !cardEl || !fillEl) return;

  const rawText = (pointsEl.textContent || '').trim();
  const isPlaceholder = overridePoints === undefined && rawText.includes('{poin}');
  const points = overridePoints !== undefined
    ? Math.max(0, Math.floor(Number(overridePoints) || 0))
    : parsePointsValue(rawText);

  if (overridePoints !== undefined || (!isPlaceholder && /^\d+$/.test(rawText.replace(/[.,\s]/g, '')))) {
    pointsEl.textContent = points.toLocaleString('id-ID');
  }

  const tier = resolveGasLevel(points);
  cardEl.style.setProperty('--lvl-bg-start', tier.bgStart);
  cardEl.style.setProperty('--lvl-bg-end', tier.bgEnd);
  cardEl.style.setProperty('--lvl-border', tier.border);
  cardEl.style.setProperty('--lvl-text', tier.text);
  cardEl.style.setProperty('--lvl-accent', tier.accent);
  cardEl.style.setProperty('--lvl-pill-bg', tier.pillBg);
  cardEl.style.setProperty('--lvl-pill-shadow', tier.pillShadow);
  cardEl.style.setProperty('--lvl-bar', tier.bar);

  if (levelTextEl) levelTextEl.textContent = tier.key;
  if (pillIconEl) pillIconEl.className = 'fa-solid ' + tier.pillIcon;
  if (iconEl) iconEl.className = 'fa-solid ' + tier.icon;

  let percent = 100;
  let statusMsg = 'Level tertinggi aktif';
  let hintMsg = 'Level tertinggi Platinum tercapai';

  if (tier.next !== null) {
    const span = Math.max(1, tier.next - tier.min);
    percent = Math.max(0, Math.min(100, Math.round(((points - tier.min) / span) * 100)));
    const remaining = Math.max(0, tier.next - points);
    statusMsg = remaining + ' pts ke ' + tier.nextName;
    hintMsg = remaining.toLocaleString('id-ID') + ' poin lagi menuju ' + tier.nextName;
  }

  if (hintEl) hintEl.textContent = hintMsg;
  if (statusEl) statusEl.textContent = statusMsg;
  if (nextEl) nextEl.textContent = percent + '%';
  requestAnimationFrame(() => {
    fillEl.style.width = percent + '%';
  });

  renderLevelVoucherCard(tier.key, forceVoucherRender);
}

async function syncJagelPointsIfEnabled() {
  const jagelConf = typeof JAGEL_CONFIG === 'object' && JAGEL_CONFIG ? JAGEL_CONFIG : null;
  if (!jagelConf || !jagelConf.syncApi) return;
  const uid = String(jagelConf.userId || '').trim();
  if (!uid || uid.includes('{userid}')) return;

  try {
    const res = await fetch(`https://api.jagel.id/v1/user?type=user_id&value=${encodeURIComponent(uid)}&apikey=${encodeURIComponent(jagelConf.apiKey || '')}`);
    const result = await res.json();
    if (result && result.success && result.data && result.data.poin !== undefined) {
      const pointsEl = document.getElementById('userPointsText');
      if (pointsEl) pointsEl.textContent = String(result.data.poin);
      syncLoyaltyCards(result.data.poin);
    }
  } catch (e) {}
}

function initLoyaltyObserver() {
  renderDailyVouchers();
  syncLoyaltyCards(undefined, true);
  syncJagelPointsIfEnabled();

  const pointsEl = document.getElementById('userPointsText');
  if (!pointsEl || typeof MutationObserver === 'undefined') return;

  const observer = new MutationObserver(() => {
    requestAnimationFrame(() => syncLoyaltyCards());
  });
  observer.observe(pointsEl, { childList: true, characterData: true, subtree: true });
}

/* ---------------------------------------------------------
   6. FUNGSI STATUS VERIFIKASI EMAIL ({verifikasi_email})
---------------------------------------------------------- */
function initEmailVerificationCard() {
  const card = document.getElementById('emailVerifyCard');
  const iconWrap = document.getElementById('emailVerifyIcon');
  const titleEl = document.getElementById('emailVerifyTitle');
  const descEl = document.getElementById('emailVerifyDesc');
  const btnEl = document.getElementById('emailVerifyBtn');
  const pillEl = document.getElementById('emailVerifiedPill');
  if (!card) return;

  const rawStatus = (card.getAttribute('data-status') || '').trim().toLowerCase();
  const isUnverifiedWord =
    rawStatus.includes('belum') ||
    rawStatus.includes('unverified') ||
    rawStatus.includes('not ') ||
    rawStatus === '0' ||
    rawStatus === 'false' ||
    rawStatus === '{verifikasi_email}' ||
    rawStatus === '';

  const isVerified = !isUnverifiedWord && (
    rawStatus === '1' ||
    rawStatus === 'true' ||
    rawStatus.includes('sudah') ||
    rawStatus.includes('terverifikasi') ||
    rawStatus.includes('verified') ||
    rawStatus.includes('aktif') ||
    rawStatus.includes('yes') ||
    rawStatus.includes('ya')
  );

  if (isVerified) {
    card.classList.remove('is-unverified');
    card.classList.add('is-verified');
    if (iconWrap) iconWrap.innerHTML = '<i class="fa-solid fa-check"></i>';
    if (titleEl) titleEl.textContent = 'Email sudah terverifikasi';
    if (descEl) descEl.textContent = 'Akunmu sudah aman & terlindungi';
    if (btnEl) btnEl.style.display = 'none';
    if (pillEl) pillEl.style.display = 'inline-flex';
  } else {
    card.classList.remove('is-verified');
    card.classList.add('is-unverified');
    if (iconWrap) iconWrap.innerHTML = '<i class="fa-solid fa-envelope-open-text"></i>';
    if (titleEl) titleEl.textContent = 'Email belum terverifikasi';
    if (descEl) descEl.textContent = 'Verifikasi sekarang untuk keamanan akunmu';
    if (btnEl) btnEl.style.display = 'inline-flex';
    if (pillEl) pillEl.style.display = 'none';
  }
}

/* ---------------------------------------------------------
   7. FUNGSI BOTTOM SHEET POP-UP (CAR, DELIVERY & ADMIN)
---------------------------------------------------------- */
function openBottomSheet(title, items) {
  const sheetTitle = document.getElementById('sheetTitle');
  const sheetBody = document.getElementById('sheetBody');
  const backdrop = document.getElementById('modalBackdrop');
  const sheet = document.getElementById('bottomSheet');
  if (!sheetTitle || !sheetBody || !backdrop || !sheet) return;

  if (modalCloseTimer) {
    clearTimeout(modalCloseTimer);
    modalCloseTimer = null;
  }

  sheetTitle.textContent = title;
  sheetBody.innerHTML = `
    <div class="option-card-list">
      ${(items || []).map((item) => `
        <a href="${escapeHtml(sanitizeUrl(item.link, '#'))}" class="option-card" onclick="closeModal()">
          <div class="neon-icon-3d ${escapeHtml(item.neonClass || 'neon-pink')}">
            <i class="fa-solid ${escapeHtml(item.icon || 'fa-circle-info')}"></i>
          </div>
          <div class="option-card-info">
            <div class="option-card-title-row">
              <h4 class="option-card-title">${escapeHtml(item.title || '')}</h4>
              <span class="option-badge ${escapeHtml(item.badgeClass || '')}">${escapeHtml(item.badge || '')}</span>
            </div>
            <p class="option-card-desc">${escapeHtml(item.desc || '')}</p>
          </div>
          <div class="option-card-arrow">
            <i class="fa-solid fa-chevron-right"></i>
          </div>
        </a>
      `).join('')}
    </div>
  `;

  backdrop.classList.remove('hidden');
  void sheet.offsetWidth;
  backdrop.classList.add('is-open');
  sheet.classList.add('is-open');
  document.body.style.overflow = 'hidden';
}

function openCarPopup() {
  openBottomSheet('Pilih Layanan Car', typeof CAR_OPTIONS !== 'undefined' ? CAR_OPTIONS : []);
}

function openDeliveryPopup() {
  openBottomSheet('Pilih Armada Delivery', typeof DELIVERY_OPTIONS !== 'undefined' ? DELIVERY_OPTIONS : []);
}

function openAdminPopup() {
  openBottomSheet('Hubungi Admin', typeof ADMIN_CONTACT_OPTIONS !== 'undefined' ? ADMIN_CONTACT_OPTIONS : []);
}

/* ---------------------------------------------------------
   8. RENDER MENU PROFIL (TAB AKUN)
---------------------------------------------------------- */
function renderProfileMenu() {
  const container = document.getElementById('profileMenuList');
  if (!container) return;

  const menuItems = typeof PROFILE_MENU_ITEMS !== 'undefined' && Array.isArray(PROFILE_MENU_ITEMS)
    ? PROFILE_MENU_ITEMS
    : [];

  const unreadCount = typeof getUnreadMessageCount === 'function' ? getUnreadMessageCount() : 0;

  container.innerHTML = menuItems.map((item) => {
    const showBadge = item.isMessage && unreadCount > 0;
    const badgeHtml = showBadge
      ? `<span class="msg-badge-wrap" aria-label="${unreadCount} pesan belum dibaca"><span class="msg-radar-badge">${unreadCount > 99 ? '99+' : unreadCount}</span></span>`
      : '';

    const isAdmin = item.action === 'admin' || item.link === '#hubungiAdmin' || item.link === '#hubungi-admin';
    const attrs = isAdmin
      ? `href="#hubungiAdmin" data-action="admin" role="button"`
      : `href="${escapeHtml(sanitizeUrl(item.link, '#'))}"`;

    const rawIcon = String(item.icon || 'fa-circle-info');
    const iconClass = rawIcon.startsWith('fa-brands ') ? rawIcon : `fa-solid ${rawIcon}`;

    return `
      <a ${attrs} class="profile-menu-card ${item.isLogout ? 'is-logout' : ''} ${showBadge ? 'profile-menu-card--has-badge' : ''}">
        <div class="profile-menu-icon ${escapeHtml(item.colorClass || 'pm-pink')}">
          <i class="${escapeHtml(iconClass)}"></i>
        </div>
        <div class="profile-menu-text">
          <h4 class="profile-menu-title">${escapeHtml(item.title || '')}</h4>
          <p class="profile-menu-sub">${escapeHtml(item.subtitle || '')}</p>
        </div>
        ${badgeHtml}
        <i class="fa-solid fa-chevron-right profile-menu-chevron"></i>
      </a>
    `;
  }).join('');

  bindProfileMenuActions();
}

function bindProfileMenuActions() {
  const container = document.getElementById('profileMenuList');
  if (!container || container.dataset.profileBound === '1') return;
  container.dataset.profileBound = '1';

  container.addEventListener('click', (e) => {
    const card = e.target.closest('[data-action="admin"], a[href="#hubungiAdmin"], a[href="#hubungi-admin"]');
    if (!card) return;
    e.preventDefault();
    e.stopPropagation();
    openAdminPopup();
  }, true);
}

/* ---------------------------------------------------------
   9. OVERRIDE CLICK TOMBOL CAR & DELIVERY DI SERVICE GRID
---------------------------------------------------------- */
function bindCustomServicePopups() {
  const serviceGrid = document.getElementById('serviceGrid');
  if (!serviceGrid) return;

  const links = getMenuLinksConfig();
  serviceGrid.addEventListener('click', (e) => {
    const targetLink = e.target.closest('a, button, [data-service-id]');
    if (!targetLink) return;

    const href = (targetLink.getAttribute('href') || '').trim();
    const dataId = (targetLink.getAttribute('data-service-id') || targetLink.getAttribute('data-id') || '').toLowerCase();
    const text = (targetLink.textContent || '').trim().toLowerCase();

    if (dataId === 'car' || (links.car && href === links.car) || href === '#menu-car' || text === 'car') {
      e.preventDefault();
      e.stopPropagation();
      openCarPopup();
      return;
    }

    if (dataId === 'delivery' || (links.delivery && href === links.delivery) || href === '#menu-delivery' || text === 'delivery') {
      e.preventDefault();
      e.stopPropagation();
      openDeliveryPopup();
    }
  }, true);
}

/* ---------------------------------------------------------
   10. NAVIGASI TAB (HOME / PROMO / AKUN)
---------------------------------------------------------- */
function switchTab(tabId) {
  const appState = getAppState();
  appState.activeTab = tabId;

  document.querySelectorAll('.tab-view').forEach((section) => {
    section.classList.add('hidden');
  });

  const activeView = document.getElementById('view-' + tabId);
  if (activeView) {
    activeView.classList.remove('hidden');
  }

  document.querySelectorAll('.nav-tab-btn').forEach((btn) => {
    const btnTab = btn.getAttribute('data-tab');
    btn.classList.toggle('is-active', btnTab === tabId);
  });

  const scrollArea = document.getElementById('mainScrollArea');
  if (scrollArea) {
    scrollArea.scrollTop = 0;
  }
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;

  syncStickyHeroDarkState();

  if (tabId === 'home') {
    syncNearbyEmptyState();
    syncLatestEmptyState();
  } else if (tabId === 'promo') {
    syncLoyaltyCards(undefined, true);
    renderDailyVouchers();
  } else if (tabId === 'akun') {
    initEmailVerificationCard();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  applyLinksConfig();
  renderServiceGrid();
  renderNearbyProducts(true);
  renderLatestProducts(true);
  initWalletBalance();
  renderImageSwiperSlides();
  updatePromoCarouselUI();
  startCarouselAutoSlide();
  updateImageSwiperUI();
  startImageSwiperAutoSlide();
  syncStickyHeroDarkState();

  window.addEventListener('scroll', syncStickyHeroDarkState, { passive: true });
  window.addEventListener('resize', updateImageSwiperUI, { passive: true });
  window.addEventListener('pagehide', () => {
    stopCarouselAutoSlide();
    stopImageSwiperAutoSlide();
    if (refreshTimers.nearby) clearTimeout(refreshTimers.nearby);
    if (refreshTimers.latest) clearTimeout(refreshTimers.latest);
  }, { passive: true });

  initNearbyEmptyStateObserver();
  initWalletBalanceObserver();
  initLoyaltyObserver();
  renderProfileMenu();
  initEmailVerificationCard();
  bindCustomServicePopups();
});
