    function getMenuLinks() {
      return typeof MENU_LINKS !== 'undefined' && MENU_LINKS ? MENU_LINKS : DEFAULT_MENU_LINKS;
    }

    function getWalletLinks() {
      return typeof WALLET_LINKS !== 'undefined' && WALLET_LINKS ? WALLET_LINKS : DEFAULT_WALLET_LINKS;
    }

    function getSwiperSlides() {
      return Array.isArray(typeof IMAGE_SWIPER_SLIDES !== 'undefined' ? IMAGE_SWIPER_SLIDES : null) && IMAGE_SWIPER_SLIDES.length > 0
        ? IMAGE_SWIPER_SLIDES
        : DEFAULT_IMAGE_SWIPER_SLIDES;
    }

    function getNearbyProductsList() {
      return Array.isArray(typeof NEARBY_PRODUCTS !== 'undefined' ? NEARBY_PRODUCTS : null) ? NEARBY_PRODUCTS : [];
    }

    function getLatestProductsList() {
      return Array.isArray(typeof LATEST_PRODUCTS !== 'undefined' ? LATEST_PRODUCTS : null) ? LATEST_PRODUCTS : [];
    }

    const appRefreshTimers = typeof refreshTimers !== 'undefined' && refreshTimers
      ? refreshTimers
      : { nearby: null, latest: null };

    const appState = typeof state !== 'undefined' && state
      ? state
      : {
          activeTab: 'home',
          city: 'Banda Aceh',
          balance: 125000,
          balanceHidden: false,
          carouselIndex: 0,
          carouselTotal: 3,
          carouselTimer: null,
          carouselTouchStartX: 0,
          imageSwiperIndex: 0,
          imageSwiperTotal: DEFAULT_IMAGE_SWIPER_SLIDES.length,
          imageSwiperTimer: null,
          imageSwiperTouchStartX: 0,
          imageSwiperGapPx: 14,
          services: DEFAULT_SERVICES
        };

    if (!Array.isArray(appState.services) || appState.services.length === 0) {
      appState.services = DEFAULT_SERVICES;
    }

    function getMenuUrl(menuId) {
      const links = getMenuLinks();
      const url = links[menuId];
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

      const walletLinks = getWalletLinks();
      const topupEl = document.getElementById('topupLink');
      if (topupEl && walletLinks.topup) topupEl.href = walletLinks.topup;

      const withdrawEl = document.getElementById('withdrawLink');
      if (withdrawEl && walletLinks.withdraw) withdrawEl.href = walletLinks.withdraw;

      const balanceHistoryEl = document.getElementById('balanceHistoryLink');
      if (balanceHistoryEl && walletLinks.balanceHistory) balanceHistoryEl.href = walletLinks.balanceHistory;
    }

    function syncStickyHeroDarkState() {
      const hero = document.getElementById('heroBanner');
      if (!hero || appState.activeTab !== 'home') {
        hero?.classList.remove('is-scrolled');
        return;
      }
      const scrollY = window.scrollY || window.pageYOffset || 0;
      hero.classList.toggle('is-scrolled', scrollY > 18);
    }

    function formatRupiah(amount) {
      const absVal = Math.abs(Number(amount) || 0);
      return 'Rp ' + absVal.toLocaleString('id-ID');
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

      grid.innerHTML = appState.services.map((srv) => `
        <a href="${getMenuUrl(srv.id)}" class="service-tile">
          ${getServiceBadgeHTML(srv)}
          <span class="service-label">${srv.name}</span>
        </a>
      `).join('');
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

      const nearbyList = getNearbyProductsList();
      if (nearbyList.length > 0) {
        const cardsHtml = nearbyList.map((item, idx) => {
          const strikeHtml = item.strikePrice
            ? `<strike class="item-price-coret">${item.strikePrice}</strike>`
            : '';
          return `
            <div class="item-row" style="animation-delay: ${idx * 0.06}s;">
              <a href="${item.url || '#'}" class="item-link">
                <img src="${item.image}" alt="${item.title}" loading="lazy" class="item-image" />
                <div class="item-title">${item.title}</div>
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

      if (appRefreshTimers.nearby) {
        clearTimeout(appRefreshTimers.nearby);
      }

      appRefreshTimers.nearby = setTimeout(() => {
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

      const latestList = getLatestProductsList();
      if (latestList.length > 0) {
        const cardsHtml = latestList.map((item, idx) => {
          const strikeHtml = item.strikePrice
            ? `<strike class="item-price-coret">${item.strikePrice}</strike>`
            : '';
          return `
            <div class="item-row" style="animation-delay: ${idx * 0.06}s;">
              <a href="${item.url || '#'}" class="item-link">
                <img src="${item.image}" alt="${item.title}" loading="lazy" class="item-image" />
                <div class="item-title">${item.title}</div>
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

      if (appRefreshTimers.latest) {
        clearTimeout(appRefreshTimers.latest);
      }

      appRefreshTimers.latest = setTimeout(() => {
        renderLatestProducts(true);
        const nextBtn = document.getElementById('refreshLatestBtn');
        if (nextBtn) {
          nextBtn.disabled = false;
          nextBtn.classList.remove('is-spinning');
        }
      }, 420);
    }

    function renderWalletBalance() {
      const textEl = document.getElementById('walletBalanceText');
      const eyeEl = document.getElementById('balanceEyeIcon');
      if (!textEl || !eyeEl) return;

      if (appState.balanceHidden) {
        textEl.textContent = 'Rp ••••••';
        eyeEl.className = 'fa-regular fa-eye-slash';
      } else {
        textEl.textContent = formatRupiah(appState.balance);
        eyeEl.className = 'fa-regular fa-eye';
      }
    }

    function toggleBalanceVisibility() {
      appState.balanceHidden = !appState.balanceHidden;
      renderWalletBalance();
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
      if (track) track.style.transform = `translateX(-${appState.carouselIndex * 100}%)`;

      const dots = document.querySelectorAll('#promoCarouselDots .banner-dot');
      dots.forEach((dot, idx) => {
        dot.classList.toggle('is-active', idx === appState.carouselIndex);
      });
    }

    function goToPromoSlide(index) {
      const total = appState.carouselTotal || 3;
      appState.carouselIndex = ((index % total) + total) % total;
      updatePromoCarouselUI();
      restartCarouselAutoSlide();
    }

    function startCarouselAutoSlide() {
      stopCarouselAutoSlide();
      const total = appState.carouselTotal || 3;
      appState.carouselTimer = setInterval(() => {
        appState.carouselIndex = (appState.carouselIndex + 1) % total;
        updatePromoCarouselUI();
      }, 4200);
    }

    function stopCarouselAutoSlide() {
      if (appState.carouselTimer) {
        clearInterval(appState.carouselTimer);
        appState.carouselTimer = null;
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
        appState.carouselTouchStartX = e.touches[0].clientX;
      }
    }

    function handleCarouselTouchEnd(e) {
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
      const track = document.getElementById('imageSwiperTrack');
      const dotsWrap = document.getElementById('imageSwiperDots');
      if (!track || !dotsWrap) return;

      const slides = getSwiperSlides();
      appState.imageSwiperTotal = slides.length;

      track.innerHTML = slides.map((slide) => {
        const targetUrl = slide.link || '#';
        return `
          <div onclick="if ('${targetUrl}' !== '#') window.location.href='${targetUrl}';" role="button" tabindex="0"
            class="image-swiper-slide">
            <div class="image-swiper-media">
              <img
                src="${slide.image}"
                alt="${slide.alt}"
                loading="lazy"
                class="image-swiper-img" />
            </div>
            <div class="image-swiper-body">
              <div class="image-swiper-text">
                <span class="image-swiper-tag">
                  <i class="fa-solid ${slide.badgeIcon}"></i> ${slide.badgeText}
                </span>
                <h4 class="image-swiper-heading">${slide.title}</h4>
                <p class="image-swiper-sub">${slide.subtitle}</p>
              </div>
              <a href="${targetUrl}" onclick="event.stopPropagation();" class="image-swiper-cta">
                <span>${slide.ctaText}</span>
                <i class="fa-solid ${slide.ctaIcon}"></i>
              </a>
            </div>
          </div>
        `;
      }).join('');

      dotsWrap.innerHTML = slides.map((_, idx) => `
        <button type="button" data-swiper-slide="${idx}" onclick="goToImageSwiperSlide(${idx})"
          aria-label="Gambar ${idx + 1}" class="swiper-dot-btn ${idx === appState.imageSwiperIndex ? 'is-active' : ''}"></button>
      `).join('');
    }

    function updateImageSwiperUI() {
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
      const total = appState.imageSwiperTotal;
      if (!total) return;
      appState.imageSwiperIndex = ((index % total) + total) % total;
      updateImageSwiperUI();
      startImageSwiperAutoSlide();
    }

    function nextImageSwiperSlide() {
      goToImageSwiperSlide(appState.imageSwiperIndex + 1);
    }

    function prevImageSwiperSlide() {
      goToImageSwiperSlide(appState.imageSwiperIndex - 1);
    }

    function startImageSwiperAutoSlide() {
      stopImageSwiperAutoSlide();
      const total = appState.imageSwiperTotal;
      if (!total) return;
      appState.imageSwiperTimer = setInterval(() => {
        appState.imageSwiperIndex = (appState.imageSwiperIndex + 1) % total;
        updateImageSwiperUI();
      }, 4600);
    }

    function stopImageSwiperAutoSlide() {
      if (appState.imageSwiperTimer) {
        clearInterval(appState.imageSwiperTimer);
        appState.imageSwiperTimer = null;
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
        appState.imageSwiperTouchStartX = e.touches[0].clientX;
      }
    }

    function handleImageSwiperTouchEnd(e) {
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

    function switchTab(tabName) {
      appState.activeTab = tabName;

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

    function initAppLayout() {
      applyLinksConfig();
      renderServiceGrid();
      renderNearbyProducts(false);
      renderLatestProducts(false);
      renderWalletBalance();
      renderImageSwiperSlides();
      updatePromoCarouselUI();
      startCarouselAutoSlide();
      updateImageSwiperUI();
      startImageSwiperAutoSlide();
      syncStickyHeroDarkState();
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initAppLayout);
    } else {
      initAppLayout();
    }

    window.addEventListener('scroll', syncStickyHeroDarkState, { passive: true });
    window.addEventListener('resize', updateImageSwiperUI, { passive: true });
