import { getLogoDisplayState, getPhotos, isModifiedFromDefaults } from './photoStore.js';

/**
 * Di's Personal Journal Companion
 * 100% client-side, privacy-preserving Q&A engine grounded in every
 * section, letter, poem, keepsake feature, and privacy safeguard of PM-Bday.
 */
export function initJournalGuide(actions = {}) {
  const triggerBtn = document.getElementById('guide-fab-btn');
  const drawer = document.getElementById('journal-ai-drawer');
  const closeBtn = document.getElementById('guide-close-btn');
  const clearBtn = document.getElementById('guide-clear-btn');
  const messagesEl = document.getElementById('guide-messages');
  const form = document.getElementById('guide-form');
  const input = document.getElementById('guide-input');
  const starterChips = document.querySelectorAll('.guide-chip');

  if (!triggerBtn || !drawer || !messagesEl || !form || !input) return;

  const KNOWLEDGE_BASE = [
    {
      id: 'overview',
      keywords: ['what is this', 'about project', 'about website', 'overview', 'journal', 'who made', 'suparna', 'purpose', 'gift', 'why'],
      answer: () => {
        const count = getPhotos().length;
        return (
          `This is "The Eternal Birthday Journal" — a personal birthday keepsake crafted with love and respect by Suparna for you, Di. ` +
          `It brings together two full interactive chapters (2026 and 2027), Unspoken Words, ${count} curated memory photographs, and the background song "Gilehriyaan".`
        );
      },
      actions: [
        { label: 'Explore 2027 →', run: () => actions.openYear2027?.('celebration') },
        { label: 'Open Unspoken Words →', run: () => actions.openHeartfeltNotes?.() }
      ]
    },
    {
      id: '2026',
      keywords: ['2026', 'archive', 'mmxxvi', 'first year', 'curtain', 'red', 'black', 'polaroid', 'surprise', 'balloons'],
      answer: () =>
        `Chapter I (2026 — The Archive) preserves your original midnight red & black interactive surprise: it dims the lights, plays "Gilehriyaan", releases balloons and confetti, parts crimson curtains to type out a poem line by line, scatters polaroids in "Moments in Time", and finishes with a heartfelt tribute behind a rotating photo backdrop.`,
      actions: [{ label: 'Revisit 2026 Book →', run: () => actions.openYear2026?.() }]
    },
    {
      id: '2027',
      keywords: ['2027', 'mmxxvii', 'new beginning', 'chapters', 'tabs', 'candle', 'cake', 'blessings', 'six blessings', 'lantern', 'lanterns', 'sky'],
      answer: () =>
        `Chapter II (2027 — A New Beginning) has 5 bookmark tabs: (I) Birthday Celebration with an interactive brass candle & Bengali শুভ জন্মদিন arch, (II) Personal Letter sealed in burgundy wax, (III) Six Blessings flip cards wrapped in lotus gold, (IV) Memory Lookbook photo frames with swipe/lightbox view, and (V) Wish Lanterns in a calm night sky.`,
      actions: [
        { label: 'Open 2027 Celebration →', run: () => actions.openYear2027?.('celebration') },
        { label: 'Release a Wish Lantern →', run: () => actions.openYear2027?.('lanterns') }
      ]
    },
    {
      id: 'letters',
      keywords: ['letter', 'letters', 'poem', 'poetry', 'verse', 'seal', 'wax seal', 'read', 'message', 'quote', 'written'],
      answer: () =>
        `There are heartfelt writings across three places: in 2026 a curtain-revealed poem ("You are teacher eyes shed tears for..."), in 2027 Tab II a wax-sealed letter ("D · S 2027") with Suparna's verse and gratitude, and in Unspoken Words the quote "Some people become a beautiful chapter. You became the story." along with three tributes.`,
      actions: [
        { label: 'Open 2027 Sealed Letter →', run: () => actions.openYear2027?.('letter') },
        { label: 'Read Unspoken Words →', run: () => actions.openHeartfeltNotes?.() }
      ]
    },
    {
      id: 'notes',
      keywords: ['unspoken', 'unspoken words', 'words', 'heartfelt', 'notes', 'tribute', 'tributes', 'story', 'chapter', 'elder sister', 'teacher who believed'],
      answer: () =>
        `Unspoken Words is dedicated to gratitude and remembrance. It opens with "Some people become a beautiful chapter. You became the story.", followed by three vellum tributes (The Teacher Who Believed, An Elder Sister at Heart, Timeless Through Every Year) and two keepsake memory cards from 2026 and 2027.`,
      actions: [{ label: 'Open Unspoken Words →', run: () => actions.openHeartfeltNotes?.() }]
    },
    {
      id: 'photos',
      keywords: ['photo', 'photos', 'picture', 'pictures', 'image', 'images', 'gallery', 'lookbook', 'album', 'add', 'upload', 'delete', 'remove', 'restore', 'swipe'],
      answer: () => {
        const list = getPhotos();
        const customText = isModifiedFromDefaults()
          ? 'You have customized the collection (you can restore defaults anytime with "Restore Defaults").'
          : 'All default photographs are currently intact.';
        return (
          `There are currently ${list.length} photographs shared between 2026's "Moments in Time" polaroids and 2027's "Memory Lookbook". ` +
          `Tap any frame in the Lookbook for fullscreen view (you can swipe left/right on mobile or use arrow keys on desktop). You can also add new photos, remove a photo with Undo toast support, or restore defaults. ${customText}`
        );
      },
      actions: [
        { label: 'Open Memory Lookbook →', run: () => actions.openYear2027?.('lookbook') },
        { label: '+ Add Photos', run: () => actions.openAddPhotoModal?.() }
      ]
    },
    {
      id: 'music',
      keywords: ['music', 'song', 'audio', 'gilehriyaan', 'play', 'pause', 'mute', 'sound', 'vinyl', 'track', 'volume'],
      answer: () =>
        `The journal soundtrack is "Gilehriyaan". You can play or pause anytime from the spinning vinyl button in the top header or using the floating bottom-right vinyl player dock (which also lets you mute/unmute, track progress, and collapse/expand the bar).`,
      actions: [{ label: 'Play / Pause Music', run: () => actions.toggleMusic?.() }]
    },
    {
      id: 'logo',
      keywords: ['logo', 'pm', 'mp', 'glasses', 'paw', 'paws', 'medallion', 'portrait', '3d', 'emblem', 'flip'],
      answer: () => {
        const logo = getLogoDisplayState();
        const modeDesc = logo.removed
          ? 'currently showing the burgundy PM monogram'
          : logo.isDefault
            ? 'currently showing the default portrait medallion'
            : 'currently using a custom selected portrait';
        return (
          `Top-left has two interactive pieces: tapping the circular portrait medallion (${modeDesc}) opens the Portrait Studio where you can view fullscreen, switch portraits, or upload/remove the picture; tapping the 3D "PM" emblem with glasses and twin dog paws flips it smoothly to "MP".`
        );
      },
      actions: [{ label: 'Open Portrait Studio →', run: () => actions.openLogoStudio?.() }]
    },
    {
      id: 'privacy',
      keywords: ['privacy', 'private', 'safe', 'security', 'exif', 'location', 'gps', 'data', 'storage', 'localstorage', 'crawler', 'google', 'public'],
      answer: () =>
        `Privacy protections built into this journal: (1) All bundled photographs were stripped of camera/device EXIF metadata (0 EXIF tags remain), and new uploads are re-encoded locally via canvas to strip metadata too; (2) Any custom photos or logo edits stay strictly in your browser's localStorage with zero server uploads or tracking; (3) Search engines & crawlers are blocked via robots.txt, noindex/noimageindex meta tags, and no-referrer policy.`
    },
    {
      id: 'mobile',
      keywords: ['mobile', 'phone', 'touch', 'zoom', 'swipe', 'responsive', 'tablet'],
      answer: () =>
        `This journal is tailored for touchscreens: pinch-to-zoom is enabled, interactive controls meet mobile touch target sizes, the Yearly Memory Timeline turns into a clean vertical chronicle on phones, and you can swipe horizontally through photos inside the Lookbook lightbox.`
    },
    {
      id: 'blessings',
      keywords: ['blessing', 'six blessings', 'cards', 'flip card', 'wishes'],
      answer: () =>
        `In 2027 Tab III ("Six Blessings"), there are six gold-trimmed lotus cards for Radiance & Health, Endless Inspiration, Calm & Serenity, Dreams Fulfilled, Cherished Bonds, and Everlasting Smile. Tap each card to reveal its blessing for your year ahead.`,
      actions: [{ label: 'Open Six Blessings →', run: () => actions.openYear2027?.('blessings') }]
    },
    {
      id: 'help',
      keywords: ['help', 'hello', 'hi', 'hey', 'how', 'guide', 'navigation', 'menu', 'find', 'start'],
      answer: () =>
        `Hello Di! I'm your personal journal guide. You can ask me anything about this birthday gift — like what is inside 2026 or 2027, how to open your sealed letter, how to launch a wish lantern, how to add/restore photos, or how music and privacy work. You can also ask me to jump straight to any section!`
    }
  ];

  function createWelcomeMessage() {
    messagesEl.innerHTML = '';
    appendBotMessage(
      `Welcome, Di. Ask me anything about this birthday journal — its 2026 & 2027 chapters, letters, photos, music, or privacy — or ask me to open any section for you.`,
      [
        { label: 'Explore 2027 →', run: () => actions.openYear2027?.('celebration') },
        { label: 'Read Unspoken Words →', run: () => actions.openHeartfeltNotes?.() }
      ]
    );
  }

  function appendUserMessage(text) {
    const bubble = document.createElement('div');
    bubble.className = 'guide-msg guide-msg-user';
    const p = document.createElement('p');
    p.textContent = text;
    bubble.appendChild(p);
    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function appendBotMessage(text, msgActions = []) {
    const bubble = document.createElement('div');
    bubble.className = 'guide-msg guide-msg-bot';
    const p = document.createElement('p');
    p.textContent = text;
    bubble.appendChild(p);

    if (Array.isArray(msgActions) && msgActions.length > 0) {
      const actionWrap = document.createElement('div');
      actionWrap.className = 'guide-msg-actions';
      msgActions.forEach((act) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'guide-action-btn';
        btn.textContent = act.label;
        btn.addEventListener('click', () => {
          act.run?.();
          if (window.innerWidth <= 640) closeDrawer();
        });
        actionWrap.appendChild(btn);
      });
      bubble.appendChild(actionWrap);
    }

    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function resolveAnswer(rawQuery) {
    const q = rawQuery.toLowerCase().trim();
    if (!q) return null;

    let bestEntry = null;
    let bestScore = 0;

    for (const entry of KNOWLEDGE_BASE) {
      let score = 0;
      for (const kw of entry.keywords) {
        if (q.includes(kw)) {
          score += kw.includes(' ') ? 3 : 2;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestEntry = entry;
      }
    }

    if (bestEntry) {
      return {
        text: bestEntry.answer(),
        actions: bestEntry.actions || []
      };
    }

    return {
      text:
        `I can help with anything inside this journal — including the 2026 Archive, 2027 Chapters (Celebration, Wax-Sealed Letter, Six Blessings, Lookbook, Wish Lanterns), Unspoken Words, the "Gilehriyaan" music player, portrait customization, and photo privacy. Which part would you like to explore?`,
      actions: [
        { label: 'Explore 2027 →', run: () => actions.openYear2027?.('celebration') },
        { label: 'Open 2026 Book →', run: () => actions.openYear2026?.() },
        { label: 'Unspoken Words →', run: () => actions.openHeartfeltNotes?.() }
      ]
    };
  }

  function handleQuery(text) {
    const clean = text.trim();
    if (!clean) return;
    appendUserMessage(clean);
    const reply = resolveAnswer(clean);
    if (reply) {
      appendBotMessage(reply.text, reply.actions);
    }
  }

  function openDrawer() {
    drawer.classList.remove('hidden');
    triggerBtn.setAttribute('aria-expanded', 'true');
    setTimeout(() => input.focus(), 60);
  }

  function closeDrawer() {
    drawer.classList.add('hidden');
    triggerBtn.setAttribute('aria-expanded', 'false');
  }

  function toggleDrawer() {
    if (drawer.classList.contains('hidden')) openDrawer();
    else closeDrawer();
  }

  createWelcomeMessage();

  triggerBtn.addEventListener('click', toggleDrawer);
  closeBtn?.addEventListener('click', closeDrawer);
  clearBtn?.addEventListener('click', createWelcomeMessage);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value;
    input.value = '';
    handleQuery(val);
  });

  starterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const q = chip.getAttribute('data-guide-q') || chip.textContent;
      handleQuery(q);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.classList.contains('hidden')) {
      closeDrawer();
    }
  });
}
