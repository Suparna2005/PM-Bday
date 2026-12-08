import { compressImageFile, getPhotos } from './photoStore.js';

const YEARS_STORAGE_KEY = 'di_birthday_years_v1';

const DEFAULT_YEARS = [
  {
    year: 2026,
    title: 'The Archive',
    timelineLabel: 'Preserved Memories',
    status: 'archived',
    bengaliTag: 'প্রথম অধ্যায় · স্মৃতির পাতা',
    summary: 'Our first birthday memory book — stage lights, velvet curtains, heartfelt poetry, and Polaroids.',
    letter: {
      salutation: 'Dearest Di,',
      body: "In english they say 'you are my fvrt teacher', But in poetry we say:-",
      verse: "'You are teacher eyes shed tears for, whose moments live forever in the heart, And who stays close, even when miles pull us apart'",
      signature: '— A token of love from Suparna —'
    },
    wishes: [
      'Thank you Universe for this gift.',
      'Forever yours only..',
      'May your gentle light continue guiding every heart you touch.'
    ],
    specialMoments: [
      'Dimmed crimson stage lighting up to Gilehriyaan.',
      'Velvet curtains parting to reveal the handwritten poetry card.',
      'Nine scattered Polaroids across the memory table.'
    ],
    personalNotes: [
      'Created as the very first chapter of this eternal birthday diary for Di.'
    ],
    newMemories: [],
    extraPhotos: []
  },
  {
    year: 2027,
    title: 'A New Beginning',
    timelineLabel: 'New Beginnings',
    status: 'current',
    bengaliTag: 'দ্বিতীয় অধ্যায় · নতুন সূচনা',
    summary: 'The current birthday chapter — brass candle ritual, lac-sealed letter, six blessings, vintage lookbook, and sky lanterns.',
    letter: {
      salutation: 'Dearest Di,',
      body: 'A new year turns, and yet some things never fade — the warmth of your guidance, the patience in your voice, and the quiet magic with which you make everyone around you believe in themselves a little more. May this year bring you gentle mornings, laughter that stays late into the evening, good health that never wavers, and every dream you have quietly tucked away for yourself.',
      verse: '“Some teachers write lessons upon a board; you wrote courage upon my heart — a light that 2027 can only make brighter, no matter the distance, never truly apart.”',
      signature: 'With endless gratitude & love, Suparna'
    },
    wishes: [
      'Radiance & Health — vibrant strength and a peaceful mind every morning.',
      'Endless Inspiration — sparking brilliance in every life you touch.',
      'Calm & Serenity — warm tea, soft music, and unhurried joy.',
      'Dreams Fulfilled — quiet wishes blooming into milestones across 2027.',
      'Cherished Bonds — surrounded by hearts as genuine as your own.',
      'Everlasting Smile — turning ordinary days into unforgettable memories.'
    ],
    specialMoments: [
      'Lighting the 2027 birthday candle inside the Bengali alpana arch.',
      'Breaking the deep burgundy wax seal on the 2027 personal letter.',
      'Releasing glowing akash-pradip wish lanterns into the calm night sky.'
    ],
    personalNotes: [
      'Dedicated to our beloved teacher, mentor, and elder sister figure — PM.'
    ],
    newMemories: [],
    extraPhotos: []
  },
  {
    year: 2028,
    title: 'Coming Soon',
    timelineLabel: 'Coming Soon',
    status: 'upcoming',
    bengaliTag: 'তৃতীয় অধ্যায় · আগামী দিন',
    summary: 'An unwritten page waiting for next year’s laughter, photographs, and blessings.',
    letter: {
      salutation: 'Dearest Di,',
      body: 'This chapter is reserved for 2028. When her next birthday arrives, write a new letter here or add fresh memories without altering any earlier year.',
      verse: '“Every turning year adds another golden thread to a bond that never fades.”',
      signature: 'Waiting to be written · Suparna'
    },
    wishes: [
      'Health, laughter, and serene mornings awaiting 2028.'
    ],
    specialMoments: [
      'Upcoming celebration chapter — ready whenever you wish to open it.'
    ],
    personalNotes: [
      'You can add wishes, notes, letters, or photographs here anytime.'
    ],
    newMemories: [],
    extraPhotos: []
  }
];

const listeners = new Set();
let yearsData = loadYears();

function cloneDefaultYear(def) {
  return JSON.parse(JSON.stringify(def));
}

function loadYears() {
  try {
    const raw = localStorage.getItem(YEARS_STORAGE_KEY);
    if (!raw) return DEFAULT_YEARS.map(cloneDefaultYear);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_YEARS.map(cloneDefaultYear);
    }

    // Ensure default years always exist (never lost) while preserving user additions
    const byYear = new Map(parsed.map((item) => [Number(item.year), item]));
    DEFAULT_YEARS.forEach((def) => {
      if (!byYear.has(def.year)) {
        byYear.set(def.year, cloneDefaultYear(def));
      }
    });

    return Array.from(byYear.values()).sort((a, b) => Number(a.year) - Number(b.year));
  } catch {
    return DEFAULT_YEARS.map(cloneDefaultYear);
  }
}

function saveYears() {
  try {
    localStorage.setItem(YEARS_STORAGE_KEY, JSON.stringify(yearsData));
    return true;
  } catch (err) {
    console.error('Could not persist yearly archive:', err);
    return false;
  }
}

function notifyYears() {
  const snapshot = getAllYears();
  listeners.forEach((fn) => fn(snapshot));
}

export function getAllYears() {
  return JSON.parse(JSON.stringify(yearsData));
}

export function getYearChapter(yearNum) {
  const target = yearsData.find((y) => Number(y.year) === Number(yearNum));
  return target ? JSON.parse(JSON.stringify(target)) : null;
}

export function subscribeYears(fn) {
  listeners.add(fn);
  fn(getAllYears());
  return () => listeners.delete(fn);
}

export function createNewYearChapter({ year, title, bengaliTag, timelineLabel, summary }) {
  const num = Number(year);
  if (!Number.isFinite(num) || num < 2020 || num > 2100) {
    throw new Error('Please enter a valid year between 2020 and 2100.');
  }
  if (yearsData.some((y) => Number(y.year) === num)) {
    throw new Error(`Year ${num} already exists in the archive.`);
  }

  const chapter = {
    year: num,
    title: (title || '').trim() || 'A New Memory Chapter',
    timelineLabel: (timelineLabel || '').trim() || 'New Memories',
    status: 'custom',
    bengaliTag: (bengaliTag || '').trim() || `${num} · নতুন স্মৃতি`,
    summary: (summary || '').trim() || `A dedicated birthday memory journal for ${num}.`,
    letter: {
      salutation: 'Dearest Di,',
      body: `Happy Birthday for ${num}! Write your personal birthday letter for this year below.`,
      verse: '“Another year of grace, warmth, and cherished memories.”',
      signature: 'With love, Suparna'
    },
    wishes: [`Happy Birthday ${num}, Dearest Di!`],
    specialMoments: [],
    personalNotes: [],
    newMemories: [],
    extraPhotos: []
  };

  yearsData.push(chapter);
  yearsData.sort((a, b) => Number(a.year) - Number(b.year));
  saveYears();
  notifyYears();
  return chapter;
}

export function updateYearLetter(yearNum, { salutation, body, verse, signature }) {
  const chapter = yearsData.find((y) => Number(y.year) === Number(yearNum));
  if (!chapter) return null;
  chapter.letter = {
    salutation: (salutation || '').trim() || 'Dearest Di,',
    body: (body || '').trim(),
    verse: (verse || '').trim(),
    signature: (signature || '').trim() || 'With love, Suparna'
  };
  saveYears();
  notifyYears();
  return getYearChapter(yearNum);
}

export function addYearListEntry(yearNum, field, text) {
  const allowed = ['wishes', 'specialMoments', 'personalNotes', 'newMemories'];
  if (!allowed.includes(field)) return false;
  const clean = (text || '').trim();
  if (!clean) return false;
  const chapter = yearsData.find((y) => Number(y.year) === Number(yearNum));
  if (!chapter) return false;
  if (!Array.isArray(chapter[field])) chapter[field] = [];
  chapter[field].push(clean);
  saveYears();
  notifyYears();
  return true;
}

export function removeYearListEntry(yearNum, field, index) {
  const allowed = ['wishes', 'specialMoments', 'personalNotes', 'newMemories'];
  if (!allowed.includes(field)) return false;
  const chapter = yearsData.find((y) => Number(y.year) === Number(yearNum));
  if (!chapter || !Array.isArray(chapter[field])) return false;
  chapter[field].splice(index, 1);
  saveYears();
  notifyYears();
  return true;
}

export async function addYearPhoto(yearNum, file, caption = '') {
  const chapter = yearsData.find((y) => Number(y.year) === Number(yearNum));
  if (!chapter || !file || !file.type.startsWith('image/')) return null;
  const dataUrl = await compressImageFile(file, 900, 0.8);
  if (!Array.isArray(chapter.extraPhotos)) chapter.extraPhotos = [];
  const item = {
    id: `yr-${yearNum}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    src: dataUrl,
    caption: caption.trim() || `${yearNum} Memory`
  };
  chapter.extraPhotos.push(item);
  if (!saveYears()) {
    chapter.extraPhotos.pop();
    throw new Error('Storage limit reached. Try removing an older uploaded photo.');
  }
  notifyYears();
  return item;
}

export function removeYearPhoto(yearNum, photoId) {
  const chapter = yearsData.find((y) => Number(y.year) === Number(yearNum));
  if (!chapter || !Array.isArray(chapter.extraPhotos)) return false;
  const idx = chapter.extraPhotos.findIndex((p) => p.id === photoId);
  if (idx === -1) return false;
  chapter.extraPhotos.splice(idx, 1);
  saveYears();
  notifyYears();
  return true;
}

export function getCombinedYearPhotos(yearNum) {
  const chapter = yearsData.find((y) => Number(y.year) === Number(yearNum));
  const yearExtras = (chapter?.extraPhotos || []).map((p) => ({ ...p, isYearExtra: true }));
  // 2026 & 2027 share the main preserved gallery plus any year-specific uploads
  if (Number(yearNum) === 2026 || Number(yearNum) === 2027) {
    const shared = getPhotos().map((p) => ({ ...p, isYearExtra: false }));
    return [...shared, ...yearExtras];
  }
  return yearExtras;
}
