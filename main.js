import confetti from 'canvas-confetti';
import {
  addPhotoFiles,
  getLogoDisplayState,
  getPhotos,
  isModifiedFromDefaults,
  removeLogoPortrait,
  removePhotoById,
  restoreDefaultLogo,
  restoreDefaultPhotos,
  setLogoFromFile,
  setLogoFromGallery,
  subscribeLogo,
  subscribePhotos,
  undoLastDelete
} from './photoStore.js';
import { init2027Experience } from './wish2027.js';
import { initJournalGuide } from './journalGuide.js';

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---------- Handwritten Opening Animation ----------
  const openingVellum = document.getElementById('opening-vellum');
  const skipOpeningBtn = document.getElementById('skip-opening-btn');
  let openingDismissed = false;
  let openingTimer = null;

  function dismissOpening(instant = false) {
    if (!openingVellum || openingDismissed) return;
    openingDismissed = true;
    clearTimeout(openingTimer);
    if (instant) {
      openingVellum.classList.add('hidden');
      return;
    }
    openingVellum.classList.add('is-leaving');
    setTimeout(() => {
      openingVellum.classList.add('hidden');
    }, 850);
  }

  if (openingVellum) {
    if (prefersReducedMotion) {
      dismissOpening(true);
    } else {
      openingTimer = setTimeout(() => dismissOpening(false), 3200);
      skipOpeningBtn?.addEventListener('click', () => dismissOpening(false));
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !openingDismissed) dismissOpening(false);
      });
    }
  }

  // ---------- 3D Reversible PM Monogram ----------
  const pm3dBtn = document.getElementById('pm-3d-btn');
  pm3dBtn?.addEventListener('click', () => {
    pm3dBtn.classList.toggle('is-reversed');
  });

  // ---------- Logo Portrait Studio (Full Screen / Change / Upload / Remove) ----------
  const logoMedallionBtn = document.getElementById('logo-medallion-btn');
  const logoImg = document.getElementById('logo-portrait-img');
  const logoFallback = document.getElementById('logo-fallback-monogram');

  const logoModal = document.getElementById('logo-studio-modal');
  const closeLogoModalBtn = document.getElementById('close-logo-modal');
  const logoStudioStage = document.getElementById('logo-studio-stage');
  const logoStudioPreviewImg = document.getElementById('logo-studio-preview-img');
  const logoStudioEmpty = document.getElementById('logo-studio-empty');
  const logoFullscreenBtn = document.getElementById('logo-fullscreen-btn');
  const logoUploadInput = document.getElementById('logo-upload-input');
  const logoRemoveBtn = document.getElementById('logo-remove-btn');
  const logoRestoreBtn = document.getElementById('logo-restore-btn');
  const logoGalleryPicker = document.getElementById('logo-gallery-picker');

  function renderLogoState(state) {
    if (state.removed || !state.src) {
      logoImg?.classList.add('hidden');
      logoFallback?.classList.remove('hidden');
      logoStudioPreviewImg?.classList.add('hidden');
      logoStudioEmpty?.classList.remove('hidden');
      logoRemoveBtn?.classList.add('hidden');
      logoRestoreBtn?.classList.remove('hidden');
      if (logoFullscreenBtn) logoFullscreenBtn.disabled = true;
    } else {
      if (logoImg) {
        logoImg.src = state.src;
        logoImg.classList.remove('hidden');
      }
      logoFallback?.classList.add('hidden');
      if (logoStudioPreviewImg) {
        logoStudioPreviewImg.src = state.src;
        logoStudioPreviewImg.classList.remove('hidden');
      }
      logoStudioEmpty?.classList.add('hidden');
      logoRemoveBtn?.classList.remove('hidden');
      logoRestoreBtn?.classList.toggle('hidden', state.isDefault);
      if (logoFullscreenBtn) logoFullscreenBtn.disabled = false;
    }
    renderLogoGalleryPicker(getPhotos(), state.activeGalleryId);
  }

  function renderLogoGalleryPicker(photoList, activeId = getLogoDisplayState().activeGalleryId) {
    if (!logoGalleryPicker) return;
    logoGalleryPicker.innerHTML = '';
    photoList.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'logo-picker-thumb';
      if (item.id === activeId) btn.classList.add('is-active');
      btn.title = item.caption || 'Set as logo';
      const thumbImg = document.createElement('img');
      thumbImg.src = item.src;
      thumbImg.alt = item.caption || 'Portrait option';
      thumbImg.loading = 'lazy';
      thumbImg.decoding = 'async';
      btn.appendChild(thumbImg);
      btn.addEventListener('click', () => setLogoFromGallery(item.id));
      logoGalleryPicker.appendChild(btn);
    });
  }

  subscribeLogo(renderLogoState);
  subscribePhotos((list) => renderLogoGalleryPicker(list));

  function openLogoStudio() {
    logoModal?.classList.remove('hidden');
  }

  function closeLogoStudio() {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    logoStudioStage?.classList.remove('is-expanded-fullscreen');
    logoModal?.classList.add('hidden');
  }

  logoMedallionBtn?.addEventListener('click', openLogoStudio);
  closeLogoModalBtn?.addEventListener('click', closeLogoStudio);
  logoModal?.addEventListener('click', (e) => {
    if (e.target === logoModal) closeLogoStudio();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && logoModal && !logoModal.classList.contains('hidden')) {
      if (logoStudioStage?.classList.contains('is-expanded-fullscreen')) {
        logoStudioStage.classList.remove('is-expanded-fullscreen');
      } else {
        closeLogoStudio();
      }
    }
  });

  logoFullscreenBtn?.addEventListener('click', async () => {
    if (!logoStudioStage) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
      logoStudioStage.classList.remove('is-expanded-fullscreen');
      return;
    }
    if (logoStudioStage.requestFullscreen) {
      try {
        await logoStudioStage.requestFullscreen();
        return;
      } catch {
        // Fallback to CSS fullscreen overlay
      }
    }
    logoStudioStage.classList.toggle('is-expanded-fullscreen');
  });

  logoStudioStage?.addEventListener('click', (e) => {
    if (e.target === logoStudioStage && logoStudioStage.classList.contains('is-expanded-fullscreen')) {
      logoStudioStage.classList.remove('is-expanded-fullscreen');
    }
    if (e.target === logoStudioStage && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  });

  logoUploadInput?.addEventListener('change', async () => {
    const file = logoUploadInput.files?.[0];
    if (!file) return;
    try {
      await setLogoFromFile(file);
    } catch (err) {
      alert(err.message || 'Could not upload logo image.');
    } finally {
      logoUploadInput.value = '';
    }
  });

  logoRemoveBtn?.addEventListener('click', removeLogoPortrait);
  logoRestoreBtn?.addEventListener('click', restoreDefaultLogo);

  // ---------- Global Views & Navigation ----------
  const landingPage = document.getElementById('landing-page');
  const exp2026 = document.getElementById('experience-2026');
  const exp2027 = document.getElementById('experience-2027');
  const expNotes = document.getElementById('experience-notes');
  const ambientDustContainer = document.getElementById('ambient-dust');
  const cursorTrail = document.getElementById('cursor-trail');

  // ---------- Gentle Floating Petals Spawner (Performance Aware) ----------
  function createFloatingPetals() {
    if (!ambientDustContainer || prefersReducedMotion) return;
    const count = window.innerWidth <= 768 ? 8 : 14;
    for (let i = 0; i < count; i++) {
      const petal = document.createElement('div');
      petal.className = 'dust';
      const size = Math.random() * 5 + 4 + 'px';
      petal.style.width = size;
      petal.style.height = size;
      petal.style.left = Math.random() * 100 + 'vw';
      petal.style.top = Math.random() * 100 + 'vh';
      petal.style.animationDelay = Math.random() * 16 + 's';
      ambientDustContainer.appendChild(petal);
    }
  }
  createFloatingPetals();

  document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('is-anim-paused', document.hidden);
  });

  // ---------- Subtle Parallax & Ink Motes (Desktop Fine Pointer Only) ----------
  if (isFinePointer && !prefersReducedMotion) {
    let parallaxRaf = null;
    let pendingTiltX = 0;
    let pendingTiltY = 0;

    document.addEventListener(
      'mousemove',
      (e) => {
        const rawX = (window.innerWidth / 2 - e.clientX) / 45;
        const rawY = (window.innerHeight / 2 - e.clientY) / 45;
        pendingTiltX = Math.max(-10, Math.min(10, rawX));
        pendingTiltY = Math.max(-10, Math.min(10, rawY));

        if (!parallaxRaf) {
          parallaxRaf = requestAnimationFrame(() => {
            document.documentElement.style.setProperty('--tiltX', `${pendingTiltX}deg`);
            document.documentElement.style.setProperty('--tiltY', `${-pendingTiltY}deg`);
            parallaxRaf = null;
          });
        }

        if (Math.random() > 0.78 && cursorTrail) {
          const mote = document.createElement('div');
          mote.className = 'cursor-heart';
          mote.style.left = (e.clientX - 3) + 'px';
          mote.style.top = (e.clientY - 3) + 'px';
          cursorTrail.appendChild(mote);
          setTimeout(() => mote.remove(), 700);
        }
      },
      { passive: true }
    );
  }

  // ---------- Subtle Paper & Ink Scroll Reveals ----------
  const revealTargets = document.querySelectorAll(
    '.section-ornate-heading, .book-card, .timeline-node, .scrapbook-card, .about-vellum-card, .notes-quote-banner, .tribute-vellum-card, .pinned-note-card'
  );
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealTargets.forEach((el) => {
      el.classList.add('reveal-on-scroll');
      revealObs.observe(el);
    });
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  // ---------- Redesigned Vintage Vinyl Audio Controller ----------
  const bgMusic = document.getElementById('bg-music');
  const musicBtns = [
    document.getElementById('landing-music-btn'),
    document.getElementById('music-btn-2026'),
    document.getElementById('music-btn-2027'),
    document.getElementById('music-btn-notes')
  ].filter(Boolean);

  const vinylDock = document.getElementById('vinyl-audio-dock');
  const vinylDockToggle = document.getElementById('vinyl-dock-toggle');
  const vinylStatusText = document.getElementById('vinyl-status-text');
  const vinylProgressFill = document.getElementById('vinyl-progress-fill');
  const vinylMuteBtn = document.getElementById('vinyl-mute-btn');
  const vinylDockCollapse = document.getElementById('vinyl-dock-collapse');

  function syncMusicButtons() {
    const isPlaying = Boolean(bgMusic && !bgMusic.paused);
    const isMuted = Boolean(bgMusic && bgMusic.muted);

    musicBtns.forEach((btn) => {
      btn.classList.toggle('is-playing', isPlaying);
      btn.setAttribute('aria-pressed', String(isPlaying));
      const label = btn.querySelector('.music-label');
      if (label) {
        label.textContent = isPlaying ? 'Playing' : 'Gilehriyaan';
      }
    });

    if (vinylDock) {
      vinylDock.classList.toggle('is-playing', isPlaying);
    }
    if (vinylDockToggle) {
      vinylDockToggle.setAttribute('aria-pressed', String(isPlaying));
      const glyph = vinylDockToggle.querySelector('.vinyl-play-glyph');
      if (glyph) glyph.textContent = isPlaying ? '❚❚' : '▶';
    }
    if (vinylStatusText) {
      if (isMuted) vinylStatusText.textContent = 'Muted';
      else vinylStatusText.textContent = isPlaying ? 'Playing' : 'Paused';
    }
    if (vinylMuteBtn) {
      vinylMuteBtn.classList.toggle('is-muted', isMuted);
      vinylMuteBtn.setAttribute('aria-pressed', String(isMuted));
    }
  }

  function startMusicAt(seconds = 16) {
    if (!bgMusic) return;
    bgMusic.volume = 0.6;
    if (bgMusic.paused) {
      if (bgMusic.currentTime < 1) {
        bgMusic.currentTime = seconds;
      }
      bgMusic.play().then(() => {
        vinylDock?.classList.remove('is-collapsed');
        vinylDockCollapse?.setAttribute('aria-expanded', 'true');
        syncMusicButtons();
      }).catch((e) => console.log('Audio error:', e));
    }
  }

  function toggleMusic() {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      startMusicAt(16);
    } else {
      bgMusic.pause();
      syncMusicButtons();
    }
  }

  musicBtns.forEach((btn) => btn.addEventListener('click', toggleMusic));
  vinylDockToggle?.addEventListener('click', toggleMusic);
  vinylMuteBtn?.addEventListener('click', () => {
    if (!bgMusic) return;
    bgMusic.muted = !bgMusic.muted;
    syncMusicButtons();
  });
  vinylDockCollapse?.addEventListener('click', () => {
    if (!vinylDock) return;
    const collapsed = vinylDock.classList.toggle('is-collapsed');
    vinylDockCollapse.setAttribute('aria-expanded', String(!collapsed));
  });

  bgMusic?.addEventListener('play', syncMusicButtons);
  bgMusic?.addEventListener('pause', syncMusicButtons);
  bgMusic?.addEventListener('timeupdate', () => {
    if (!bgMusic || !bgMusic.duration || !vinylProgressFill) return;
    const pct = Math.min(100, Math.max(0, (bgMusic.currentTime / bgMusic.duration) * 100));
    vinylProgressFill.style.width = `${pct.toFixed(1)}%`;
  });
  syncMusicButtons();

  // ---------- Shared Undo Toast & Add Photo Modal ----------
  const toastEl = document.getElementById('gallery-toast');
  const toastText = document.getElementById('gallery-toast-text');
  const toastUndoBtn = document.getElementById('gallery-toast-undo');
  let toastTimeout = null;

  function notifyDeleted(caption = '') {
    if (!toastEl || !toastText) return;
    const shortCap = caption ? `"${caption.slice(0, 26)}" removed` : 'Photo removed';
    toastText.textContent = shortCap;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.classList.add('hidden');
    }, 5500);
  }

  toastUndoBtn?.addEventListener('click', () => {
    undoLastDelete();
    toastEl?.classList.add('hidden');
    clearTimeout(toastTimeout);
  });

  const addPhotoModal = document.getElementById('add-photo-modal');
  const addPhotoForm = document.getElementById('add-photo-form');
  const fileInput = document.getElementById('photo-file-input');
  const previewStrip = document.getElementById('photo-preview-strip');
  const selectedFilesInfo = document.getElementById('selected-files-info');
  const captionInput = document.getElementById('photo-caption-input');
  const savePhotoBtn = document.getElementById('save-photo-btn');
  const closeModalBtn = document.getElementById('close-photo-modal');
  const cancelModalBtn = document.getElementById('cancel-photo-modal');

  let pendingFiles = [];

  function resetPhotoModal() {
    pendingFiles = [];
    if (fileInput) fileInput.value = '';
    if (captionInput) captionInput.value = '';
    if (previewStrip) {
      previewStrip.innerHTML = '';
      previewStrip.classList.add('hidden');
    }
    if (selectedFilesInfo) {
      selectedFilesInfo.textContent = 'JPG, PNG, WEBP supported · saved permanently';
    }
    if (savePhotoBtn) {
      savePhotoBtn.disabled = true;
      savePhotoBtn.textContent = 'Save to Album';
    }
  }

  function openAddPhotoModal() {
    resetPhotoModal();
    addPhotoModal?.classList.remove('hidden');
  }

  function closeAddPhotoModal() {
    addPhotoModal?.classList.add('hidden');
    resetPhotoModal();
  }

  fileInput?.addEventListener('change', () => {
    const files = Array.from(fileInput.files || []).filter((f) => f.type.startsWith('image/'));
    pendingFiles = files;

    if (!previewStrip || !selectedFilesInfo || !savePhotoBtn) return;
    previewStrip.innerHTML = '';

    if (files.length === 0) {
      previewStrip.classList.add('hidden');
      selectedFilesInfo.textContent = 'JPG, PNG, WEBP supported · saved permanently';
      savePhotoBtn.disabled = true;
      return;
    }

    selectedFilesInfo.textContent = `${files.length} ${files.length === 1 ? 'photo' : 'photos'} selected`;
    previewStrip.classList.remove('hidden');
    savePhotoBtn.disabled = false;

    files.slice(0, 6).forEach((file) => {
      const thumb = document.createElement('img');
      thumb.className = 'preview-thumb';
      thumb.alt = file.name;
      const url = URL.createObjectURL(file);
      thumb.src = url;
      thumb.onload = () => URL.revokeObjectURL(url);
      previewStrip.appendChild(thumb);
    });
  });

  addPhotoForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (pendingFiles.length === 0 || !savePhotoBtn) return;
    savePhotoBtn.disabled = true;
    savePhotoBtn.textContent = 'Saving...';
    try {
      await addPhotoFiles(pendingFiles, captionInput?.value || '');
      closeAddPhotoModal();
    } catch (err) {
      alert(err.message || 'Could not save photo.');
      savePhotoBtn.disabled = false;
      savePhotoBtn.textContent = 'Save to Album';
    }
  });

  closeModalBtn?.addEventListener('click', closeAddPhotoModal);
  cancelModalBtn?.addEventListener('click', closeAddPhotoModal);
  addPhotoModal?.addEventListener('click', (e) => {
    if (e.target === addPhotoModal) closeAddPhotoModal();
  });

  // ---------- Initialize 2027 Experience ----------
  const api2027 = init2027Experience({ openAddPhotoModal, notifyDeleted });

  // ---------- 2026 Vintage Memory Book State & Timers ----------
  const mainText = document.getElementById('main-text');
  const actionBtn = document.getElementById('action-btn');
  const dots = document.getElementById('dots');
  const mainBg = document.getElementById('main-bg');
  const curtainsContainer = document.getElementById('curtains');
  const glassModal = document.getElementById('glass-modal');
  const bgTextLayer = document.getElementById('bg-text-layer');
  const letterLayer = document.getElementById('letter-layer');
  const galleryLayer = document.getElementById('gallery-layer');
  const polaroidGrid = document.getElementById('polaroid-grid');
  const addPhotoBtn2026 = document.getElementById('add-photo-btn-2026');
  const restoreBtn2026 = document.getElementById('restore-photos-btn-2026');
  const memoriesBtn = document.getElementById('memories-btn');
  const memoriesContainer = document.getElementById('memories-btn-container');
  const balloonsContainer = document.getElementById('balloons-container');
  const poetryContainer = document.getElementById('poetry-text-container');
  const finalBtn = document.getElementById('final-btn');
  const finalLayer = document.getElementById('final-layer');
  const finalUniverse = document.getElementById('final-universe');
  const finalTitle = document.getElementById('final-title');
  const finalSignature = document.getElementById('final-signature');
  const finalBg = document.getElementById('final-bg');

  let timeouts2026 = [];
  let intervals2026 = [];
  let currentStep = 0;
  let currentPhotoIndex = 0;
  let is2026Active = false;

  function render2026Polaroids(photoList) {
    if (!polaroidGrid) return;
    if (restoreBtn2026) {
      restoreBtn2026.classList.toggle('hidden', !isModifiedFromDefaults());
    }

    const alreadyVisible = !galleryLayer.classList.contains('hidden');
    polaroidGrid.innerHTML = '';

    photoList.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'polaroid-item';
      if (alreadyVisible) {
        const angle = Math.floor(Math.random() * 24) - 12;
        card.style.transform = `translateY(0) rotate(${angle}deg)`;
        card.classList.add('scattered');
      }

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'polaroid-delete-btn';
      delBtn.title = 'Remove photo';
      delBtn.setAttribute('aria-label', 'Remove photo');
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const removed = removePhotoById(item.id);
        if (removed) notifyDeleted(removed.caption);
      });

      const pic = document.createElement('img');
      pic.className = 'pic';
      pic.src = item.src;
      pic.alt = item.caption || 'Cherished memory';
      pic.loading = 'lazy';
      pic.decoding = 'async';

      const caption = document.createElement('div');
      caption.className = 'polaroid-caption';
      caption.textContent = item.caption || 'Cherished memory.';

      card.append(delBtn, pic, caption);
      polaroidGrid.appendChild(card);
    });
  }

  subscribePhotos(render2026Polaroids);
  addPhotoBtn2026?.addEventListener('click', openAddPhotoModal);
  restoreBtn2026?.addEventListener('click', restoreDefaultPhotos);

  function add2026Timeout(fn, delay) {
    const id = setTimeout(() => {
      if (is2026Active) fn();
    }, delay);
    timeouts2026.push(id);
    return id;
  }

  function add2026Interval(fn, delay) {
    const id = setInterval(() => {
      if (is2026Active) fn();
    }, delay);
    intervals2026.push(id);
    return id;
  }

  function clear2026Timers() {
    timeouts2026.forEach((id) => clearTimeout(id));
    intervals2026.forEach((id) => clearInterval(id));
    timeouts2026 = [];
    intervals2026 = [];
  }

  const poetryLines = [
    "'You are teacher eyes shed tears for,",
    "whose moments live forever in the heart,",
    "And who stays close, even when miles pull us apart'"
  ];

  function typeWriter() {
    poetryContainer.innerHTML = '';
    let lineIndex = 0;
    let charIndex = 0;
    let currentLineEl = document.createElement('div');
    poetryContainer.appendChild(currentLineEl);

    function typeChar() {
      if (!is2026Active) return;
      if (lineIndex < poetryLines.length) {
        if (charIndex < poetryLines[lineIndex].length) {
          currentLineEl.innerHTML += poetryLines[lineIndex].charAt(charIndex);
          charIndex++;
          add2026Timeout(typeChar, 40);
        } else {
          lineIndex++;
          charIndex = 0;
          if (lineIndex < poetryLines.length) {
            currentLineEl = document.createElement('div');
            poetryContainer.appendChild(currentLineEl);
            add2026Timeout(typeChar, 300);
          } else {
            add2026Timeout(() => {
              memoriesBtn.classList.remove('hidden');
              memoriesContainer.classList.remove('fade-out');
              memoriesContainer.classList.add('fade-in');
            }, 500);
          }
        }
      }
    }
    typeChar();
  }

  function fireConfettiAndBalloons() {
    const duration = 3000;
    const end = Date.now() + duration;

    (function frame() {
      if (!is2026Active) return;
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#ff0000', '#ffffff', '#800000']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#ff0000', '#ffffff', '#800000']
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();

    balloonsContainer.classList.remove('hidden');
    balloonsContainer.innerHTML = '';
    const colors = ['#ff0000', '#330000', '#ffffff', '#800000'];

    for (let i = 0; i < 15; i++) {
      const balloon = document.createElement('div');
      balloon.className = 'balloon';
      balloon.style.left = Math.floor(Math.random() * 100) + 'vw';
      balloon.style.animationDuration = Math.random() * 3 + 4 + 's';
      balloon.style.animationDelay = Math.random() * 2 + 's';
      const bgCol = colors[Math.floor(Math.random() * colors.length)];
      balloon.style.backgroundColor = bgCol;
      balloon.style.setProperty('--balloon-col', bgCol);
      balloonsContainer.appendChild(balloon);
    }
  }

  const scenes = [
    {
      text: "It's Your Special Day",
      btnState: "Next",
      showDots: true,
      action: () => {}
    },
    {
      text: "Have a look at madam ji 😊",
      btnState: "Next"
    },
    {
      text: "Ready for your surprise..?",
      btnState: "Next"
    },
    {
      text: "The stage is ready",
      btnState: "Turn on lights",
      action: () => {
        mainBg.classList.remove('dark-mode');
        mainBg.classList.add('lit-mode');
        mainText.classList.add('lit-text');
      }
    },
    {
      text: "Music makes it better",
      btnState: "Play music",
      action: () => {
        startMusicAt(16);
      }
    },
    {
      text: "Let the colors fly",
      btnState: "Celebrate",
      action: () => {
        fireConfettiAndBalloons();
      }
    },
    {
      text: "Almost here...",
      btnState: "Show the message",
      action: () => {
        curtainsContainer.classList.remove('hidden');
      }
    },
    {
      text: "",
      btnState: null,
      action: () => {
        glassModal.classList.add('fade-out');
        bgTextLayer.classList.add('fade-out');
        ambientDustContainer.style.opacity = '0';

        add2026Timeout(() => {
          glassModal.classList.add('hidden');
          letterLayer.classList.remove('hidden');
          add2026Timeout(() => {
            curtainsContainer.classList.add('curtain-open');
            add2026Timeout(typeWriter, 1200);
          }, 100);
        }, 500);
      }
    }
  ];

  function reset2026Experience() {
    clear2026Timers();
    currentStep = 0;
    currentPhotoIndex = 0;

    ambientDustContainer.style.opacity = '1';
    mainBg.classList.add('dark-mode');
    mainBg.classList.remove('lit-mode');

    bgTextLayer.classList.remove('dimmed', 'fade-out');
    glassModal.classList.remove('hidden', 'appear', 'fade-out');

    mainText.innerText = 'Happy Birthday di';
    mainText.style.opacity = 1;
    mainText.classList.remove('lit-text');

    actionBtn.classList.add('hidden');
    actionBtn.style.opacity = 1;
    dots.classList.add('hidden');
    dots.style.opacity = 1;

    curtainsContainer.classList.add('hidden');
    curtainsContainer.classList.remove('curtain-open');
    curtainsContainer.style.zIndex = '50';

    balloonsContainer.classList.add('hidden');
    balloonsContainer.innerHTML = '';

    letterLayer.classList.add('hidden');
    letterLayer.classList.remove('fade-out');
    poetryContainer.innerHTML = '';
    memoriesBtn.classList.add('hidden');
    memoriesContainer.classList.add('fade-out');
    memoriesContainer.classList.remove('fade-in');

    galleryLayer.classList.add('hidden');
    document.querySelectorAll('.polaroid-item').forEach((item) => {
      item.classList.remove('scattered');
      item.style.transform = '';
    });

    finalLayer.classList.add('hidden');
    const livePhotos = getPhotos();
    if (finalBg && livePhotos.length > 0) {
      finalBg.style.backgroundImage = `url('${livePhotos[livePhotos.length - 1].src}')`;
    }
    [finalUniverse, finalTitle, finalSignature].forEach((el) => {
      if (el) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
      }
    });
  }

  function start2026Intro() {
    reset2026Experience();
    is2026Active = true;

    add2026Timeout(() => {
      bgTextLayer.classList.add('dimmed');
      glassModal.classList.add('appear');
      mainText.innerText = scenes[currentStep].text;
      actionBtn.innerText = scenes[currentStep].btnState;
      actionBtn.classList.remove('hidden');
      dots.classList.remove('hidden');
    }, 1600);
  }

  actionBtn.addEventListener('click', () => {
    if (!is2026Active) return;
    if (scenes[currentStep].action) scenes[currentStep].action();
    currentStep++;

    if (currentStep < scenes.length) {
      const nextScene = scenes[currentStep];
      mainText.style.opacity = 0;
      actionBtn.style.opacity = 0;
      if (!nextScene.showDots) dots.style.opacity = 0;

      add2026Timeout(() => {
        mainText.innerText = nextScene.text;

        if (nextScene.btnState !== null) {
          actionBtn.innerText = nextScene.btnState;
          actionBtn.style.opacity = 1;
        } else {
          actionBtn.classList.add('hidden');
        }

        if (nextScene.showDots) dots.style.opacity = 1;
        else dots.classList.add('hidden');

        mainText.style.opacity = 1;
        if (nextScene.btnState === null && nextScene.action) nextScene.action();
      }, 400);
    }
  });

  memoriesBtn.addEventListener('click', () => {
    letterLayer.classList.add('fade-out');
    curtainsContainer.classList.add('hidden');
    add2026Timeout(() => {
      letterLayer.classList.add('hidden');
      mainBg.classList.remove('lit-mode');
      galleryLayer.classList.remove('hidden');

      const polaroids = document.querySelectorAll('.polaroid-item');
      polaroids.forEach((item, index) => {
        add2026Timeout(() => {
          const angle = Math.floor(Math.random() * 30) - 15;
          item.style.transform = `translateY(0) rotate(${angle}deg)`;
          item.classList.add('scattered');
        }, index * 180);
      });
    }, 500);
  });

  function changeBackground() {
    const livePhotos = getPhotos();
    if (finalBg && livePhotos.length > 0) {
      currentPhotoIndex = (currentPhotoIndex + 1) % livePhotos.length;
      finalBg.style.backgroundImage = `url('${livePhotos[currentPhotoIndex].src}')`;
    }
  }

  if (finalBtn) {
    finalBtn.addEventListener('click', () => {
      curtainsContainer.style.zIndex = '150';
      curtainsContainer.classList.remove('hidden');

      add2026Timeout(() => {
        curtainsContainer.classList.remove('curtain-open');
      }, 50);

      add2026Timeout(() => {
        galleryLayer.classList.add('hidden');
        finalLayer.classList.remove('hidden');
        add2026Interval(changeBackground, 3000);
        curtainsContainer.classList.add('curtain-open');

        add2026Timeout(() => {
          [finalUniverse, finalTitle, finalSignature].forEach((el) => {
            if (el) {
              el.style.opacity = '1';
              el.style.transform = 'translateY(0)';
            }
          });
        }, 1500);
      }, 2050);
    });
  }

  // ---------- View Routing: Landing <-> 2026 <-> 2027 <-> Heartfelt Notes ----------
  function showLanding(scrollTargetId = null) {
    is2026Active = false;
    clear2026Timers();
    api2027.onLeave();

    exp2026.classList.add('hidden');
    exp2027.classList.add('hidden');
    expNotes.classList.add('hidden');
    landingPage.classList.remove('hidden');
    ambientDustContainer.style.opacity = '1';
    document.body.className = 'landing-active';

    if (scrollTargetId) {
      const targetEl = document.getElementById(scrollTargetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function openYear2026() {
    api2027.onLeave();
    landingPage.classList.add('hidden');
    exp2027.classList.add('hidden');
    expNotes.classList.add('hidden');
    exp2026.classList.remove('hidden');
    document.body.className = 'mode-2026';
    start2026Intro();
  }

  function openYear2027(initialTab = 'celebration') {
    is2026Active = false;
    clear2026Timers();
    landingPage.classList.add('hidden');
    exp2026.classList.add('hidden');
    expNotes.classList.add('hidden');
    exp2027.classList.remove('hidden');
    ambientDustContainer.style.opacity = '0.65';
    document.body.className = 'mode-2027';
    api2027.onEnter(initialTab);
  }

  function openHeartfeltNotes() {
    is2026Active = false;
    clear2026Timers();
    api2027.onLeave();
    landingPage.classList.add('hidden');
    exp2026.classList.add('hidden');
    exp2027.classList.add('hidden');
    expNotes.classList.remove('hidden');
    ambientDustContainer.style.opacity = '0.6';
    document.body.className = 'mode-notes';
    expNotes?.querySelectorAll('.reveal-on-scroll').forEach((el) => el.classList.add('is-visible'));
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // Book cards & timeline nodes -> open 2026 / 2027
  document.querySelectorAll('[data-open-year]').forEach((card) => {
    const targetYear = card.getAttribute('data-open-year');
    const handler = () => {
      if (targetYear === '2026') openYear2026();
      if (targetYear === '2027') openYear2027('celebration');
    };
    card.addEventListener('click', handler);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handler();
      }
    });
  });

  // Primary navigation bar
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-nav]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const dest = btn.dataset.nav;
      if (dest === 'home') showLanding('hero-section');
      else if (dest === 'chapters') showLanding('yearly-chapters');
      else if (dest === 'about') showLanding('about-journal');
      else if (dest === 'notes') openHeartfeltNotes();
    });
  });

  // Quick Access scrapbook cards
  document.querySelectorAll('[data-quick-target]').forEach((card) => {
    card.addEventListener('click', () => {
      const [yr, tab] = (card.dataset.quickTarget || '').split(':');
      if (yr === '2027') openYear2027(tab || 'celebration');
    });
  });

  // Heartfelt Notes triggers & Back buttons
  document.getElementById('about-open-notes')?.addEventListener('click', openHeartfeltNotes);
  document.getElementById('goto-notes-from-2027')?.addEventListener('click', openHeartfeltNotes);

  document.getElementById('back-from-2026')?.addEventListener('click', () => showLanding());
  document.getElementById('back-from-2027')?.addEventListener('click', () => showLanding());
  document.getElementById('back-from-notes')?.addEventListener('click', () => showLanding());

  // ---------- Di's Personal Journal AI Guide ----------
  initJournalGuide({
    openYear2026,
    openYear2027,
    openHeartfeltNotes,
    toggleMusic,
    openLogoStudio,
    openAddPhotoModal
  });
});
