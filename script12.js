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
      return `
        <div class="service-circle-badge ${service.badgeClass}">
          <i class="fa-solid ${service.icon}"></i>
        </div>`;
    }

    function renderServiceGrid() {
      const grid = document.getElementById('serviceGrid');
      if (!grid) return;

      grid.innerHTML = state.services.map((srv) => `
        <a href="${getMenuUrl(srv.id)}" class="service-tile">
          ${getServiceBadgeHTML(srv)}
          <span class="service-label">${srv.name}</span>
        </a>
      `).join('');
    }

    /**
     * Card Kosong Produk Terdekat (Desain Horizontal Radar)
     */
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

    /**
     * Card Kosong Produk Terbaru (Ilustrasi Orang + Tas Belanja + Desain Modern)
     */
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

    function hitungWaktuTempuh(distanceStr) {
      const km = parseFloat(String(distanceStr || '').replace(/[^\d.]/g, ''));
      if (isNaN(km)) return '15-25 min';
      const waktuMin = Math.round(km * 3) + 10;
      const waktuMax = Math.round(km * 4) + 15;
      return `${waktuMin}-${waktuMax} min`;
    }

   function susunUlangStrukturCard(card) {
  const linkElement =
    card.querySelector('.item-nearby-link') ||
    card.querySelector('.item-link') ||
    card.querySelector('a');
  
  if (!linkElement) return;
  
  if (!linkElement.classList.contains('item-nearby-link')) {
    linkElement.classList.add('item-nearby-link');
  }
  
  const existingBelow = linkElement.querySelector('.item-nearby-content-below');
  const existingImgWrapper = linkElement.querySelector('.item-nearby-img-wrapper');
  
  const titleEl =
    existingBelow?.querySelector('.item-nearby-title') ||
    card.querySelector('.item-nearby-title') ||
    card.querySelector('.item-title') ||
    card.querySelector('span');
  const distanceEl = card.querySelector('.item-nearby-distance');
  const imgElement =
    existingImgWrapper?.querySelector('.item-nearby-image') ||
    linkElement.querySelector('.item-nearby-image') ||
    linkElement.querySelector('.item-image') ||
    linkElement.querySelector('img');
  
  const titleText = titleEl ? titleEl.innerText.trim() : 'Toko Pilihan';
  
  const distanceTextRaw = distanceEl ? distanceEl.innerText.trim() : '0.0 km';
  const distanceTextClean = distanceTextRaw.replace(/[^\d., km]/gi, '').trim() || '0.0 km';
  
  // Cek status buka/tutup dari teks bawaan sebelum di-reset
  const rawCardText = (card.innerText || '').toLowerCase();
  const isTutup =
    rawCardText.includes('tutup') ||
    rawCardText.includes('closed') ||
    rawCardText.includes('di luar jam operasional') ||
    rawCardText.includes('di luar operasional');
  
  const waktuTempuhReal = hitungWaktuTempuh(distanceTextClean);
  
  // Hapus seluruh isi lama (termasuk teks dasar Buka/Tutup atau Di Luar Operasional dari Jagel)
  linkElement.innerHTML = '';
  
  const imgWrapper = document.createElement('div');
  imgWrapper.className = 'item-nearby-img-wrapper';
  
  if (imgElement) {
    imgElement.classList.add('item-nearby-image');
    imgWrapper.appendChild(imgElement);
  }
  
  if (isTutup) {
    imgWrapper.classList.add('img-tutup-mode');
    const floatingLabel = document.createElement('div');
    floatingLabel.className = 'closed-badge-image';
    floatingLabel.innerText = 'Di Luar Operasional';
    imgWrapper.appendChild(floatingLabel);
  }
  
  linkElement.appendChild(imgWrapper);
  
  const belowContent = document.createElement('div');
  belowContent.className = 'item-nearby-content-below';
  
  const titleDiv = document.createElement('div');
  titleDiv.className = 'item-nearby-title';
  titleDiv.innerText = titleText;
  belowContent.appendChild(titleDiv);
  
  const subtitleDiv = document.createElement('div');
  subtitleDiv.className = 'item-nearby-subtitle';
  subtitleDiv.innerText = 'Toko Sekitaran anda';
  belowContent.appendChild(subtitleDiv);
  
  const metaRow = document.createElement('div');
  metaRow.className = 'item-nearby-meta-row';
  
  const teksBukaTutup = isTutup ? 'Tutup' : 'Buka';
  const classBukaTutup = isTutup ? 'status-tutup' : 'status-buka';
  
  metaRow.innerHTML = `
      <span class="badge-status ${classBukaTutup}">${teksBukaTutup}</span>
      <div class="meta-item"><i class="fas fa-map-marker-alt"></i> ${distanceTextClean}</div>
      <div class="meta-item"><i class="far fa-clock"></i> ${waktuTempuhReal}</div>
    `;
  
  belowContent.appendChild(metaRow);
  linkElement.appendChild(belowContent);
}

    function renderNearbyProducts(immediateMount = false) {
      const container = document.getElementById('nearbyProductsContainer');
      if (!container) return;

      if (Array.isArray(NEARBY_PRODUCTS) && NEARBY_PRODUCTS.length > 0) {
        const cardsHtml = NEARBY_PRODUCTS.map((item, idx) => `
          <div class="item-nearby-row" style="animation-delay: ${idx * 0.06}s;">
            <a href="${item.url || '#'}" class="item-nearby-link">
              <img src="${item.image}" alt="${item.title}" loading="lazy" class="item-nearby-image" />
              <span class="item-nearby-title">${item.title}</span>
              <span class="item-nearby-distance">${item.distance || '0.0 km'}</span>
              ${item.isClosed ? '<span>Tutup</span>' : '<span>Buka</span>'}
            </a>
          </div>
        `).join('');

        container.innerHTML = `<div class="item-nearby-head">${cardsHtml}</div>`;
        container.querySelectorAll('.item-nearby-row').forEach(susunUlangStrukturCard);
        return;
      }

      const injectedRows = container.querySelectorAll('.item-nearby-row, .item-row');
      if (injectedRows.length > 0) {
        let scrollWrap = container.querySelector('.item-nearby-head, .item-head');
        if (!scrollWrap) {
          scrollWrap = document.createElement('div');
          scrollWrap.className = 'item-nearby-head';
          container.innerHTML = '';
          container.appendChild(scrollWrap);
          injectedRows.forEach((row) => scrollWrap.appendChild(row));
        }
        scrollWrap.querySelectorAll('.item-nearby-row, .item-row').forEach(susunUlangStrukturCard);
        return;
      }

      const rawText = (container.textContent || '').trim();
      const isUnreplacedPlaceholder =
        !rawText ||
        rawText === '{loakasi_Terdekat}' ||
        rawText === '{lokasi_terdekat}' ||
        rawText === '{produk_terdekat}';

      if (!isUnreplacedPlaceholder) {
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

      dotsWrap.innerHTML = IMAGE_SWIPER_SLIDES.map((_, idx) => `
        <button type="button" data-swiper-slide="${idx}" onclick="goToImageSwiperSlide(${idx})"
          aria-label="Gambar ${idx + 1}" class="swiper-dot-btn ${idx === state.imageSwiperIndex ? 'is-active' : ''}"></button>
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
      renderServiceGrid();
      renderNearbyProducts(false);
      renderLatestProducts(false);
      initWalletBalance();
      renderImageSwiperSlides();
      updatePromoCarouselUI();
      startCarouselAutoSlide();
      updateImageSwiperUI();
      startImageSwiperAutoSlide();
      syncStickyHeroDarkState();
      window.addEventListener('scroll', syncStickyHeroDarkState, { passive: true });
      window.addEventListener('resize', updateImageSwiperUI, { passive: true });
    });

 /* ---------------------------------------------------------
       5A. EMPTY STATE TOKO TERDEKAT ({lokasi_terdekat})
    ---------------------------------------------------------- */
    let isRenderingNearbyEmpty = false;

    function buildNearbyEmptyStateHtml() {
      return `
        <div class="nearby-empty-card" role="status">
          <div class="nearby-empty-icon">
            <i class="fa-solid fa-store-slash"></i>
          </div>
          <div class="nearby-empty-copy">
            <h4 class="nearby-empty-title">Belum Ada Produk Terdekat di Sini</h4>
            <p class="nearby-empty-desc">Saat ini belum ada toko mitra aktif di sekitar lokasimu. Coba cek kembali nanti.</p>
          </div>
        </div>
      `;
    }

    function hasRealNearbyStore(container) {
      if (!container) return false;
      if (container.querySelector('.nearby-empty-card')) return true;

      const storeCards = container.querySelectorAll('a, .product-card, .store-card, .merchant-card, .item-card, [data-product-id], [data-store-id]');
      if (storeCards.length > 0) return true;

      const text = (container.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
      if (!text) return false;
      if (text === '{lokasi_terdekat}') return false;
      if (text.includes('belum ada produk terdekat') || text.includes('tidak ada toko') || text.includes('kosong') || text.includes('null') || text.includes('undefined')) {
        return false;
      }
      return true;
    }

    function syncNearbyEmptyState() {
      const container = document.getElementById('nearbyProductsContainer');
      if (!container || isRenderingNearbyEmpty) return;

      if (hasRealNearbyStore(container)) {
        return;
      }

      isRenderingNearbyEmpty = true;
      container.innerHTML = buildNearbyEmptyStateHtml();
      requestAnimationFrame(() => {
        isRenderingNearbyEmpty = false;
      });
    }

    function initNearbyEmptyStateObserver() {
      syncNearbyEmptyState();
      const container = document.getElementById('nearbyProductsContainer');
      if (!container || typeof MutationObserver === 'undefined') return;

      const observer = new MutationObserver(() => {
        if (!isRenderingNearbyEmpty) {
          syncNearbyEmptyState();
        }
      });
      observer.observe(container, {
        childList: true,
        characterData: true,
        subtree: true
      });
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

      const observer = new MutationObserver(function () {
        requestAnimationFrame(syncWalletBalanceScaling);
      });
      observer.observe(balanceEl, {
        childList: true,
        characterData: true,
        subtree: true
      });
      window.addEventListener('resize', function () {
        requestAnimationFrame(syncWalletBalanceScaling);
      });
    }

    /* ---------------------------------------------------------
       5C. POIN REAL {poin}, LEVEL, KARCIS GAS & KARCIS HARIAN
    ---------------------------------------------------------- */
    let lastRenderedVoucherLevel = '';

    function parsePointsValue(rawText) {
      if (!rawText) return 0;
      const str = String(rawText).trim();
      if (!str || str.includes('{poin}')) return 0;
      const num = Number(str.replace(/[^\d.-]/g, ''));
      return Number.isFinite(num) ? Math.max(0, Math.floor(num)) : 0;
    }

    function resolveGasLevel(points) {
      if (points >= LEVEL_SETTINGS.Platinum.min) return LEVEL_SETTINGS.Platinum;
      if (points >= LEVEL_SETTINGS.Gold.min) return LEVEL_SETTINGS.Gold;
      if (points >= LEVEL_SETTINGS.Silver.min) return LEVEL_SETTINGS.Silver;
      return LEVEL_SETTINGS.Bronze;
    }

    function syncTicketNotchBackground() {
      const sheet = document.querySelector('.home-white-sheet');
      const bgColor = sheet ? (window.getComputedStyle(sheet).backgroundColor || '#ffffff') : '#ffffff';
      document.querySelectorAll('.ticket-level-card, .daily-ticket-card').forEach(el => {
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
      if (!GAS_WEB_APP_URL) {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        return d.toISOString();
      }
      try {
        const safeUserId = encodeURIComponent(userId || '{userid}');
        const safeLevel = encodeURIComponent(levelName);
        const res = await fetch(`${GAS_WEB_APP_URL}?userId=${safeUserId}&level=${safeLevel}`);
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

      const vConf = VOUCHER_CONFIG[levelKey] || VOUCHER_CONFIG.Bronze;
      if (forceRender || lastRenderedVoucherLevel !== levelKey || !container.innerHTML.trim()) {
        container.innerHTML = `
          <div class="ticket-level-card ${vConf.bgClass}">
            <div class="ticket-level-stub">
            <span class="ticket-stub-label">Diskon</span>
              <h4 class="ticket-stub-value">${vConf.discount}</h4>
              <span class="ticket-stub-tag" style="margin-top: 10px; text-align: center">Pakai Segera</span>
            </div>
            <div class="ticket-level-body">
              <div>
                <!-- Tanggal Expired & Kode Promo di atas Judul -->
                <div class="ticket-meta-top">
                  <span class="ticket-expiry-badge">
                    <span class="ticket-expiry-dot" aria-hidden="true"></span>
                    <span id="gasVoucherExpiryText">Memuat...</span>
                  </span>
                  <span class="ticket-code-pill" role="button" tabindex="0" onclick="copyVoucherCode('${vConf.code}', this)" title="Klik untuk salin kode">
                    <i class="fa-solid fa-barcode" aria-hidden="true"></i>
                    <span>${vConf.code}</span>
                  </span>
                </div>

                <h4 class="ticket-level-title">
                  <i class="fa-solid fa-ticket-simple" aria-hidden="true"></i>
                  <span>Voucher Level ${levelKey}</span>
                </h4>
                <p class="ticket-level-desc">${vConf.info}</p>
              </div>
              <div class="ticket-level-actions">
                <button type="button" class="ticket-btn-copy" onclick="copyVoucherCode('${vConf.code}', this)">
                  <i class="fa-regular fa-copy" aria-hidden="true"></i>
                  <span>Salin</span>
                </button>
                <a href="${vConf.actionLink}" class="ticket-btn-use">
                  <span>Gunakan</span>
                  <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </a>
              </div>
            </div>
          </div>
        `;
        lastRenderedVoucherLevel = levelKey;
        syncTicketNotchBackground();
      }

      const expiryRaw = await getGasVoucherExpiry(JAGEL_CONFIG.userId, levelKey);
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

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const activeVouchers = DAILY_VOUCHER_CONFIG.filter(v => {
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
        <div class="daily-ticket-card ${v.class}" style="--idx:${idx};">
          <div class="daily-ticket-top">
            <span class="daily-ticket-badge"><i class="fa-solid fa-bolt" aria-hidden="true"></i> ${v.usage}</span>
            <div class="daily-ticket-name">${v.name}</div>
            <div class="daily-ticket-disc">${v.disc}</div>
            <div class="daily-ticket-sub">Karcis Harian</div>
            <div class="daily-ticket-code"><i class="fa-solid fa-ticket" aria-hidden="true"></i><span>${v.code}</span></div>
          </div>
          <div class="daily-ticket-tear"></div>
          <div class="daily-ticket-bottom">
            <button type="button" class="daily-copy-btn" onclick="copyVoucherCode('${v.code}', this)">
              <i class="fa-regular fa-copy" aria-hidden="true"></i><span>SALIN KODE</span>
            </button>
            <div class="daily-ticket-expiry">s/d ${v.expiry}</div>
          </div>
        </div>
      `).join('');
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
      if (!JAGEL_CONFIG.syncApi) return;
      const uid = String(JAGEL_CONFIG.userId || '').trim();
      if (!uid || uid.includes('{userid}')) return;

      try {
        const res = await fetch(`https://api.jagel.id/v1/user?type=user_id&value=${encodeURIComponent(uid)}&apikey=${encodeURIComponent(JAGEL_CONFIG.apiKey)}`);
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
      observer.observe(pointsEl, {
        childList: true,
        characterData: true,
        subtree: true
      });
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

      const isUnverifiedWord = rawStatus.includes('belum') || rawStatus.includes('unverified') || rawStatus.includes('not ') || rawStatus === '0' || rawStatus === 'false' || rawStatus === '{verifikasi_email}' || rawStatus === '';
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
       7. FUNGSI BOTTOM SHEET POP-UP (CAR & DELIVERY)
    ---------------------------------------------------------- */
    function openBottomSheet(title, items) {
      const sheetTitle = document.getElementById('sheetTitle');
      const sheetBody = document.getElementById('sheetBody');
      const backdrop = document.getElementById('modalBackdrop');
      const sheet = document.getElementById('bottomSheet');

      if (!sheetTitle || !sheetBody || !backdrop || !sheet) return;

      sheetTitle.textContent = title;
      sheetBody.innerHTML = `
        <div class="option-card-list">
          ${items.map(item => `
            <a href="${item.link}" class="option-card" onclick="closeModal()">
              <div class="neon-icon-3d ${item.neonClass}">
                <i class="fa-solid ${item.icon}"></i>
              </div>
              <div class="option-card-info">
                <div class="option-card-title-row">
                  <h4 class="option-card-title">${item.title}</h4>
                  <span class="option-badge ${item.badgeClass || ''}">${item.badge}</span>
                </div>
                <p class="option-card-desc">${item.desc}</p>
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

    function closeModal() {
      const backdrop = document.getElementById('modalBackdrop');
      const sheet = document.getElementById('bottomSheet');
      if (!backdrop || !sheet) return;

      backdrop.classList.remove('is-open');
      sheet.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    function openCarPopup() {
      openBottomSheet('Pilih Layanan Car', CAR_OPTIONS);
    }

    function openDeliveryPopup() {
      openBottomSheet('Pilih Armada Delivery', DELIVERY_OPTIONS);
    }

    /* ---------------------------------------------------------
       8. RENDER MENU PROFIL (TAB AKUN)
    ---------------------------------------------------------- */
    function renderProfileMenu() {
      const container = document.getElementById('profileMenuList');
      if (!container) return;

      container.innerHTML = PROFILE_MENU_ITEMS.map(item => `
        <a href="${item.link}" class="profile-menu-card ${item.isLogout ? 'is-logout' : ''}">
          <div class="profile-menu-icon ${item.colorClass}">
            <i class="fa-solid ${item.icon}"></i>
          </div>
          <div class="profile-menu-text">
            <h4 class="profile-menu-title">${item.title}</h4>
            <p class="profile-menu-sub">${item.subtitle}</p>
          </div>
          <i class="fa-solid fa-chevron-right profile-menu-chevron"></i>
        </a>
      `).join('');
    }

    /* ---------------------------------------------------------
       9. OVERRIDE CLICK TOMBOL CAR & DELIVERY DI SERVICE GRID
    ---------------------------------------------------------- */
    function bindCustomServicePopups() {
      const serviceGrid = document.getElementById('serviceGrid');
      if (!serviceGrid) return;

      serviceGrid.addEventListener('click', function (e) {
        const targetLink = e.target.closest('a, button, [data-service-id]');
        if (!targetLink) return;

        const href = (targetLink.getAttribute('href') || '').trim();
        const dataId = (targetLink.getAttribute('data-service-id') || targetLink.getAttribute('data-id') || '').toLowerCase();
        const text = (targetLink.textContent || '').trim().toLowerCase();

        if (dataId === 'car' || href === MENU_LINKS.car || href === '#menu-car' || text === 'car') {
          e.preventDefault();
          e.stopPropagation();
          openCarPopup();
          return;
        }

        if (dataId === 'delivery' || href === MENU_LINKS.delivery || href === '#menu-delivery' || text === 'delivery') {
          e.preventDefault();
          e.stopPropagation();
          openDeliveryPopup();
        }
      }, true);
    }

    /* ---------------------------------------------------------
       10. NAVIGASI TAB (HOME / PROMO / AKUN) — ISOLASI SCROLL TOTAL
    ---------------------------------------------------------- */
    function switchTab(tabId) {
      state.activeTab = tabId;
      document.querySelectorAll('.tab-view').forEach(section => {
        section.classList.add('hidden');
      });

      const activeView = document.getElementById('view-' + tabId);
      if (activeView) {
        activeView.classList.remove('hidden');
      }

      document.querySelectorAll('.nav-tab-btn').forEach(btn => {
        const btnTab = btn.getAttribute('data-tab');
        if (btnTab === tabId) {
          btn.classList.add('is-active');
        } else if (btnTab) {
          btn.classList.remove('is-active');
        }
      });

      const scrollArea = document.getElementById('mainScrollArea');
      if (scrollArea) {
        scrollArea.scrollTop = 0;
        scrollArea.scrollTo({ top: 0, behavior: 'instant' });
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;

      if (tabId === 'home') {
        syncNearbyEmptyState();
      } else if (tabId === 'promo') {
        syncLoyaltyCards(undefined, true);
        renderDailyVouchers();
      } else if (tabId === 'akun') {
        initEmailVerificationCard();
      }
    }

    /* Inisialisasi saat halaman dimuat */
    document.addEventListener('DOMContentLoaded', function () {
      initNearbyEmptyStateObserver();
      initWalletBalanceObserver();
      initLoyaltyObserver();
      renderProfileMenu();
      initEmailVerificationCard();
      bindCustomServicePopups();
    });

function openAdminPopup() {
  openBottomSheet('Hubungi Admin', ADMIN_CONTACT_OPTIONS);
}

function renderProfileMenu() {
  const container = document.getElementById('profileMenuList');
  if (!container) return;
  
  const unreadCount = getUnreadMessageCount();
  
  container.innerHTML = PROFILE_MENU_ITEMS.map((item) => {
    const showBadge = item.isMessage && unreadCount > 0;
    const badgeHtml = showBadge ?
      `<span class="msg-badge-wrap" aria-label="${unreadCount} pesan belum dibaca"><span class="msg-radar-badge">${unreadCount > 99 ? '99+' : unreadCount}</span></span>` :
      '';
    
    const isAdmin = item.action === 'admin' || item.link === '#hubungiAdmin' || item.link === '#hubungi-admin';
    const attrs = isAdmin ?
      `href="#hubungiAdmin" data-action="admin" role="button"` :
      `href="${item.link}"`;
    
    const iconClass = item.icon.startsWith('fa-brands ') ? item.icon : `fa-solid ${item.icon}`;
    
    return `
      <a ${attrs} class="profile-menu-card ${item.isLogout ? 'is-logout' : ''} ${showBadge ? 'profile-menu-card--has-badge' : ''}">
        <div class="profile-menu-icon ${item.colorClass}">
          <i class="${iconClass}"></i>
        </div>
        <div class="profile-menu-text">
          <h4 class="profile-menu-title">${item.title}</h4>
          <p class="profile-menu-sub">${item.subtitle}</p>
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
   DETEKSI {lokasi_terdekat} DI WIDGET JAGEL.ID
---------------------------------------------------------- */
function hasRealNearbyStore(container) {
  if (!container) return false;
  if (container.querySelector('.empty-nearby-card, .nearby-empty-card')) return false;
  
  const storeNodes = container.querySelectorAll(
    '.item-nearby-row, .item-row, .product-card, .store-card, .merchant-card, .item-card, [data-product-id], [data-store-id]'
  );
  if (storeNodes.length > 0) return true;
  
  const rawText = (container.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
  if (!rawText) return false;
  
  const emptyMarkers = [
    '{lokasi_terdekat}',
    '{loakasi_terdekat}',
    '{produk_terdekat}',
    'belum ada produk terdekat',
    'tidak ada toko',
    'kosong',
    'null',
    'undefined'
  ];
  
  return !emptyMarkers.some((marker) => rawText.includes(marker));
}

function syncNearbyEmptyState() {
  const container = document.getElementById('nearbyProductsContainer');
  if (!container || isRenderingNearbyEmpty) return;
  
  if (hasRealNearbyStore(container)) {
    return;
  }
  
  isRenderingNearbyEmpty = true;
  renderEmptyNearbyCard(true);
  requestAnimationFrame(() => {
    isRenderingNearbyEmpty = false;
  });
}
   
