import photo1 from './photo1.jpeg';
import photo2 from './photo2.jpeg';
import photo3 from './photo3.jpg';
import photo4 from './photo4.jpg';
import photo5 from './photo5.jpg';
import photo6 from './photo6.jpg';
import photo7 from './photo7.jpeg';
import photo8 from './photo8.jpg';
import photo9 from './photo9.jpg';
import photo10 from './photo10.jpg';

const STORAGE_KEY = 'di_birthday_photos_v1';
const LOGO_STORAGE_KEY = 'di_birthday_logo_v1';

export const PORTRAIT_LOGO_SRC = photo2;

const DEFAULT_PHOTOS = [
  { id: 'def-1', src: photo1, caption: 'Inspiring me every day.', isDefault: true },
  { id: 'def-2', src: photo2, caption: 'The best mentor.', isDefault: true },
  { id: 'def-3', src: photo3, caption: 'Always pushing me forward.', isDefault: true },
  { id: 'def-4', src: photo4, caption: 'A pure heart of gold.', isDefault: true },
  { id: 'def-5', src: photo5, caption: 'More than just a teacher.', isDefault: true },
  { id: 'def-6', src: photo6, caption: 'A friend for life.', isDefault: true },
  { id: 'def-7', src: photo7, caption: 'Beautiful memory.', isDefault: true },
  { id: 'def-8', src: photo8, caption: 'Cherished moments.', isDefault: true },
  { id: 'def-9', src: photo9, caption: 'Unforgettable times.', isDefault: true },
  { id: 'def-10', src: photo10, caption: 'Forever grateful for you, Di.', isDefault: true }
];

const DEFAULT_MAP = new Map(DEFAULT_PHOTOS.map((p) => [p.id, p]));

const listeners = new Set();
let photos = loadFromStorage();
let lastDeleted = null; // { item, index }

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PHOTOS.map((p) => ({ ...p }));
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_PHOTOS.map((p) => ({ ...p }));

    return parsed
      .map((entry) => {
        if (entry.isDefault && DEFAULT_MAP.has(entry.id)) {
          const def = DEFAULT_MAP.get(entry.id);
          return { ...def, caption: entry.caption || def.caption };
        }
        if (entry.src) {
          return {
            id: entry.id,
            src: entry.src,
            caption: entry.caption || 'Cherished memory.',
            isDefault: false
          };
        }
        return null;
      })
      .filter(Boolean);
  } catch {
    return DEFAULT_PHOTOS.map((p) => ({ ...p }));
  }
}

function saveToStorage() {
  try {
    const serializable = photos.map((p) =>
      p.isDefault
        ? { id: p.id, caption: p.caption, isDefault: true }
        : { id: p.id, caption: p.caption, src: p.src, isDefault: false }
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    return true;
  } catch (err) {
    console.error('Could not persist photos to localStorage:', err);
    return false;
  }
}

function notify() {
  const snapshot = getPhotos();
  listeners.forEach((fn) => fn(snapshot));
}

export function getPhotos() {
  return photos.map((p) => ({ ...p }));
}

export function isModifiedFromDefaults() {
  if (photos.length !== DEFAULT_PHOTOS.length) return true;
  return photos.some((p, i) => p.id !== DEFAULT_PHOTOS[i].id);
}

export function subscribePhotos(fn) {
  listeners.add(fn);
  fn(getPhotos());
  return () => listeners.delete(fn);
}

export function removePhotoById(id) {
  const idx = photos.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const [removed] = photos.splice(idx, 1);
  lastDeleted = { item: removed, index: idx };
  saveToStorage();
  notify();
  return removed;
}

export function undoLastDelete() {
  if (!lastDeleted) return false;
  const { item, index } = lastDeleted;
  const targetIdx = Math.min(index, photos.length);
  photos.splice(targetIdx, 0, item);
  lastDeleted = null;
  saveToStorage();
  notify();
  return true;
}

export function restoreDefaultPhotos() {
  photos = DEFAULT_PHOTOS.map((p) => ({ ...p }));
  lastDeleted = null;
  saveToStorage();
  notify();
}

export async function addPhotoFiles(files, captionText = '') {
  const added = [];
  for (const file of files) {
    if (!file.type.startsWith('image/')) continue;
    const dataUrl = await compressImageFile(file, 960, 0.82);
    const entry = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      src: dataUrl,
      caption: captionText.trim() || 'Cherished memory.',
      isDefault: false
    };
    photos.push(entry);
    added.push(entry);
  }
  if (added.length > 0) {
    const saved = saveToStorage();
    if (!saved) {
      // Roll back if storage quota exceeded
      photos.splice(photos.length - added.length, added.length);
      throw new Error('Storage limit reached. Try removing a few uploaded photos or choosing smaller files.');
    }
    notify();
  }
  return added;
}

export function compressImageFile(file, maxDim = 960, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// =========================================================
// LOGO PORTRAIT STATE (Change / Upload / Remove / Restore)
// =========================================================
const logoListeners = new Set();
let logoState = loadLogoFromStorage();

function loadLogoFromStorage() {
  try {
    const raw = localStorage.getItem(LOGO_STORAGE_KEY);
    if (!raw) return { mode: 'default', galleryId: 'def-2', customSrc: null };
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') return parsed;
  } catch {
    // ignore storage errors
  }
  return { mode: 'default', galleryId: 'def-2', customSrc: null };
}

function saveLogoToStorage() {
  try {
    localStorage.setItem(LOGO_STORAGE_KEY, JSON.stringify(logoState));
    return true;
  } catch (err) {
    console.error('Could not persist logo state:', err);
    return false;
  }
}

export function getLogoDisplayState() {
  if (logoState.mode === 'removed') {
    return { removed: true, src: null, isDefault: false, activeGalleryId: null };
  }
  if (logoState.mode === 'custom' && logoState.customSrc) {
    return { removed: false, src: logoState.customSrc, isDefault: false, activeGalleryId: null };
  }
  if (logoState.mode === 'gallery' && logoState.galleryId) {
    const match = photos.find((p) => p.id === logoState.galleryId);
    if (match) {
      return { removed: false, src: match.src, isDefault: match.id === 'def-2', activeGalleryId: match.id };
    }
  }
  return { removed: false, src: PORTRAIT_LOGO_SRC, isDefault: true, activeGalleryId: 'def-2' };
}

function notifyLogo() {
  const state = getLogoDisplayState();
  logoListeners.forEach((fn) => fn(state));
}

export function subscribeLogo(fn) {
  logoListeners.add(fn);
  fn(getLogoDisplayState());
  return () => logoListeners.delete(fn);
}

export function setLogoFromGallery(photoId) {
  logoState = { mode: 'gallery', galleryId: photoId, customSrc: null };
  saveLogoToStorage();
  notifyLogo();
}

export async function setLogoFromFile(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const dataUrl = await compressImageFile(file, 960, 0.86);
  const prev = logoState;
  logoState = { mode: 'custom', galleryId: null, customSrc: dataUrl };
  if (!saveLogoToStorage()) {
    logoState = prev;
    throw new Error('Could not save logo image (storage limit reached).');
  }
  notifyLogo();
}

export function removeLogoPortrait() {
  logoState = { mode: 'removed', galleryId: null, customSrc: null };
  saveLogoToStorage();
  notifyLogo();
}

export function restoreDefaultLogo() {
  logoState = { mode: 'default', galleryId: 'def-2', customSrc: null };
  saveLogoToStorage();
  notifyLogo();
}
