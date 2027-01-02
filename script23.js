function isStoreClosedFromSources(row, explicitClosed) {
  if (typeof explicitClosed === 'boolean') return explicitClosed;

  const attrs = [
    row?.dataset?.status,
    row?.dataset?.storeStatus,
    row?.getAttribute?.('data-status'),
    row?.getAttribute?.('data-store-status'),
    row?.getAttribute?.('data-buka'),
    row?.getAttribute?.('data-operasional')
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (/\b(tutup|closed|close|offline|nonaktif|luar operasional)\b/.test(attrs)) {
    return true;
  }
  if (/\b(buka|open|online|aktif)\b/.test(attrs)) {
    return false;
  }

  const rawText = ((row?.innerText || row?.textContent || '') + ' ' + (row?.className || '')).toLowerCase();
  return (
    rawText.includes('tutup') ||
    rawText.includes('closed') ||
    rawText.includes('close') ||
    rawText.includes('luar operasional') ||
    rawText.includes('status-tutup')
  );
}

function syncNearbyBadgeBoundary(row) {
  if (!row) return;
  const link = row.querySelector('a.item-nearby-link, a.item-link, a');
  const img = row.querySelector('img.item-nearby-image, img.item-image, img');
  const badge = link?.querySelector('.badge-status') || row.querySelector('.badge-status');
  if (!link || !img || !badge) return;

  if (badge.parentElement !== link) {
    link.appendChild(badge);
  }

  const applyPos = () => {
    const imgRect = img.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    if (imgRect.height > 0 && linkRect.height > 0) {
      const bottomOffset = Math.round(imgRect.bottom - linkRect.top);
      link.style.setProperty('--img-bottom', `${bottomOffset}px`);
    }
  };

  applyPos();
  if (!img.complete) {
    img.addEventListener('load', applyPos, { once: true });
  }
}

function applyNearbyClosedVisuals(row, isClosed) {
  row.classList.toggle('is-store-closed', isClosed);
  row.classList.toggle('is-store-open', !isClosed);
  row.dataset.storeStatus = isClosed ? 'closed' : 'open';

  const imgWrapper = row.querySelector('.item-nearby-img-wrapper');
  if (imgWrapper) {
    imgWrapper.classList.toggle('img-tutup-mode', isClosed);
    imgWrapper.querySelectorAll('.closed-badge-image').forEach((el) => el.remove());

    if (isClosed) {
      const floatingLabel = document.createElement('div');
      floatingLabel.className = 'closed-badge-image';
      floatingLabel.innerHTML = `<i class="fas fa-moon" aria-hidden="true"></i><span>Di Luar Operasional</span>`;
      imgWrapper.appendChild(floatingLabel);
    }
  }

  const badge = row.querySelector('.badge-status');
  if (badge) {
    badge.classList.toggle('status-tutup', isClosed);
    badge.classList.toggle('status-buka', !isClosed);
    badge.innerHTML = isClosed
      ? `<i class="fas fa-door-closed" aria-hidden="true"></i><span>Tutup</span>`
      : `<span class="status-dot-live" aria-hidden="true"></span><span>Buka</span>`;
  }

  syncNearbyBadgeBoundary(row);
}
