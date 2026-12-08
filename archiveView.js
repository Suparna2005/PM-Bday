import {
  addYearListEntry,
  addYearPhoto,
  createNewYearChapter,
  getAllYears,
  getCombinedYearPhotos,
  getYearChapter,
  removeYearListEntry,
  removeYearPhoto,
  subscribeYears,
  updateYearLetter
} from './yearsStore.js';
import { subscribePhotos } from './photoStore.js';

export function initYearlyArchive({ onLaunch2026, onLaunch2027 }) {
  const yearTabsEl = document.getElementById('archive-year-tabs');
  const chapterContentEl = document.getElementById('archive-chapter-content');

  const newYearModal = document.getElementById('new-year-modal');
  const newYearForm = document.getElementById('new-year-form');
  const closeNewYearBtn = document.getElementById('close-new-year-modal');
  const cancelNewYearBtn = document.getElementById('cancel-new-year-modal');
  const openNewYearBtn = document.getElementById('open-new-year-modal');

  let activeYear = 2027;
  let editingLetter = false;

  function openNewYearModal() {
    const years = getAllYears();
    const maxYear = years.reduce((m, y) => Math.max(m, Number(y.year)), 2027);
    const numInput = document.getElementById('new-year-number');
    if (numInput) numInput.value = String(maxYear + 1);
    newYearModal?.classList.remove('hidden');
  }

  function closeNewYearModal() {
    newYearModal?.classList.add('hidden');
    newYearForm?.reset();
  }

  openNewYearBtn?.addEventListener('click', openNewYearModal);
  closeNewYearBtn?.addEventListener('click', closeNewYearModal);
  cancelNewYearBtn?.addEventListener('click', closeNewYearModal);
  newYearModal?.addEventListener('click', (e) => {
    if (e.target === newYearModal) closeNewYearModal();
  });

  newYearForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const yearVal = document.getElementById('new-year-number')?.value;
    const titleVal = document.getElementById('new-year-title')?.value;
    const timelineVal = document.getElementById('new-year-timeline')?.value;
    const bengaliVal = document.getElementById('new-year-bengali')?.value;

    try {
      const created = createNewYearChapter({
        year: yearVal,
        title: titleVal,
        timelineLabel: timelineVal,
        bengaliTag: bengaliVal
      });
      activeYear = created.year;
      editingLetter = false;
      closeNewYearModal();
      renderArchive();
    } catch (err) {
      alert(err.message || 'Could not create year chapter.');
    }
  });

  function renderYearTabs(yearsList) {
    if (!yearTabsEl) return;
    yearTabsEl.innerHTML = '';
    yearsList.forEach((yr) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'archive-year-tab';
      if (Number(yr.year) === Number(activeYear)) {
        btn.classList.add('is-active');
      }
      btn.textContent = `${yr.year}`;
      btn.addEventListener('click', () => {
        activeYear = Number(yr.year);
        editingLetter = false;
        renderArchive();
      });
      yearTabsEl.appendChild(btn);
    });
  }

  function renderListCard(chapter, field, title, placeholder) {
    const items = Array.isArray(chapter[field]) ? chapter[field] : [];
    const card = document.createElement('div');
    card.className = 'archive-card';

    const head = document.createElement('div');
    head.className = 'archive-card-head';
    head.innerHTML = `<h4>${title}</h4><span>${items.length}</span>`;

    const list = document.createElement('ul');
    list.className = 'archive-entries-list';
    if (items.length === 0) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'archive-entry-item';
      emptyLi.textContent = `No ${title.toLowerCase()} added yet for ${chapter.year}.`;
      list.appendChild(emptyLi);
    } else {
      items.forEach((entryText, idx) => {
        const li = document.createElement('li');
        li.className = 'archive-entry-item';
        const span = document.createElement('span');
        span.textContent = entryText;
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'archive-entry-del';
        del.title = 'Remove entry';
        del.textContent = '✕';
        del.addEventListener('click', () => removeYearListEntry(chapter.year, field, idx));
        li.append(span, del);
        list.appendChild(li);
      });
    }

    const form = document.createElement('form');
    form.className = 'archive-inline-form';
    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = 140;
    input.placeholder = placeholder;
    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'btn-journal-burgundy btn-sm';
    submitBtn.textContent = '+ Add';
    form.append(input, submitBtn);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (addYearListEntry(chapter.year, field, input.value)) {
        input.value = '';
      }
    });

    card.append(head, list, form);
    return card;
  }

  function renderArchive() {
    const yearsList = getAllYears();
    if (!yearsList.some((y) => Number(y.year) === Number(activeYear)) && yearsList.length > 0) {
      activeYear = Number(yearsList[0].year);
    }
    renderYearTabs(yearsList);

    const chapter = getYearChapter(activeYear);
    if (!chapter || !chapterContentEl) return;

    chapterContentEl.innerHTML = '';

    // Banner
    const banner = document.createElement('div');
    banner.className = 'archive-banner';
    const bannerLeft = document.createElement('div');
    bannerLeft.innerHTML = `
      <div class="archive-banner-bengali" lang="bn">${chapter.bengaliTag || ''}</div>
      <h3>${chapter.year} — ${chapter.title}</h3>
      <p>${chapter.summary || ''}</p>
    `;
    banner.appendChild(bannerLeft);

    if (Number(chapter.year) === 2026 && onLaunch2026) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-gold-ghost btn-sm';
      btn.textContent = 'Open 2026 Vintage Book →';
      btn.addEventListener('click', onLaunch2026);
      banner.appendChild(btn);
    } else if (Number(chapter.year) === 2027 && onLaunch2027) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-gold-ghost btn-sm';
      btn.textContent = 'Open 2027 Experience →';
      btn.addEventListener('click', onLaunch2027);
      banner.appendChild(btn);
    }

    chapterContentEl.appendChild(banner);

    const grid = document.createElement('div');
    grid.className = 'archive-sections-grid';

    // 1. Birthday Letter Card (Full Width)
    const letterCard = document.createElement('div');
    letterCard.className = 'archive-card archive-card-wide';
    const letterHead = document.createElement('div');
    letterHead.className = 'archive-card-head';
    letterHead.innerHTML = `<h4>Birthday Letter (${chapter.year})</h4>`;
    const editToggle = document.createElement('button');
    editToggle.type = 'button';
    editToggle.className = 'btn-journal-outline btn-sm';
    editToggle.textContent = editingLetter ? 'Cancel' : 'Edit Letter';
    editToggle.addEventListener('click', () => {
      editingLetter = !editingLetter;
      renderArchive();
    });
    letterHead.appendChild(editToggle);
    letterCard.appendChild(letterHead);

    if (!editingLetter) {
      const box = document.createElement('div');
      box.className = 'archive-letter-box';
      box.innerHTML = `
        <div class="archive-letter-salutation">${chapter.letter?.salutation || 'Dearest Di,'}</div>
        <p class="archive-letter-body">${chapter.letter?.body || ''}</p>
        ${chapter.letter?.verse ? `<blockquote class="archive-letter-verse">${chapter.letter.verse}</blockquote>` : ''}
        <div class="archive-letter-sig">${chapter.letter?.signature || 'Suparna'}</div>
      `;
      letterCard.appendChild(box);
    } else {
      const editor = document.createElement('form');
      editor.className = 'archive-letter-editor';
      editor.innerHTML = `
        <input type="text" name="salutation" value="${escapeAttr(chapter.letter?.salutation || 'Dearest Di,')}" placeholder="Salutation">
        <textarea name="body" rows="4" placeholder="Write the birthday letter...">${escapeHtml(chapter.letter?.body || '')}</textarea>
        <textarea name="verse" rows="2" placeholder="Poetry or special quote (optional)...">${escapeHtml(chapter.letter?.verse || '')}</textarea>
        <input type="text" name="signature" value="${escapeAttr(chapter.letter?.signature || 'With love, Suparna')}" placeholder="Signature">
        <div>
          <button type="submit" class="btn-journal-burgundy btn-sm">Save Letter</button>
        </div>
      `;
      editor.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(editor);
        updateYearLetter(chapter.year, {
          salutation: fd.get('salutation'),
          body: fd.get('body'),
          verse: fd.get('verse'),
          signature: fd.get('signature')
        });
        editingLetter = false;
        renderArchive();
      });
      letterCard.appendChild(editor);
    }

    grid.appendChild(letterCard);

    // 2. Birthday Wishes
    grid.appendChild(renderListCard(chapter, 'wishes', 'Birthday Wishes', `Add a birthday wish for ${chapter.year}...`));

    // 3. Special Moments
    grid.appendChild(renderListCard(chapter, 'specialMoments', 'Special Moments', `Add a special moment from ${chapter.year}...`));

    // 4. Personal Notes
    grid.appendChild(renderListCard(chapter, 'personalNotes', 'Personal Notes', `Write a personal note for ${chapter.year}...`));

    // 5. New Memories
    grid.appendChild(renderListCard(chapter, 'newMemories', 'New Memories', `Record a new memory for ${chapter.year}...`));

    // 6. Photographs Card (Full Width)
    const photosCard = document.createElement('div');
    photosCard.className = 'archive-card archive-card-wide';
    const yearPhotos = getCombinedYearPhotos(chapter.year);

    const photosHead = document.createElement('div');
    photosHead.className = 'archive-card-head';
    photosHead.innerHTML = `<h4>Photographs (${yearPhotos.length})</h4>`;

    const uploadLabel = document.createElement('label');
    uploadLabel.className = 'btn-journal-burgundy btn-sm';
    uploadLabel.innerHTML = `<span>+ Add Photo to ${chapter.year}</span>`;
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.className = 'sr-only-input';
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      try {
        await addYearPhoto(chapter.year, file, `${chapter.year} Memory`);
      } catch (err) {
        alert(err.message || 'Could not add photo.');
      } finally {
        fileInput.value = '';
      }
    });
    uploadLabel.appendChild(fileInput);
    photosHead.appendChild(uploadLabel);
    photosCard.appendChild(photosHead);

    const photosGrid = document.createElement('div');
    photosGrid.className = 'archive-photos-grid';
    if (yearPhotos.length === 0) {
      photosGrid.innerHTML = `<p style="grid-column:1/-1;color:rgba(56,37,29,0.7);">No photographs saved specifically for ${chapter.year} yet. Upload one above.</p>`;
    } else {
      yearPhotos.forEach((p) => {
        const tile = document.createElement('div');
        tile.className = 'archive-photo-tile';
        const img = document.createElement('img');
        img.src = p.src;
        img.alt = p.caption || 'Memory photo';
        img.loading = 'lazy';
        const cap = document.createElement('p');
        cap.textContent = p.caption || '';
        tile.append(img, cap);

        if (p.isYearExtra) {
          const del = document.createElement('button');
          del.type = 'button';
          del.className = 'archive-photo-del';
          del.textContent = '✕';
          del.title = 'Remove photo';
          del.addEventListener('click', () => removeYearPhoto(chapter.year, p.id));
          tile.appendChild(del);
        }
        photosGrid.appendChild(tile);
      });
    }
    photosCard.appendChild(photosGrid);
    grid.appendChild(photosCard);

    chapterContentEl.appendChild(grid);
  }

  subscribeYears(renderArchive);
  subscribePhotos(renderArchive);

  return {
    openYear(yearNum) {
      if (yearNum) activeYear = Number(yearNum);
      editingLetter = false;
      renderArchive();
    }
  };
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeAttr(str) {
  return escapeHtml(str).replaceAll('"', '&quot;');
}
