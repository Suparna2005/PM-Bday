import confetti from 'canvas-confetti';
import {
  getPhotos,
  isModifiedFromDefaults,
  removePhotoById,
  restoreDefaultPhotos,
  subscribePhotos
} from './photoStore.js';

export function init2027Experience({ openAddPhotoModal, notifyDeleted }) {
  const tabs = document.querySelectorAll('.tab-2027');
  const panels = {
    celebration: document.getElementById('y27-celebration'),
    letter: document.getElementById('y27-letter'),
    blessings: document.getElementById('y27-blessings'),
    lookbook: document.getElementById('y27-lookbook'),
    lanterns: document.getElementById('y27-lanterns')
  };

  let lanternController = null;

  function switchTab(tabName) {
    const target = panels[tabName] ? tabName : 'celebration';
    tabs.forEach((btn) => {
      const isMatch = btn.dataset.tab === target;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });

    Object.entries(panels).forEach(([key, panel]) => {
      if (!panel) return;
      panel.classList.toggle('active-panel', key === target);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (lanternController) {
      if (target === 'lanterns') {
        lanternController.start();
      } else {
        lanternController.stop();
      }
    }
  }

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll('.next-tab-trigger').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.nextTab));
  });

  // ---------- 01: Interactive Brass Candle Ritual ----------
  const igniteBtn = document.getElementById('ignite-candle-btn');
  const gotoLetterBtn = document.getElementById('goto-letter-btn');
  const archFrame = document.getElementById('candle-arch-frame');
  const candleStatus = document.getElementById('candle-status-text');
  let candleLit = false;

  if (igniteBtn) {
    igniteBtn.addEventListener('click', () => {
      if (!candleLit) {
        candleLit = true;
        archFrame?.classList.add('is-lit');
        if (candleStatus) {
          candleStatus.textContent = 'The 2027 candle is lit — may every wish unfold gracefully';
        }
        igniteBtn.innerHTML = '<span>Celebrate Again</span>';
        gotoLetterBtn?.classList.remove('hidden');
      }
      fireHeritageConfetti();
    });
  }

  if (gotoLetterBtn) {
    gotoLetterBtn.addEventListener('click', () => switchTab('letter'));
  }

  // ---------- 02: Burgundy Wax Seal Letter ----------
  const breakSealBtn = document.getElementById('break-seal-btn');
  const sealedCard = document.getElementById('letter-2027-sealed');
  const openedStationery = document.getElementById('letter-2027-opened');

  if (breakSealBtn) {
    breakSealBtn.addEventListener('click', () => {
      sealedCard?.classList.add('hidden');
      openedStationery?.classList.remove('hidden');
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.55 },
        colors: ['#681B22', '#C6A15B', '#B66C50', '#F7EBDD']
      });
    });
  }

  // ---------- 03: Six Blessings Flip Cards ----------
  const blessingCards = document.querySelectorAll('.blessing-card');
  const blessingsProgress = document.getElementById('blessings-progress');
  const revealedSet = new Set();

  function toggleBlessingCard(card, index) {
    const flipped = card.classList.toggle('is-flipped');
    card.setAttribute('aria-pressed', String(flipped));
    if (!revealedSet.has(index)) {
      revealedSet.add(index);
      if (blessingsProgress) {
        blessingsProgress.textContent = `${revealedSet.size} of ${blessingCards.length} blessings opened`;
      }
      if (revealedSet.size === blessingCards.length) {
        if (blessingsProgress) {
          blessingsProgress.textContent = 'All 6 blessings opened for 2027';
        }
        fireHeritageConfetti();
      }
    }
  }

  blessingCards.forEach((card, index) => {
    card.addEventListener('click', () => toggleBlessingCard(card, index));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleBlessingCard(card, index);
      }
    });
  });

  // ---------- 04: Vintage Lookbook Gallery & Lightbox ----------
  const lookbookGrid = document.getElementById('lookbook-grid');
  const lookbookKicker = document.getElementById('lookbook-count-kicker');
  const addPhotoBtn2027 = document.getElementById('add-photo-btn-2027');
  const restoreBtn2027 = document.getElementById('restore-photos-btn-2027');

  const lightbox = document.getElementById('lookbook-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxIndex = document.getElementById('lightbox-index');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  const lightboxDeleteBtn = document.getElementById('lightbox-delete');

  let currentLightboxIdx = 0;

  function renderLightbox(idx) {
    const list = getPhotos();
    if (list.length === 0) {
      closeLightbox();
      return;
    }
    currentLightboxIdx = ((idx % list.length) + list.length) % list.length;
    const item = list[currentLightboxIdx];
    const numLabel = String(currentLightboxIdx + 1).padStart(2, '0');
    const totalLabel = String(list.length).padStart(2, '0');
    if (lightboxImg) lightboxImg.src = item.src;
    if (lightboxIndex) lightboxIndex.textContent = `${numLabel} / ${totalLabel}`;
    if (lightboxCaption) lightboxCaption.textContent = item.caption || '';
  }

  function openLightbox(idx) {
    renderLightbox(idx);
    lightbox?.classList.remove('hidden');
  }

  function closeLightbox() {
    lightbox?.classList.add('hidden');
  }

  function handleDeletePhoto(id) {
    const removed = removePhotoById(id);
    if (removed && notifyDeleted) {
      notifyDeleted(removed.caption);
    }
  }

  function renderLookbook(photoList) {
    if (!lookbookGrid) return;
    const count = photoList.length;
    if (lookbookKicker) {
      lookbookKicker.innerHTML = `<span class="kicker-dot"></span> 04 — MEMORY LOOKBOOK · ${count} ${count === 1 ? 'FRAME' : 'FRAMES'}`;
    }
    if (restoreBtn2027) {
      restoreBtn2027.classList.toggle('hidden', !isModifiedFromDefaults());
    }

    lookbookGrid.innerHTML = '';

    if (count === 0) {
      const empty = document.createElement('div');
      empty.className = 'lookbook-empty';
      empty.innerHTML = `
        <p>No pictures in the album right now.</p>
        <div class="lookbook-actions">
          <button type="button" class="btn-gold-primary btn-sm" id="empty-add-btn">+ Add Photos</button>
          <button type="button" class="btn-gold-ghost btn-sm" id="empty-restore-btn">↺ Restore Defaults</button>
        </div>
      `;
      lookbookGrid.appendChild(empty);
      empty.querySelector('#empty-add-btn')?.addEventListener('click', openAddPhotoModal);
      empty.querySelector('#empty-restore-btn')?.addEventListener('click', restoreDefaultPhotos);
      return;
    }

    photoList.forEach((item, idx) => {
      const card = document.createElement('div');
      card.className = 'lookbook-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `View memory ${idx + 1}: ${item.caption}`);

      const numLabel = String(idx + 1).padStart(2, '0');

      const thumbWrap = document.createElement('div');
      thumbWrap.className = 'lookbook-thumb-wrap';

      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.caption || 'Memory portrait';
      img.loading = 'lazy';
      img.decoding = 'async';

      const idxBadge = document.createElement('span');
      idxBadge.className = 'lookbook-index';
      idxBadge.textContent = numLabel;

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'lookbook-delete-btn';
      delBtn.setAttribute('aria-label', 'Delete photo');
      delBtn.title = 'Remove photo';
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        handleDeletePhoto(item.id);
      });

      thumbWrap.append(img, idxBadge, delBtn);

      const capEl = document.createElement('p');
      capEl.className = 'lookbook-caption';
      capEl.textContent = item.caption || 'Cherished memory.';

      card.append(thumbWrap, capEl);
      card.addEventListener('click', () => openLightbox(idx));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(idx);
        }
      });

      lookbookGrid.appendChild(card);
    });

    if (lightbox && !lightbox.classList.contains('hidden')) {
      renderLightbox(currentLightboxIdx);
    }
  }

  subscribePhotos(renderLookbook);

  addPhotoBtn2027?.addEventListener('click', openAddPhotoModal);
  restoreBtn2027?.addEventListener('click', restoreDefaultPhotos);

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => renderLightbox(currentLightboxIdx - 1));
  lightboxNext?.addEventListener('click', () => renderLightbox(currentLightboxIdx + 1));
  lightboxDeleteBtn?.addEventListener('click', () => {
    const list = getPhotos();
    const current = list[currentLightboxIdx];
    if (current) handleDeletePhoto(current.id);
  });
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderLightbox(currentLightboxIdx - 1);
    if (e.key === 'ArrowRight') renderLightbox(currentLightboxIdx + 1);
  });

  // Mobile Touch Swipe Navigation in Lookbook Lightbox
  let touchStartX = 0;
  let touchStartY = 0;
  lightbox?.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );
  lightbox?.addEventListener(
    'touchend',
    (e) => {
      if (!lightbox || lightbox.classList.contains('hidden') || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) renderLightbox(currentLightboxIdx + 1);
        else renderLightbox(currentLightboxIdx - 1);
      }
    },
    { passive: true }
  );

  // ---------- 05: Calm Night Sky Wish Lanterns ----------
  lanternController = setupLanternSky();

  return {
    onEnter(initialTab = 'celebration') {
      switchTab(initialTab);
    },
    onLeave() {
      closeLightbox();
      lanternController?.stop();
    }
  };
}

function fireHeritageConfetti() {
  confetti({
    particleCount: 48,
    angle: 60,
    spread: 58,
    origin: { x: 0.1, y: 0.65 },
    colors: ['#681B22', '#C6A15B', '#B66C50', '#F7EBDD']
  });
  confetti({
    particleCount: 48,
    angle: 120,
    spread: 58,
    origin: { x: 0.9, y: 0.65 },
    colors: ['#681B22', '#C6A15B', '#B66C50', '#F7EBDD']
  });
}

function setupLanternSky() {
  const canvas = document.getElementById('lantern-canvas');
  const form = document.getElementById('lantern-form');
  const input = document.getElementById('lantern-wish-input');
  const presetBtns = document.querySelectorAll('.preset-chip');
  if (!canvas) return null;

  const ctx = canvas.getContext('2d');
  let rafId = null;
  let running = false;

  const stars = Array.from({ length: 85 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: Math.random() * 1.3 + 0.4,
    phase: Math.random() * Math.PI * 2
  }));

  const lanterns = [];

  function spawnLantern(label = '', startBottom = false) {
    const w = canvas.width || window.innerWidth;
    const h = canvas.height || window.innerHeight;
    lanterns.push({
      x: Math.random() * (w * 0.84) + w * 0.08,
      y: startBottom ? h + 40 : Math.random() * h,
      speed: Math.random() * 0.5 + 0.4,
      swayAmp: Math.random() * 0.35 + 0.18,
      swayPhase: Math.random() * Math.PI * 2,
      scale: Math.random() * 0.32 + 0.78,
      label
    });
  }

  for (let i = 0; i < 12; i++) {
    spawnLantern(i % 3 === 0 ? '2027' : '', false);
  }

  function resizeCanvas() {
    const parent = canvas.parentElement;
    if (!parent) return;
    canvas.width = parent.clientWidth;
    canvas.height = parent.clientHeight;
  }

  function drawFrame(time) {
    if (!running) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Calm warm twilight sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#180E10');
    sky.addColorStop(0.55, '#29171A');
    sky.addColorStop(1, '#38251D');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    stars.forEach((s) => {
      const alpha = 0.3 + 0.45 * Math.sin(time * 0.0018 + s.phase);
      ctx.fillStyle = `rgba(247, 235, 221, ${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    for (let i = lanterns.length - 1; i >= 0; i--) {
      const l = lanterns[i];
      l.y -= l.speed;
      l.swayPhase += 0.014;
      l.x += Math.sin(l.swayPhase) * l.swayAmp;

      const lw = 28 * l.scale;
      const lh = 38 * l.scale;

      const glow = ctx.createRadialGradient(l.x, l.y, 2, l.x, l.y, lw * 2.2);
      glow.addColorStop(0, 'rgba(230, 184, 106, 0.45)');
      glow.addColorStop(1, 'rgba(182, 108, 80, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(l.x, l.y, lw * 2.2, 0, Math.PI * 2);
      ctx.fill();

      const bodyGrad = ctx.createLinearGradient(l.x, l.y - lh / 2, l.x, l.y + lh / 2);
      bodyGrad.addColorStop(0, '#B66C50');
      bodyGrad.addColorStop(0.55, '#C6A15B');
      bodyGrad.addColorStop(1, '#F7EBDD');

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.roundRect(l.x - lw / 2, l.y - lh / 2, lw, lh, 7 * l.scale);
      ctx.fill();

      if (l.label) {
        ctx.font = '600 12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(247, 235, 221, 0.92)';
        ctx.fillText(l.label, l.x, l.y + lh / 2 + 16);
      }

      if (l.y < -80) {
        lanterns.splice(i, 1);
        spawnLantern('', true);
      }
    }

    rafId = requestAnimationFrame(drawFrame);
  }

  function launchUserWish(text) {
    const clean = text.trim();
    if (!clean) return;
    spawnLantern(clean, true);
    confetti({
      particleCount: 22,
      spread: 50,
      origin: { y: 0.72 },
      colors: ['#C6A15B', '#B66C50', '#F7EBDD']
    });
  }

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!input) return;
    launchUserWish(input.value || 'Happy 2027 Di');
    input.value = '';
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const wish = btn.dataset.wish || btn.textContent;
      launchUserWish(wish);
    });
  });

  window.addEventListener('resize', () => {
    if (running) resizeCanvas();
  });

  document.addEventListener('visibilitychange', () => {
    if (!running) return;
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !rafId) {
      rafId = requestAnimationFrame(drawFrame);
    }
  });

  return {
    start() {
      resizeCanvas();
      if (running) return;
      running = true;
      rafId = requestAnimationFrame(drawFrame);
    },
    stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    }
  };
}
