   const I18N = {
      id: {
        brandBadge: "Syari'i",
        brandTagline: 'Move Closer, Live Better',
        searchPlaceholder: 'Cari layanan, kuliner, atau produk...',
        searchAriaOpen: 'Buka pencarian',
        searchAriaClose: 'Tutup pencarian',
        searchAriaInput: 'Cari',
        searchClearAria: 'Hapus pencarian',
        cartAria: 'Keranjang',
        langAria: 'Ganti bahasa',
        heroHeadline: 'Perjalanan<br/>Lebih Mudah<br/>untukmu <span class="hero-heart">♡</span>',
        heroSubcopy: 'Aman, nyaman &amp; ramah muslimah',
        heroCta: 'Pesan Ojek Sekarang',
        walletLabel: 'Saldo Anda',
        toggleBalanceAria: 'Tampilkan atau sembunyikan saldo',
        balanceHistoryAria: 'Riwayat Saldo',
        topup: 'Top Up',
        withdraw: 'Withdraw',
        promo1Heading: 'Promo Spesial',
        promo1DiscountPrefix: 'Diskon hingga',
        promo1Sub: 'Kode: <strong>PINKACEH50</strong>',
        promo1Cta: 'Yuk Pesan',
        promo2Pill: 'Aman &amp; Nyaman',
        promo2Heading: '100% Driver Wanita',
        promo2Sub: 'Perjalanan muslimah tenang ke seluruh Banda Aceh',
        promo2Cta: 'Coba Car',
        promo3Pill: 'Gratis Ongkir*',
        promo3Heading: 'Food &amp; Delivery Kilat',
        promo3Sub: 'Mie Aceh, kopi &amp; paket tiba hangat tepat waktu',
        promo3Cta: 'Pesan',
        nearbyTitle: 'Produk Terdekat',
        nearbyBadge: 'Sekitar Kamu',
        emptyNearbyTitle: 'Belum Ada Produk Terdekat di Sini',
        emptyNearbyDesc: 'Saat ini belum tersedia produk terdekat di sekitar lokasimu. Coba muat ulang area atau cek promo lainnya.',
        emptyNearbyBtn: 'Cek Ulang Lokasi',
        swiperTitle: 'Kuliner &amp; Promo Pilihan',
        swiperBadge: 'Hot',
        latestTitle: 'Produk terbaru',
        latestBadge: 'Baru',
        emptyLatestTitle: 'Produk Terbaru Belum Ada',
        emptyLatestDesc: 'Koleksi produk baru sedang disiapkan untukmu. Nantikan pilihan segar dengan penawaran menarik!',
        emptyLatestBtn: 'Perbarui Katalog',
        navHome: 'Home',
        navHistory: 'Riwayat',
        navMessage: 'Pesan',
        navAccount: 'Akun',
        services: {
          ojek: 'Ojek Motor',
          car: 'Car',
          delivery: 'Delivery',
          food: 'Food',
          jasa: 'Layanan Jasa',
          olshop: 'Olshop',
          ppob: 'PPOB',
          lainnya: 'Lainnya'
        }
      },
      en: {
        brandBadge: "Syari'i",
        brandTagline: 'Move Closer, Live Better',
        searchPlaceholder: 'Search services, food, or products...',
        searchAriaOpen: 'Open search',
        searchAriaClose: 'Close search',
        searchAriaInput: 'Search',
        searchClearAria: 'Clear search',
        cartAria: 'Cart',
        langAria: 'Switch language',
        heroHeadline: 'Easier<br/>Journeys<br/>for You <span class="hero-heart">♡</span>',
        heroSubcopy: 'Safe, comfortable &amp; Muslimah-friendly',
        heroCta: 'Book Ojek Now',
        walletLabel: 'Your Balance',
        toggleBalanceAria: 'Show or hide balance',
        balanceHistoryAria: 'Balance History',
        topup: 'Top Up',
        withdraw: 'Withdraw',
        promo1Heading: 'Special Promo',
        promo1DiscountPrefix: 'Up to',
        promo1Sub: 'Code: <strong>PINKACEH50</strong>',
        promo1Cta: 'Order Now',
        promo2Pill: 'Safe &amp; Comfy',
        promo2Heading: '100% Women Drivers',
        promo2Sub: 'Peaceful rides for women across Banda Aceh',
        promo2Cta: 'Try Car',
        promo3Pill: 'Free Delivery*',
        promo3Heading: 'Fast Food &amp; Delivery',
        promo3Sub: 'Aceh noodles, coffee &amp; parcels arrive warm on time',
        promo3Cta: 'Order',
        nearbyTitle: 'Nearby Products',
        nearbyBadge: 'Around You',
        emptyNearbyTitle: 'No Nearby Products Here Yet',
        emptyNearbyDesc: 'There are no nearby products around your location right now. Try refreshing your area or check other promos.',
        emptyNearbyBtn: 'Refresh Location',
        swiperTitle: 'Featured Food &amp; Promos',
        swiperBadge: 'Hot',
        latestTitle: 'Latest products',
        latestBadge: 'New',
        emptyLatestTitle: 'No Latest Products Yet',
        emptyLatestDesc: 'New product collections are being prepared for you. Stay tuned for fresh picks and great deals!',
        emptyLatestBtn: 'Refresh Catalog',
        navHome: 'Home',
        navHistory: 'History',
        navMessage: 'Messages',
        navAccount: 'Account',
        services: {
          ojek: 'Motorbike Ride',
          car: 'Car',
          delivery: 'Delivery',
          food: 'Food',
          jasa: 'Services',
          olshop: 'Shop',
          ppob: 'Bills &amp; Top-up',
          lainnya: 'More'
        }
      }
    };

       function t() {
      return I18N[state.lang] || I18N.id;
    }

    function pickLocalized(val) {
      if (val && typeof val === 'object') {
        return val[state.lang] || val.id || val.en || '';
      }
      return val || '';
    }

    function applyLanguageUI() {
      const dict = t();
      document.documentElement.lang = state.lang;

      const langLabel = document.getElementById('langToggleLabel');
      const langBtn = document.getElementById('langToggleBtn');
      if (langLabel) langLabel.textContent = state.lang.toUpperCase();
      if (langBtn) langBtn.setAttribute('aria-label', `${dict.langAria} (${state.lang.toUpperCase()})`);

      const brandBadge = document.getElementById('brandBadge');
      const brandTagline = document.getElementById('brandTagline');
      if (brandBadge) brandBadge.textContent = dict.brandBadge;
      if (brandTagline) brandTagline.textContent = dict.brandTagline;

      const searchInput = document.getElementById('search');
      const searchClear = document.getElementById('searchClearBtn');
      const searchToggle = document.getElementById('searchToggleBtn');
      const cartLink = document.getElementById('cartLink');
      if (searchInput) {
        searchInput.placeholder = dict.searchPlaceholder;
        searchInput.setAttribute('aria-label', dict.searchAriaInput);
      }
      if (searchClear) searchClear.setAttribute('aria-label', dict.searchClearAria);
      if (searchToggle) {
        searchToggle.setAttribute('aria-label', state.searchOpen ? dict.searchAriaClose : dict.searchAriaOpen);
      }
      if (cartLink) cartLink.setAttribute('aria-label', dict.cartAria);

      const heroHeadline = document.getElementById('heroHeadline');
      const heroSubcopy = document.getElementById('heroSubcopy');
      const heroCtaText = document.getElementById('heroCtaText');
      if (heroHeadline) heroHeadline.innerHTML = dict.heroHeadline;
      if (heroSubcopy) heroSubcopy.innerHTML = dict.heroSubcopy;
      if (heroCtaText) heroCtaText.textContent = dict.heroCta;

      const walletLabel = document.getElementById('walletLabel');
      const toggleBalanceBtn = document.getElementById('toggleBalanceBtn');
      const balanceHistoryLink = document.getElementById('balanceHistoryLink');
      const topupText = document.getElementById('topupText');
      const withdrawText = document.getElementById('withdrawText');
      if (walletLabel) walletLabel.textContent = dict.walletLabel;
      if (toggleBalanceBtn) toggleBalanceBtn.setAttribute('aria-label', dict.toggleBalanceAria);
      if (balanceHistoryLink) {
        balanceHistoryLink.setAttribute('aria-label', dict.balanceHistoryAria);
        balanceHistoryLink.setAttribute('title', dict.balanceHistoryAria);
      }
      if (topupText) topupText.textContent = dict.topup;
      if (withdrawText) withdrawText.textContent = dict.withdraw;

      const p1H = document.getElementById('promo1Heading');
      const p1D = document.getElementById('promo1DiscountLine');
      const p1S = document.getElementById('promo1Sub');
      const p1C = document.getElementById('promo1Cta');
      if (p1H) p1H.textContent = dict.promo1Heading;
      if (p1D) p1D.innerHTML = `${dict.promo1DiscountPrefix} <span class="promo-percent">50%</span>`;
      if (p1S) p1S.innerHTML = dict.promo1Sub;
      if (p1C) p1C.textContent = dict.promo1Cta;

      const p2P = document.getElementById('promo2Pill');
      const p2H = document.getElementById('promo2Heading');
      const p2S = document.getElementById('promo2Sub');
      const p2C = document.getElementById('promo2Cta');
      if (p2P) p2P.innerHTML = dict.promo2Pill;
      if (p2H) p2H.textContent = dict.promo2Heading;
      if (p2S) p2S.textContent = dict.promo2Sub;
      if (p2C) p2C.textContent = dict.promo2Cta;

      const p3P = document.getElementById('promo3Pill');
      const p3H = document.getElementById('promo3Heading');
      const p3S = document.getElementById('promo3Sub');
      const p3C = document.getElementById('promo3Cta');
      if (p3P) p3P.innerHTML = dict.promo3Pill;
      if (p3H) p3H.innerHTML = dict.promo3Heading;
      if (p3S) p3S.textContent = dict.promo3Sub;
      if (p3C) p3C.textContent = dict.promo3Cta;

      const nearbyTitle = document.getElementById('nearbySectionTitle');
      const nearbyBadge = document.getElementById('nearbySectionBadge');
      if (nearbyTitle) nearbyTitle.textContent = dict.nearbyTitle;
      if (nearbyBadge) nearbyBadge.innerHTML = `<i class="fa-solid fa-location-crosshairs"></i> ${dict.nearbyBadge}`;

      const swiperTitle = document.getElementById('imageSwiperSectionTitle');
      if (swiperTitle) swiperTitle.innerHTML = dict.swiperTitle;

      const latestTitle = document.getElementById('latestSectionTitle');
      const latestBadge = document.getElementById('latestSectionBadge');
      if (latestTitle) latestTitle.textContent = dict.latestTitle;
      if (latestBadge) latestBadge.innerHTML = `<i class="fa-solid fa-sparkles"></i> ${dict.latestBadge}`;

      const navHome = document.getElementById('navHomeLabel');
      const navHistory = document.getElementById('navHistoryLabel');
      const navMessage = document.getElementById('navMessageLabel');
      const navAccount = document.getElementById('navAccountLabel');
      if (navHome) navHome.textContent = dict.navHome;
      if (navHistory) navHistory.textContent = dict.navHistory;
      if (navMessage) navMessage.textContent = dict.navMessage;
      if (navAccount) navAccount.textContent = dict.navAccount;

      renderServiceGrid();
      renderImageSwiperSlides();
      updateImageSwiperUI();

      if (document.getElementById('emptyNearbyCard')) {
        renderEmptyNearbyCard(true);
      }
      if (document.getElementById('emptyLatestCard')) {
        renderEmptyLatestCard(true);
      }
    }

    function toggleLanguage() {
      state.lang = state.lang === 'id' ? 'en' : 'id';
      saveLanguageForAccount(accountKey, state.lang);
      applyLanguageUI();
    }

    function getMenuUrl(menuId) {
      const url = MENU_LINKS[menuId];
      return url && String(url).trim().length > 0 ? String(url).trim() : '#';
    }

    function navigateToMenu(menuId) {
      const url = getMenuUrl(menuId);
      if (url && url !== '#') {
        window.location.href = url;
      }
    }

    function applyLinksConfig() {
      const heroCta = document.getElementById('heroCtaLink');
      if (heroCta) heroCta.href = getMenuUrl('ojek');

      document.querySelectorAll('[data-menu-link]').forEach((el) => {
        const menuId = el.getAttribute('data-menu-link');
        if (menuId) el.setAttribute('href', getMenuUrl(menuId));
      });

      const topupEl = document.getElementById('topupLink');
      if (topupEl && WALLET_LINKS.topup) topupEl.href = WALLET_LINKS.topup;

      const withdrawEl = document.getElementById('withdrawLink');
      if (withdrawEl && WALLET_LINKS.withdraw) withdrawEl.href = WALLET_LINKS.withdraw;

      const balanceHistoryEl = document.getElementById('balanceHistoryLink');
      if (balanceHistoryEl && WALLET_LINKS.balanceHistory) balanceHistoryEl.href = WALLET_LINKS.balanceHistory;
    }

    function syncStickyHeroDarkState() {
      const hero = document.getElementById('heroBanner');
      if (!hero || state.activeTab !== 'home') {
        hero?.classList.remove('is-scrolled');
        return;
      }
      const scrollY = window.scrollY || window.pageYOffset || 0;
      hero.classList.toggle('is-scrolled', scrollY > 18);
    }

    function getServiceBadgeHTML(service) {
      return `
        <div class="service-circle-badge ${service.badgeClass}">
          <i class="fa-solid ${service.icon}"></i>
        </div>`;
    }

    function renderServiceGrid() {
      const grid = document.getElementById('serviceGrid');
      if (!grid) return;
      const serviceNames = t().services || {};

      grid.innerHTML = state.services.map((srv) => {
        const label = serviceNames[srv.id] || srv.id;
        return `
          <a href="${getMenuUrl(srv.id)}" class="service-tile">
            ${getServiceBadgeHTML(srv)}
            <span class="service-label">${label}</span>
          </a>
        `;
      }).join('');
    }

    /**
     * Card Kosong Produk Terdekat (Desain Horizontal Radar)
     */
    function renderEmptyNearbyCard(immediateMount = false) {
      const container = document.getElementById('nearbyProductsContainer');
      if (!container) return;
      const dict = t();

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
            <h4 class="empty-state-title">${dict.emptyNearbyTitle}</h4>
            <p class="empty-state-desc">${dict.emptyNearbyDesc}</p>
            <div class="empty-state-actions">
              <button id="refreshNearbyBtn" type="button" onclick="refreshNearbyProducts()" class="empty-refresh-btn">
                <i class="fa-solid fa-rotate-right"></i>
                <span>${dict.emptyNearbyBtn}</span>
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

    /**
     * Card Kosong Produk Terbaru (Ilustrasi Orang + Tas Belanja + Desain Modern)
     */
    function renderEmptyLatestCard(immediateMount = false) {
      const container = document.getElementById('latestProductsContainer');
      if (!container) return;
      const dict = t();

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
              <i class="fa-solid fa-bag-shopping"></i> ${dict.latestBadge}
            </span>
            <h4 class="empty-latest-title">${dict.emptyLatestTitle}</h4>
            <p class="empty-latest-desc">${dict.emptyLatestDesc}</p>
            <button id="refreshLatestBtn" type="button" onclick="refreshLatestProducts()" class="empty-latest-btn">
              <i class="fa-solid fa-rotate-right"></i>
              <span>${dict.emptyLatestBtn}</span>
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

      if (Array.isArray(NEARBY_PRODUCTS) && NEARBY_PRODUCTS.length > 0) {
        const cardsHtml = NEARBY_PRODUCTS.map((item, idx) => {
          const strikeHtml = item.strikePrice
            ? `<strike class="item-price-coret">${item.strikePrice}</strike>`
            : '';
          return `
            <div class="item-row" style="animation-delay: ${idx * 0.06}s;">
              <a href="${item.url || '#'}" class="item-link">
                <img src="${item.image}" alt="${pickLocalized(item.title)}" loading="lazy" class="item-image" />
                <div class="item-title">${pickLocalized(item.title)}</div>
                ${strikeHtml}
                <div class="item-price-format">${item.price}</div>
              </a>
            </div>
          `;
        }).join('');

        container.innerHTML = `<div class="item-head">${cardsHtml}</div>`;
        return;
      }

      const rawText = (container.textContent || '').trim();
      const hasInjectedProducts = container.querySelector('.item-row') !== null;
      if (hasInjectedProducts || (rawText.length > 0 && !rawText.includes('{produk_terdekat}'))) {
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

      if (refreshTimers.nearby) {
        clearTimeout(refreshTimers.nearby);
      }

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

      if (Array.isArray(LATEST_PRODUCTS) && LATEST_PRODUCTS.length > 0) {
        const cardsHtml = LATEST_PRODUCTS.map((item, idx) => {
          const strikeHtml = item.strikePrice
            ? `<strike class="item-price-coret">${item.strikePrice}</strike>`
            : '';
          return `
            <div class="item-row" style="animation-delay: ${idx * 0.06}s;">
              <a href="${item.url || '#'}" class="item-link">
                <img src="${item.image}" alt="${pickLocalized(item.title)}" loading="lazy" class="item-image" />
                <div class="item-title">${pickLocalized(item.title)}</div>
                ${strikeHtml}
                <div class="item-price-format">${item.price}</div>
              </a>
            </div>
          `;
        }).join('');

        container.innerHTML = `<div class="item-head">${cardsHtml}</div>`;
        return;
      }

      const rawText = (container.textContent || '').trim();
      const hasInjectedProducts = container.querySelector('.item-row') !== null;
      if (hasInjectedProducts || (rawText.length > 0 && !rawText.includes('{produk_baru}'))) {
        return;
      }

      renderEmptyLatestCard(immediateMount);
    }

    function refreshLatestProducts() {
      const btn = document.getElementById('refreshLatestBtn');
      if (btn) {
        btn.disabled = true;
        btn.classList.add('is-spinning');
      }

      if (refreshTimers.latest) {
        clearTimeout(refreshTimers.latest);
      }

      refreshTimers.latest = setTimeout(() => {
        renderLatestProducts(true);
        const nextBtn = document.getElementById('refreshLatestBtn');
        if (nextBtn) {
          nextBtn.disabled = false;
          nextBtn.classList.remove('is-spinning');
        }
      }, 420);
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

    function initWalletBalance() {
      const textEl = document.getElementById('walletBalanceText');
      if (textEl) {
        const currentText = (textEl.textContent || '').trim();
        if (currentText && currentText !== '{saldo}') {
          state.balanceRaw = currentText;
        }
      }
      renderWalletBalance();
    }

    function renderWalletBalance() {
      const textEl = document.getElementById('walletBalanceText');
      const eyeEl = document.getElementById('balanceEyeIcon');
      if (!textEl || !eyeEl) return;

      if (state.balanceHidden) {
        textEl.textContent = 'Rp ••••••';
        eyeEl.className = 'fa-regular fa-eye-slash';
      } else {
        textEl.textContent = formatSaldoDisplay(state.balanceRaw);
        eyeEl.className = 'fa-regular fa-eye';
      }
    }

    function toggleBalanceVisibility() {
      state.balanceHidden = !state.balanceHidden;
      renderWalletBalance();
    }

    function toggleSearchBox(forceState) {
      const nextOpen = typeof forceState === 'boolean' ? forceState : !state.searchOpen;
      state.searchOpen = nextOpen;
      const dict = t();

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
        btn.setAttribute('aria-label', nextOpen ? dict.searchAriaClose : dict.searchAriaOpen);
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
      const track = document.getElementById('promoBannerTrack');
      if (track) track.style.transform = `translateX(-${state.carouselIndex * 100}%)`;

      const dots = document.querySelectorAll('#promoCarouselDots .banner-dot');
      dots.forEach((dot, idx) => {
        dot.classList.toggle('is-active', idx === state.carouselIndex);
      });
    }

    function goToPromoSlide(index) {
      const total = state.carouselTotal;
      state.carouselIndex = ((index % total) + total) % total;
      updatePromoCarouselUI();
      restartCarouselAutoSlide();
    }

    function startCarouselAutoSlide() {
      stopCarouselAutoSlide();
      state.carouselTimer = setInterval(() => {
        state.carouselIndex = (state.carouselIndex + 1) % state.carouselTotal;
        updatePromoCarouselUI();
      }, 4200);
    }

    function stopCarouselAutoSlide() {
      if (state.carouselTimer) {
        clearInterval(state.carouselTimer);
        state.carouselTimer = null;
      }
    }

    function pauseCarouselAutoSlide() {
      stopCarouselAutoSlide();
    }

    function resumeCarouselAutoSlide() {
      startCarouselAutoSlide();
    }

    function restartCarouselAutoSlide() {
      startCarouselAutoSlide();
    }

    function handleCarouselTouchStart(e) {
      pauseCarouselAutoSlide();
      if (e.touches && e.touches.length > 0) {
        state.carouselTouchStartX = e.touches[0].clientX;
      }
    }

    function handleCarouselTouchEnd(e) {
      if (e.changedTouches && e.changedTouches.length > 0) {
        const deltaX = e.changedTouches[0].clientX - state.carouselTouchStartX;
        if (Math.abs(deltaX) > 40) {
          if (deltaX < 0) goToPromoSlide(state.carouselIndex + 1);
          else goToPromoSlide(state.carouselIndex - 1);
          return;
        }
      }
      resumeCarouselAutoSlide();
    }

    function renderImageSwiperSlides() {
      const track = document.getElementById('imageSwiperTrack');
      const dotsWrap = document.getElementById('imageSwiperDots');
      if (!track || !dotsWrap) return;

      state.imageSwiperTotal = IMAGE_SWIPER_SLIDES.length;

      track.innerHTML = IMAGE_SWIPER_SLIDES.map((slide) => {
        const targetUrl = slide.link || '#';
        const altText = pickLocalized(slide.alt);
        const badgeText = pickLocalized(slide.badgeText);
        const titleText = pickLocalized(slide.title);
        const subText = pickLocalized(slide.subtitle);
        const ctaText = pickLocalized(slide.ctaText);

        return `
          <div onclick="if ('${targetUrl}' !== '#') window.location.href='${targetUrl}';" role="button" tabindex="0"
            class="image-swiper-slide">
            <div class="image-swiper-media">
              <img
                src="${slide.image}"
                alt="${altText}"
                loading="lazy"
                class="image-swiper-img" />
            </div>
            <div class="image-swiper-body">
              <div class="image-swiper-text">
                <span class="image-swiper-tag">
                  <i class="fa-solid ${slide.badgeIcon}"></i> ${badgeText}
                </span>
                <h4 class="image-swiper-heading">${titleText}</h4>
                <p class="image-swiper-sub">${subText}</p>
              </div>
              <a href="${targetUrl}" onclick="event.stopPropagation();" class="image-swiper-cta">
                <span>${ctaText}</span>
                <i class="fa-solid ${slide.ctaIcon}"></i>
              </a>
            </div>
          </div>
        `;
      }).join('');

      dotsWrap.innerHTML = IMAGE_SWIPER_SLIDES.map((_, idx) => `
        <button type="button" data-swiper-slide="${idx}" onclick="goToImageSwiperSlide(${idx})"
          aria-label="${state.lang === 'en' ? 'Slide' : 'Gambar'} ${idx + 1}" class="swiper-dot-btn ${idx === state.imageSwiperIndex ? 'is-active' : ''}"></button>
      `).join('');
    }

    function updateImageSwiperUI() {
      const frame = document.getElementById('imageSwiperFrame');
      const track = document.getElementById('imageSwiperTrack');
      if (track && frame) {
        const slideWidth = frame.clientWidth;
        const offsetPx = state.imageSwiperIndex * (slideWidth + state.imageSwiperGapPx);
        track.style.transform = `translate3d(-${offsetPx}px, 0, 0)`;
      }

      const dots = document.querySelectorAll('#imageSwiperDots .swiper-dot-btn');
      dots.forEach((dot, idx) => {
        dot.classList.toggle('is-active', idx === state.imageSwiperIndex);
      });
    }

    function goToImageSwiperSlide(index) {
      const total = state.imageSwiperTotal;
      if (!total) return;
      state.imageSwiperIndex = ((index % total) + total) % total;
      updateImageSwiperUI();
      startImageSwiperAutoSlide();
    }

    function nextImageSwiperSlide() {
      goToImageSwiperSlide(state.imageSwiperIndex + 1);
    }

    function prevImageSwiperSlide() {
      goToImageSwiperSlide(state.imageSwiperIndex - 1);
    }

    function startImageSwiperAutoSlide() {
      stopImageSwiperAutoSlide();
      state.imageSwiperTimer = setInterval(() => {
        state.imageSwiperIndex = (state.imageSwiperIndex + 1) % state.imageSwiperTotal;
        updateImageSwiperUI();
      }, 4600);
    }

    function stopImageSwiperAutoSlide() {
      if (state.imageSwiperTimer) {
        clearInterval(state.imageSwiperTimer);
        state.imageSwiperTimer = null;
      }
    }

    function pauseImageSwiperAutoSlide() {
      stopImageSwiperAutoSlide();
    }

    function resumeImageSwiperAutoSlide() {
      startImageSwiperAutoSlide();
    }

    function handleImageSwiperTouchStart(e) {
      pauseImageSwiperAutoSlide();
      if (e.touches && e.touches.length > 0) {
        state.imageSwiperTouchStartX = e.touches[0].clientX;
      }
    }

    function handleImageSwiperTouchEnd(e) {
      if (e.changedTouches && e.changedTouches.length > 0) {
        const deltaX = e.changedTouches[0].clientX - state.imageSwiperTouchStartX;
        if (Math.abs(deltaX) > 38) {
          if (deltaX < 0) nextImageSwiperSlide();
          else prevImageSwiperSlide();
          return;
        }
      }
      resumeImageSwiperAutoSlide();
    }

    function switchTab(tabName) {
      state.activeTab = tabName;

      document.querySelectorAll('.tab-view').forEach((sec) => {
        sec.classList.toggle('hidden', sec.id !== `view-${tabName}`);
      });

      document.querySelectorAll('.nav-tab-btn[data-tab]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.tab === tabName);
      });

      window.scrollTo({ top: 0, behavior: 'smooth' });
      syncStickyHeroDarkState();
    }

    function openModal(title, bodyHtml) {
      const backdrop = document.getElementById('modalBackdrop');
      const sheet = document.getElementById('bottomSheet');
      const titleEl = document.getElementById('sheetTitle');
      const bodyEl = document.getElementById('sheetBody');
      if (!backdrop || !sheet || !titleEl || !bodyEl) return;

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
      setTimeout(() => {
        backdrop.classList.add('hidden');
      }, 320);
    }

    document.addEventListener('DOMContentLoaded', () => {
      applyLinksConfig();
      renderNearbyProducts(false);
      renderLatestProducts(false);
      initWalletBalance();
      applyLanguageUI();
      updatePromoCarouselUI();
      startCarouselAutoSlide();
      updateImageSwiperUI();
      startImageSwiperAutoSlide();
      syncStickyHeroDarkState();
      window.addEventListener('scroll', syncStickyHeroDarkState, { passive: true });
      window.addEventListener('resize', updateImageSwiperUI, { passive: true });
    });
