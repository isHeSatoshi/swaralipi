(() => {
  'use strict';

  const STORAGE_KEY = 'cmnt.local.draft.v1';
  const LIBRARY_KEY = 'cmnt.local.library.v1';
  const PREFS_KEY = 'cmnt.local.prefs.v1';
  const THEME_KEY = 'cmnt.local.theme.v1';

  const DEFAULT_FILE = 'kanukontini-bilahari.cmnt.txt';
  const { I18N, TEMPLATES } = window.SwaralipiI18N;
  const Music = window.SwaralipiMusic;
  const Engraver = window.SwaralipiEngraver;

  const $ = (id) => document.getElementById(id);
  const editor = $('rawContents');
  const workspace = $('Workspace');
  const previewCanvas = $('previewCanvas');
  const previewScroll = $('previewScroll');
  const exportAssets = window.CMNT_EXPORT_ASSETS || {};

  const TALAS_LIST = [
    'Adi', 'Adi2Kalai', 'Roopaka', 'RoopakaCapu', 'MisraCapu', 'KhandaCapu',
    'Triputa', 'Dhruva', 'Matya', 'Ata', 'Jhampa', 'Eka', 'Manual'
  ];

  // App state
  let uiLang = 'en';
  let mode = 'easy';        // 'easy' | 'text' | 'score'
  let sheetStyle = 'book';  // 'book' | 'grid' | 'classic'
  let currentRaga = 'bilahari';
  let metronomeOn = false;
  let currentSong = null;
  let currentView = null;
  let currentFile = DEFAULT_FILE;
  let lastGoodSource = '';
  let currentErrorLine = -1;
  let previewTimer = 0;
  let saveTimer = 0;
  let toastTimer = 0;
  let zoom = 0.9;
  let linkedAudioManager = null;
  let localAudioObjectUrl = null;
  let assistTab = 'directives';
  let assistSelection = null;
  let libTab = 'templates';
  let playback = null;
  let tambura = new Music.TamburaDrone();

  // Easy mode parsed state & undo stack
  let easyDoc = null;
  let lastFocusedInput = null;
  let activePhraseIndex = 0;
  let undoStack = [];
  let redoStack = [];
  let isApplyingHistory = false;
  let syncingFromEasy = false;

  // ================= I18N HELPERS =================
  function t(key, vars) {
    const dict = I18N[uiLang] || I18N.en;
    const parts = key.split('.');
    let val = dict;
    for (const p of parts) val = val?.[p];
    if (val === undefined) {
      val = I18N.en;
      for (const p of parts) val = val?.[p];
    }
    if (typeof val !== 'string') return val ?? key;
    if (!vars) return val;
    return val.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  }

  function showToast(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
  }

  function titleFromSource(source) {
    const match = /^Heading:\s*"([^"]+)"/im.exec(source);
    return match ? match[1].replace(/\[\/?[biu]\]|\[br\]/gi, '').replace(/\\n/g, ' ') : t('newTitleDefault');
  }

  function safeFileName(name) {
    const clean = String(name || 'notation').normalize('NFKC').replace(/[<>:"/\\|?*\u0000-\u001F]/g, '-').trim();
    return clean || 'notation.cmnt.txt';
  }

  function sourceFileName() {
    let name = safeFileName(currentFile);
    if (!/\.(?:cmnt\.txt|cmnt|txt)$/i.test(name)) name += '.cmnt.txt';
    return name;
  }

  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({
        uiLang, mode, sheetStyle, raga: currentRaga, metronome: metronomeOn,
        tempo: Number($('tempoInput').value) || 80,
        shruti: $('shrutiSelect').value
      }));
    } catch (_) {}
  }

  function populateSelectOptions() {
    const dict = I18N[uiLang] || I18N.en;

    // Tala selects
    const fillTala = (el) => {
      const prev = el.value || 'Adi';
      el.innerHTML = TALAS_LIST.map((name) => `<option value="${name}">${escapeHtml(dict.talas[name] || name)}</option>`).join('');
      el.value = TALAS_LIST.includes(prev) ? prev : 'Adi';
    };
    fillTala($('easyTala'));
    fillTala($('newTala'));

    // Raga select
    const ragaEl = $('ragaSelect');
    const prevRaga = currentRaga;
    ragaEl.innerHTML = Object.keys(Music.RAGA_SCALES).map((key) => `<option value="${key}">${escapeHtml(dict.ragas[key] || key)}</option>`).join('');
    ragaEl.value = prevRaga in Music.RAGA_SCALES ? prevRaga : 'mayamalavagowla';

    // Shruti select
    const shrutiEl = $('shrutiSelect');
    const prevShruti = shrutiEl.value || '261.63';
    shrutiEl.innerHTML = Object.entries(dict.shrutis).map(([val, label]) => `<option value="${val}">${escapeHtml(label)}</option>`).join('');
    shrutiEl.value = prevShruti;

    // Speed selects
    [$('easySpeed'), $('newSpeed')].forEach((sel) => {
      const prev = sel.value || '1';
      sel.innerHTML = ['0', '1', '2'].map((v) => `<option value="${v}">${escapeHtml(dict.speedOptions[v])}</option>`).join('');
      sel.value = prev;
    });

    // Layout, Width, Orientation, SpeedMarks, Script selects
    const mapSelect = (sel, opts) => {
      const prev = sel.value;
      Array.from(sel.options).forEach((opt) => {
        const key = Object.keys(opts).find((k) => k.toLowerCase() === opt.value.toLowerCase());
        if (key) opt.textContent = opts[key];
      });
      sel.value = prev;
    };
    mapSelect($('easyLayout'), dict.layoutOptions);
    mapSelect($('newLayout'), dict.layoutOptions);
    mapSelect($('easyWidth'), dict.widthOptions);
    mapSelect($('newWidth'), dict.widthOptions);
    mapSelect($('easyOrientation'), dict.orientationOptions);
    mapSelect($('newOrientation'), dict.orientationOptions);
    mapSelect($('easySpeedMarks'), dict.speedMarksOptions);
    mapSelect($('newSpeedMarks'), dict.speedMarksOptions);
    mapSelect($('easyLanguage'), dict.scriptNames);
    mapSelect($('newLanguage'), dict.scriptNames);
  }

  function applyUiLanguage(lang, announce = false) {
    uiLang = lang === 'kn' ? 'kn' : 'en';
    document.documentElement.lang = uiLang;
    document.body.dataset.lang = uiLang;

    document.querySelectorAll('[data-ui-lang]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.uiLang === uiLang);
    });

    $('brandGlyph').textContent = t('brandGlyph');
    $('brandTitle').textContent = t('appName');
    $('easyTitle').placeholder = t('titlePlaceholder');
    $('assistSearch').placeholder = t('assistSearchPlaceholder');
    workspace.dataset.emptyHint = t('emptyScoreHint');

    // Update all static [data-i18n] nodes
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      const val = t(key);
      if (typeof val === 'string') el.textContent = val;
    });

    // Tooltips for style buttons
    $('styleBookBtn').title = t('styleBookTip');
    $('styleGridBtn').title = t('styleGridTip');
    $('styleClassicBtn').title = t('styleClassicTip');

    populateSelectOptions();
    renderAboutContent();
    if ($('assistDialog').open) renderAssist();
    if ($('libraryDialog').open) renderLibrary();
    if (easyDoc) renderEasyCards();
    updateEditorMeta();
    const pageCount = workspace.querySelectorAll('.Page').length;
    if (pageCount > 0) {
      setRenderStatus(t('statusPages', { n: pageCount, unit: pageCount === 1 ? t('pageSingular') : t('pagePlural') }));
    }
    if (!$('saveState').classList.contains('dirty')) {
      $('saveState').textContent = t('savedLocally');
    }
    setPlayButton(Boolean(playback));
    savePrefs();
    if (announce) showToast(t('toasts.langSwitched'));
  }

  function renderAboutContent() {
    const pts = t('aboutPoints');
    $('aboutContent').innerHTML = `
      <p>${escapeHtml(t('aboutLead'))}</p>
      <ul>${Array.isArray(pts) ? pts.map((p) => `<li>${escapeHtml(p)}</li>`).join('') : ''}</ul>
      <p class="license-note">${escapeHtml(t('aboutLicense'))}</p>
    `;
  }

  // ================= MODE & STYLE SWITCHING =================
  function setMode(nextMode) {
    mode = ['easy', 'text', 'score'].includes(nextMode) ? nextMode : 'easy';
    document.body.dataset.mode = mode;
    document.querySelectorAll('[data-mode-btn]').forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.dataset.modeBtn === mode));
    });
    $('easyPanel').hidden = mode !== 'easy';
    $('textPanel').hidden = mode !== 'text';
    $('keypadDock').hidden = mode === 'score';
    if (mode === 'easy') {
      syncEasyFromSource();
    } else if (mode === 'text') {
      updateEditorMeta();
    }
    setTimeout(fitPreviewIfNeeded, 30);
    savePrefs();
  }

  function setSheetStyle(nextStyle) {
    sheetStyle = ['book', 'grid', 'classic'].includes(nextStyle) ? nextStyle : 'book';
    document.querySelectorAll('[data-sheet-style]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.sheetStyle === sheetStyle);
    });
    renderSource();
    savePrefs();
  }

  // ================= UNDO / REDO =================
  function pushHistory(sourceSnapshot) {
    if (isApplyingHistory) return;
    if (undoStack.length && undoStack[undoStack.length - 1] === sourceSnapshot) return;
    undoStack.push(sourceSnapshot);
    if (undoStack.length > 60) undoStack.shift();
    redoStack = [];
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    $('undoButton').disabled = undoStack.length <= 1;
    $('redoButton').disabled = redoStack.length === 0;
  }

  function performUndo() {
    if (undoStack.length <= 1) return;
    isApplyingHistory = true;
    const current = undoStack.pop();
    redoStack.push(current);
    const prev = undoStack[undoStack.length - 1];
    editor.value = prev;
    syncEasyFromSource();
    updateEditorMeta();
    renderSource();
    saveDraft();
    isApplyingHistory = false;
    updateHistoryButtons();
    showToast(t('toasts.undone'));
  }

  function performRedo() {
    if (!redoStack.length) return;
    isApplyingHistory = true;
    const next = redoStack.pop();
    undoStack.push(next);
    editor.value = next;
    syncEasyFromSource();
    updateEditorMeta();
    renderSource();
    saveDraft();
    isApplyingHistory = false;
    updateHistoryButtons();
    showToast(t('toasts.redone'));
  }

  // ================= EASY MODE VISUAL COMPOSER =================
  function syncEasyFromSource() {
    easyDoc = Music.parseDocument(editor.value);
    $('easyTitle').value = easyDoc.title || '';
    $('easyTala').value = TALAS_LIST.find((n) => n.toLowerCase() === String(easyDoc.tala || 'adi').toLowerCase()) || 'Adi';
    $('easySpeed').value = String(easyDoc.defaultSpeed ?? 1);
    $('easyLanguage').value = easyDoc.language || 'english';
    $('scoreScriptQuick').value = easyDoc.language || 'english';
    $('easyLayout').value = easyDoc.layout || 'Kriti';
    $('easyWidth').value = easyDoc.width || 'Compact';
    $('easyOrientation').value = easyDoc.orientation || 'Portrait';
    $('easySpeedMarks').value = easyDoc.speedMarks || 'Below';
    renderEasyCards();
  }

  function commitEasyToSource(immediate = false) {
    if (!easyDoc) return;
    syncingFromEasy = true;
    const nextText = Music.serializeDocument(easyDoc);
    if (nextText !== editor.value) {
      editor.value = nextText;
      pushHistory(nextText);
      updateEditorMeta();
      scheduleSave();
      clearTimeout(previewTimer);
      if (immediate) renderSource();
      else previewTimer = setTimeout(() => renderSource(), 220);
    }
    syncingFromEasy = false;
  }

  function renderBeatBadge(swaraBody) {
    const info = Music.getTalaInfo(easyDoc.tala);
    const { beats } = Music.countSwaraBeats(swaraBody, easyDoc.defaultSpeed);
    const prettyBeats = Number.isInteger(beats) ? String(beats) : beats.toFixed(2).replace(/\.?0+$/, '');
    if (!info.beats) {
      return { cls: 'beat-pill', text: t('beatsCount', { n: prettyBeats }), title: '' };
    }
    // Check if beats is an exact positive multiple of info.beats (1 avartana, 2 avartanas, etc.) or half avartana
    const rem = Math.abs(beats % info.beats);
    const isExact = beats > 0 && (rem < 0.01 || Math.abs(rem - info.beats) < 0.01);
    const talaDisplay = (I18N[uiLang]?.talas?.[info.name]) || info.name;
    return {
      cls: `beat-pill ${isExact ? 'ok' : (beats > 0 ? 'warn' : '')}`,
      text: isExact ? `${t('beatsOk', { n: prettyBeats, t: info.beats })} ✓` : t('beatsMismatch', { n: prettyBeats, t: info.beats }),
      title: isExact
        ? t('beatsMatchTip', { t: info.beats, tala: talaDisplay })
        : t('beatsDiffTip', { t: info.beats, tala: talaDisplay, n: prettyBeats })
    };
  }

  function buildPairPreviewHtml(swaraText, lyricText) {
    const swTokens = Music.tokenizeSwaraLine(swaraText);
    const lyTokens = Music.tokenizeLyricLine(lyricText);
    if (!swTokens.length) return { html: '', warn: '' };

    const isKn = (easyDoc?.language || '').toLowerCase() === 'kannada';
    const knMap = { s: 'ಸ', sa: 'ಸಾ', r: 'ರಿ', ri: 'ರೀ', g: 'ಗ', ga: 'ಗಾ', m: 'ಮ', ma: 'ಮಾ', p: 'ಪ', pa: 'ಪಾ', d: 'ದ', da: 'ದಾ', n: 'ನಿ', ni: 'ನೀ' };

    let lyIdx = 0;
    let countedSwaras = 0;
    const chips = [];

    for (const tok of swTokens) {
      if (tok === '|' || tok === '||') {
        chips.push(`<span class="pair-chip is-bar">${escapeHtml(tok)}</span>`);
        continue;
      }
      if (tok === '(' || tok === ')') continue;
      countedSwaras++;
      const ly = lyTokens[lyIdx] || '';
      lyIdx++;

      let swDisplay = tok;
      if (isKn) {
        const m = /^([srgmpdn][ai]?)(.*)$/i.exec(tok);
        if (m && knMap[m[1].toLowerCase()]) swDisplay = knMap[m[1].toLowerCase()] + m[2];
      }
      const isBlank = !ly || ly === '_' || ly === '__';
      chips.push(`<span class="pair-chip"><span class="ps">${escapeHtml(swDisplay)}</span><span class="pl${isBlank ? ' empty' : ''}">${isBlank ? '·' : escapeHtml(ly)}</span></span>`);
    }

    let warn = '';
    if (lyTokens.length > countedSwaras) {
      warn = t('unmatchedLyrics', { n: lyTokens.length - countedSwaras });
    } else if (lyTokens.length > 0 && lyTokens.length < countedSwaras) {
      warn = t('missingLyrics', { n: countedSwaras - lyTokens.length });
    }
    return { html: chips.join(''), warn };
  }

  function renderEasyCards() {
    const container = $('easyCards');
    if (!easyDoc) return;
    const isKnScript = (easyDoc.language || '').toLowerCase() === 'kannada';

    container.innerHTML = easyDoc.blocks.map((block, idx) => {
      if (block.type === 'heading') {
        return `
          <div class="easy-card card-heading" data-block-index="${idx}">
            <div class="card-head">
              <span class="card-tag">${escapeHtml(t('sectionLabel'))}</span>
              <input class="heading-input" type="text" data-field="heading" value="${escapeHtml(block.text)}" placeholder="${escapeHtml(t('sectionPlaceholder'))}">
              <div class="card-actions">
                <button class="btn-icon" type="button" data-card-action="up" title="${escapeHtml(t('moveUp'))}" ${idx === 0 ? 'disabled' : ''}><svg><use href="#i-up"/></svg></button>
                <button class="btn-icon" type="button" data-card-action="down" title="${escapeHtml(t('moveDown'))}" ${idx === easyDoc.blocks.length - 1 ? 'disabled' : ''}><svg><use href="#i-down"/></svg></button>
                <button class="btn-icon del" type="button" data-card-action="delete" title="${escapeHtml(t('delete'))}"><svg><use href="#i-trash"/></svg></button>
              </div>
            </div>
          </div>`;
      }

      if (block.type === 'raw') {
        return `
          <div class="easy-card card-raw" data-block-index="${idx}">
            <div class="card-head">
              <span class="card-tag">${escapeHtml(t('advancedDirective'))}</span>
              <input class="raw-inline-input" type="text" data-field="raw" value="${escapeHtml(block.text)}">
              <div class="card-actions">
                <button class="btn-icon del" type="button" data-card-action="delete" title="${escapeHtml(t('delete'))}"><svg><use href="#i-trash"/></svg></button>
              </div>
            </div>
          </div>`;
      }

      // Phrase card (S: + L: rows)
      const beat = renderBeatBadge(block.swaras);
      const primaryLyric = block.lyrics[0] || '';
      const pair = buildPairPreviewHtml(block.swaras, primaryLyric);
      const showPairs = idx === activePhraseIndex && pair.html;

      const lyricRowsHtml = block.lyrics.map((ly, lIdx) => `
        <div class="card-field-row">
          <span class="card-field-label ly">${escapeHtml(t('lyricLabel'))}${block.lyrics.length > 1 ? ` ${lIdx + 1}` : ''}</span>
          <input class="lyric-input" type="text" data-field="lyric" data-lyric-index="${lIdx}" value="${escapeHtml(ly)}" placeholder="${escapeHtml(isKnScript ? t('lyricPlaceholderKn') : t('lyricPlaceholder'))}">
        </div>
      `).join('');

      return `
        <div class="easy-card card-phrase" data-block-index="${idx}">
          <div class="card-head">
            <input class="sangati-input" type="text" data-field="label" value="${escapeHtml(block.label || '')}" placeholder="${escapeHtml(t('marginLabelPlaceholder'))}" title="Sangati / margin label">
            <span class="${beat.cls}" data-beat-badge title="${escapeHtml(beat.title)}">${escapeHtml(beat.text)}</span>
            <div class="card-actions">
              <button class="btn-icon play-mini" type="button" data-card-action="play-phrase" title="${escapeHtml(t('playPhrase'))}"><svg><use href="#i-play"/></svg></button>
              <button class="btn-icon" type="button" data-card-action="up" title="${escapeHtml(t('moveUp'))}" ${idx === 0 ? 'disabled' : ''}><svg><use href="#i-up"/></svg></button>
              <button class="btn-icon" type="button" data-card-action="down" title="${escapeHtml(t('moveDown'))}" ${idx === easyDoc.blocks.length - 1 ? 'disabled' : ''}><svg><use href="#i-down"/></svg></button>
              <button class="btn-icon" type="button" data-card-action="duplicate" title="${escapeHtml(t('duplicate'))}"><svg><use href="#i-copy"/></svg></button>
              <button class="btn-icon del" type="button" data-card-action="delete" title="${escapeHtml(t('delete'))}"><svg><use href="#i-trash"/></svg></button>
            </div>
          </div>
          <div class="card-field-row">
            <span class="card-field-label sw">${escapeHtml(t('swaraLabel'))}</span>
            <input class="swara-input" type="text" data-field="swaras" value="${escapeHtml(block.swaras)}" placeholder="${escapeHtml(t('swaraPlaceholder'))}">
          </div>
          ${lyricRowsHtml}
          <div class="pair-strip" data-pair-strip ${showPairs ? '' : 'hidden'}>${pair.html}</div>
          <div class="card-foot">
            <button class="btn-tiny-link" type="button" data-card-action="add-lyric">${escapeHtml(t('addLyricRow'))}</button>
            <span class="pair-warn" data-pair-warn>${escapeHtml(pair.warn)}</span>
          </div>
        </div>`;
    }).join('');
  }

  function updateCardLiveFeedback(cardEl, idx) {
    const block = easyDoc?.blocks[idx];
    if (!block || block.type !== 'phrase') return;
    const beat = renderBeatBadge(block.swaras);
    const badge = cardEl.querySelector('[data-beat-badge]');
    if (badge) {
      badge.className = beat.cls;
      badge.textContent = beat.text;
      badge.title = beat.title;
    }
    const pair = buildPairPreviewHtml(block.swaras, block.lyrics[0] || '');
    const strip = cardEl.querySelector('[data-pair-strip]');
    if (strip) {
      strip.innerHTML = pair.html;
      strip.hidden = !pair.html;
    }
    const warnEl = cardEl.querySelector('[data-pair-warn]');
    if (warnEl) warnEl.textContent = pair.warn;
  }

  // ================= KEYPAD INSERTION =================
  function getActiveSwaraTarget() {
    if (mode === 'text') return editor;
    if (lastFocusedInput && document.body.contains(lastFocusedInput)) {
      if (lastFocusedInput.classList.contains('swara-input')) return lastFocusedInput;
      const card = lastFocusedInput.closest('.easy-card');
      const cardSwara = card?.querySelector('.swara-input');
      if (cardSwara) return cardSwara;
    }
    const activeCardSwara = $('easyCards').querySelector(`[data-block-index="${activePhraseIndex}"] .swara-input`);
    if (activeCardSwara) return activeCardSwara;
    const firstSwara = $('easyCards').querySelector('.swara-input');
    return firstSwara || editor;
  }

  function applyKeypadButton(btn) {
    const target = getActiveSwaraTarget();
    if (!target) return;
    target.focus();
    const start = target.selectionStart ?? target.value.length;
    const end = target.selectionEnd ?? target.value.length;

    if (btn.dataset.insert) {
      target.setRangeText(btn.dataset.insert, start, end, 'end');
    } else if (btn.dataset.suffix) {
      // Attach modifier directly to previous swara (strip trailing single space first if any)
      let pos = start;
      const before = target.value.slice(0, pos);
      const trailingSpace = /[srgmpdnai'`*~\^/\\-]\s$/.test(before);
      if (trailingSpace && start === end) {
        target.setRangeText(btn.dataset.suffix + ' ', pos - 1, pos, 'end');
      } else {
        target.setRangeText(btn.dataset.suffix, start, end, 'end');
      }
    } else if (btn.dataset.wrap) {
      const selected = target.value.slice(start, end).trim();
      if (selected) {
        target.setRangeText(`( ${selected} ) `, start, end, 'end');
      } else {
        target.setRangeText('(  ) ', start, end, 'select');
        target.setSelectionRange(start + 2, start + 2);
      }
    } else if (btn.dataset.action === 'lengthen') {
      // Turn preceding short swara s/r/g/m/p/d/n into sa/ri/ga/ma/pa/da/ni
      const before = target.value.slice(0, start);
      const m = /(^|\s)([srgmpdn])(['`*~\^/\\-]*)(\s*)$/i.exec(before);
      if (m) {
        const longMap = { s: 'sa', r: 'ri', g: 'ga', m: 'ma', p: 'pa', d: 'da', n: 'ni' };
        const rep = m[1] + longMap[m[2].toLowerCase()] + m[3] + m[4];
        target.setRangeText(rep, start - m[0].length, start, 'end');
      }
    }
    target.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // ================= RENDERING & VALIDATION =================
  function setRenderStatus(message, type = 'ok') {
    const status = $('renderStatus');
    status.classList.toggle('error', type === 'error');
    status.classList.toggle('busy', type === 'busy');
    status.lastElementChild.textContent = message;
  }

  function showError(message, line = -1, focus = false) {
    currentErrorLine = Number.isInteger(line) ? line : -1;
    $('errorText').textContent = currentErrorLine > 0 ? `${t('linePrefix', { n: currentErrorLine })}: ${message}` : message;
    $('errorBanner').hidden = false;
    $('goToErrorButton').hidden = currentErrorLine <= 0;
    setRenderStatus(t('statusError'), 'error');
    if (focus) goToErrorLine();
  }

  function hideError() {
    currentErrorLine = -1;
    $('errorBanner').hidden = true;
  }

  function lineOffset(line) {
    const lines = editor.value.split('\n');
    let offset = 0;
    for (let i = 0; i < Math.max(0, line - 1) && i < lines.length; i++) offset += lines[i].length + 1;
    return { start: offset, end: offset + (lines[line - 1] || '').length };
  }

  function goToErrorLine() {
    if (currentErrorLine <= 0) return;
    if (mode !== 'text') setMode('text');
    const { start, end } = lineOffset(currentErrorLine);
    editor.focus();
    editor.setSelectionRange(start, end);
    updateCursorPosition();
  }

  function sanitizeRendered(root) {
    root.querySelectorAll('script, iframe, object, embed').forEach((node) => node.remove());
    root.querySelectorAll('*').forEach((node) => {
      for (const attr of Array.from(node.attributes)) {
        if (/^on/i.test(attr.name)) node.removeAttribute(attr.name);
        if ((attr.name === 'href' || attr.name === 'src') && /^\s*javascript:/i.test(attr.value)) node.removeAttribute(attr.name);
      }
    });
  }

  function renderSource({ focusError = false } = {}) {
    clearTimeout(previewTimer);
    stopPlayback();
    const source = editor.value.trim();
    if (!source) {
      if (focusError) showError('Nothing specified. Add a Tala and some notation first.');
      else {
        workspace.replaceChildren();
        currentSong = null;
        currentView = null;
        setRenderStatus(t('statusEmpty'));
        hideError();
      }
      return false;
    }

    const normalizedSource = Music.normalizeSourceForRender(source);
    let result;
    try {
      result = Song.prototype.fromRawText(normalizedSource, true);
    } catch (error) {
      console.error(error);
      showError(error.message || 'The notation parser failed.', -1, focusError);
      return false;
    }
    if (!result || !result.fResult) {
      showError(result?.fFailureReason || 'Invalid notation.', result?.fLine ?? -1, focusError);
      return false;
    }

    try {
      prepareLinkedAudio(result.fResult);
      workspace.replaceChildren();
      Utils.clearIdStore();
      currentSong = result.fResult;

      if (sheetStyle === 'classic') {
        currentView = new SongView(currentSong, 1, false, currentSong.getSpeedMarksPreference());
        currentView.setInteractive(false);
        currentView.render(workspace);
      } else {
        currentView = null;
        Engraver.renderEngravedSong(currentSong, workspace, {
          style: sheetStyle,
          onNoteClick: (eventIdx) => {
            if (eventIdx >= 0) playFromEventIndex(eventIdx);
          }
        });
      }

      sanitizeRendered(workspace);
      linkedAudioManager?.attach();
      lastGoodSource = source;
      hideError();

      const pages = workspace.querySelectorAll('.Page').length;
      const unit = pages === 1 ? t('pageSingular') : t('pagePlural');
      setRenderStatus(t('statusPages', { n: pages, unit }));
      const songTitle = titleFromSource(source);
      $('activeSongLabel').textContent = songTitle;
      document.title = `${songTitle} · ${t('appName')}`;
      return true;
    } catch (error) {
      console.error(error);
      showError(`Renderer error: ${error.message || error}`, -1, focusError);
      return false;
    }
  }

  function ensureRendered() {
    if (currentSong && lastGoodSource === editor.value.trim()) return true;
    return renderSource({ focusError: true });
  }

  function updateEditorMeta() {
    const lines = editor.value.split('\n');
    $('lineNumbers').textContent = lines.map((_, index) => index + 1).join('\n');
    $('sourceStats').textContent = t('linesUnit', { n: lines.length });
    updateCursorPosition();
  }

  function updateCursorPosition() {
    const before = editor.value.slice(0, editor.selectionStart);
    const rows = before.split('\n');
    $('cursorPosition').textContent = t('cursorFmt', { l: rows.length, c: rows[rows.length - 1].length + 1 });
  }

  // ================= STORAGE & LOCAL MULTI-SONG LIBRARY =================
  function saveDraft() {
    clearTimeout(saveTimer);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        source: editor.value,
        file: currentFile,
        live: $('livePreviewInput').checked,
        raga: currentRaga,
        sheetStyle,
        savedAt: Date.now()
      }));
      $('saveState').textContent = t('savedLocally');
      $('saveState').classList.remove('dirty');
    } catch (_) {
      $('saveState').textContent = t('sessionOnly');
    }
  }

  function scheduleSave() {
    $('saveState').textContent = t('saving');
    $('saveState').classList.add('dirty');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveDraft, 320);
  }

  function getSavedSongs() {
    try {
      const list = JSON.parse(localStorage.getItem(LIBRARY_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (_) { return []; }
  }

  function setSavedSongs(list) {
    try { localStorage.setItem(LIBRARY_KEY, JSON.stringify(list)); } catch (_) {}
  }

  function saveCurrentToLibrary() {
    const title = titleFromSource(editor.value);
    const list = getSavedSongs();
    const id = `song-${Date.now()}`;
    list.unshift({
      id,
      title,
      file: currentFile,
      raga: currentRaga,
      style: sheetStyle,
      source: editor.value,
      updatedAt: Date.now()
    });
    setSavedSongs(list.slice(0, 50));
    libTab = 'saved';
    document.querySelectorAll('[data-lib-tab]').forEach((b) => b.classList.toggle('active', b.dataset.libTab === 'saved'));
    renderLibrary();
    showToast(t('toasts.savedToLibrary', { name: title }));
  }

  function renderLibrary() {
    const box = $('libraryContent');
    if (libTab === 'templates') {
      box.innerHTML = TEMPLATES.map((tpl) => `
        <div class="lib-card">
          <div class="lib-card-info">
            <strong>${escapeHtml(tpl.title[uiLang] || tpl.title.en)}</strong>
            <small>${escapeHtml(tpl.meta[uiLang] || tpl.meta.en)}</small>
          </div>
          <div class="lib-card-actions">
            <button class="btn-outline sm" type="button" data-open-template="${tpl.id}">${escapeHtml(t('openTemplate'))}</button>
          </div>
        </div>
      `).join('');
      return;
    }

    const saved = getSavedSongs();
    if (!saved.length) {
      box.innerHTML = `<div class="lib-empty">${escapeHtml(t('noSavedSongs'))}</div>`;
      return;
    }
    box.innerHTML = saved.map((song) => {
      const dateStr = new Date(song.updatedAt || Date.now()).toLocaleDateString();
      return `
        <div class="lib-card">
          <div class="lib-card-info">
            <strong>${escapeHtml(song.title || song.file)}</strong>
            <small>${escapeHtml(song.file)} · ${escapeHtml(dateStr)}</small>
          </div>
          <div class="lib-card-actions">
            <button class="btn-outline sm" type="button" data-open-saved="${song.id}">${escapeHtml(t('openTemplate'))}</button>
            <button class="btn-icon sm del" type="button" data-delete-saved="${song.id}" title="${escapeHtml(t('delete'))}"><svg><use href="#i-trash"/></svg></button>
          </div>
        </div>
      `;
    }).join('');
  }

  function onEditorInput() {
    updateEditorMeta();
    pushHistory(editor.value);
    if (!syncingFromEasy && mode === 'easy') syncEasyFromSource();
    scheduleSave();
    clearTimeout(previewTimer);
    if ($('livePreviewInput').checked) {
      setRenderStatus(t('statusEditing'), 'busy');
      previewTimer = setTimeout(() => renderSource(), 450);
    } else {
      setRenderStatus(t('statusPending'), 'busy');
    }
  }

  function loadSource(source, fileName, opts = {}) {
    editor.value = source;
    currentFile = safeFileName(fileName || 'notation.cmnt.txt');
    $('fileName').textContent = currentFile;
    if (opts.raga && opts.raga in Music.RAGA_SCALES) {
      currentRaga = opts.raga;
      $('ragaSelect').value = currentRaga;
    }
    if (opts.style && ['book', 'grid', 'classic'].includes(opts.style)) {
      sheetStyle = opts.style;
      document.querySelectorAll('[data-sheet-style]').forEach((b) => b.classList.toggle('active', b.dataset.sheetStyle === sheetStyle));
    }
    undoStack = [source];
    redoStack = [];
    updateHistoryButtons();
    syncEasyFromSource();
    updateEditorMeta();
    saveDraft();
    renderSource();
    setTimeout(fitPreviewIfNeeded, 30);
  }

  // ================= FILE OPEN / SAVE / NEW / EXPORT =================
  function downloadBlob(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function saveSource() {
    saveDraft();
    downloadBlob(new Blob([editor.value], { type: 'text/plain;charset=utf-8' }), sourceFileName());
    showToast(t('toasts.savedFile', { name: sourceFileName() }));
  }

  async function openSourceFile(file) {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast(t('toasts.fileTooBig'));
      return;
    }
    try {
      let source = await file.text();
      if (/^\s*<\?xml|^\s*<song\b/i.test(source)) {
        const documentXml = new DOMParser().parseFromString(source, 'application/xml');
        const raw = documentXml.documentElement.getAttribute('raw');
        if (!raw) throw new Error('This legacy XML has no embedded raw source. Please open the original .cmnt.txt file.');
        source = raw;
      }
      loadSource(source.replace(/^\uFEFF/, ''), file.name);
      showToast(t('toasts.openedFile', { name: file.name }));
    } catch (error) {
      showToast(error.message || t('toasts.openFailed'));
    }
  }

  function createNewSong() {
    const title = $('newTitle').value.trim() || t('newTitleDefault');
    const lang = $('newLanguage').value;
    const isKn = lang === 'kannada';
    const lines = [
      `Layout: ${$('newLayout').value},${$('newWidth').value}`,
      `Tala: ${$('newTala').value}`,
      `DefaultSpeed: ${$('newSpeed').value}`,
      `SpeedMarks: ${$('newSpeedMarks').value}`,
      `Orientation: ${$('newOrientation').value}`,
      `Heading: "${title.replace(/"/g, '')}",bold,center,${$('newFontSize').value}`,
      `Language: ${lang}`
    ];
    if ($('newIncludeExample').checked) {
      const talaVal = $('newTala').value;
      const speedVal = Number($('newSpeed').value) || 0;
      const info = Music.getTalaInfo(talaVal);
      const scaleSw = ['s', 'r', 'g', 'm', 'p', 'd', 'n', "s'", "r'", "g'", "m'", "p'", "d'", "n'", "s'", "s'"];
      const scaleEn = ['Sa', 'Ri', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'Sā', 'Ri', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'Sā', 'Sā'];
      const scaleKn = ['ಸ', 'ರಿ', 'ಗ', 'ಮ', 'ಪ', 'ದ', 'ನಿ', 'ಸಾ', 'ರಿ', 'ಗ', 'ಮ', 'ಪ', 'ದ', 'ನಿ', 'ಸಾ', 'ಸಾ'];
      const mult = speedVal === 0 ? 1 : (speedVal === 1 ? 2 : 4);
      const totalTokens = Math.min(16, Math.max(4, (info.beats || 8) * (speedVal === 2 ? 2 : mult)));
      const swRow = Array.from({ length: totalTokens }, (_, k) => scaleSw[k % 8]).join(' ');
      const lyRow = Array.from({ length: totalTokens }, (_, k) => (isKn ? scaleKn : scaleEn)[k % 8]).join(' ');
      if (isKn) {
        lines.push('Heading: "ಪಲ್ಲವಿ",bold,center,15', `S: ${swRow}`, `L: ${lyRow}`);
      } else {
        lines.push('Heading: "Pallavi",bold,center,15', `S: ${swRow}`, `L: ${lyRow}`);
      }
    } else {
      lines.push('S: ');
    }
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'untitled';
    loadSource(lines.join('\n'), `${slug}.cmnt.txt`);
    $('newDialog').close();
    showToast(t('toasts.created'));
  }

  function setZoom(value) {
    zoom = Math.min(1.45, Math.max(0.45, value));
    previewCanvas.style.setProperty('--preview-zoom', zoom);
    $('zoomValue').textContent = `${Math.round(zoom * 100)}%`;
  }

  function fitPreview() {
    const page = workspace.querySelector('.Page');
    if (!page) return setZoom(0.9);
    const available = previewScroll.clientWidth - 48;
    const pageW = page.offsetWidth || 820;
    if (available > 120 && pageW > 0) setZoom(Math.min(1.08, available / pageW));
  }

  function fitPreviewIfNeeded() {
    const page = workspace.querySelector('.Page');
    if (!page) return;
    const available = previewScroll.clientWidth - 48;
    const pageW = page.offsetWidth || 820;
    if (available > 120 && pageW > 0) {
      setZoom(Math.min(1.02, Math.max(0.55, available / pageW)));
    }
  }

  // ================= ASSIST / GUIDE =================
  function getAssistItems(tab) {
    const dict = I18N[uiLang] || I18N.en;
    if (tab === 'directives') return dict.assistDirectives;
    if (tab === 'swaras') return dict.assistSwaras;
    if (tab === 'examples') return dict.assistExamples;
    return dict.kannadaGuide;
  }

  function insertAtCursor(text, item = {}) {
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const next = editor.value;
    if (item.example) {
      const prefix = start > 0 && next[start - 1] !== '\n' ? '\n' : '';
      editor.setRangeText(prefix + text + '\n', start, end, 'end');
    } else if (!item.token) {
      const key = text.split(':')[0].toLowerCase();
      const lineStart = next.lastIndexOf('\n', start - 1) + 1;
      const lineEndIndex = next.indexOf('\n', start);
      const lineEnd = lineEndIndex < 0 ? next.length : lineEndIndex;
      const line = next.slice(lineStart, lineEnd);
      const existingKey = line.split(':')[0].trim().toLowerCase();
      if (line.includes(':') && existingKey === key) {
        editor.setRangeText(text, lineStart, lineEnd, 'end');
      } else {
        const prefix = lineStart > 0 && next[lineStart - 1] !== '\n' ? '\n' : '';
        editor.setRangeText(prefix + text + '\n', lineStart, lineStart, 'end');
      }
    } else {
      editor.setRangeText(text, start, end, 'end');
    }
    syncEasyFromSource();
    editor.focus();
    onEditorInput();
  }

  function renderAssist() {
    const query = $('assistSearch').value.trim().toLowerCase();
    const list = getAssistItems(assistTab);
    const items = list.filter((item) => `${item.code} ${item.description}`.toLowerCase().includes(query));
    $('assistContent').innerHTML = items.length ? items.map((item) => {
      const index = list.indexOf(item);
      return `<button class="assist-item" type="button" data-assist-index="${index}"><code>${escapeHtml(item.code)}</code><span>${escapeHtml(item.description)}</span></button>`;
    }).join('') : `<p class="assist-empty">${escapeHtml(t('assistEmpty'))}</p>`;
  }

  function openAssist() {
    assistSelection = { start: editor.selectionStart, end: editor.selectionEnd };
    renderAssist();
    $('assistDialog').showModal();
    $('assistSearch').focus();
  }

  const COMPLETIONS = {
    t: 'Tala: ', ta: 'Tala: ', tal: 'Tala: ', h: 'Heading: ', he: 'Heading: ',
    s: 'S: ', l: 'L: ', la: 'Language: ', lan: 'Language: ',
    sp: 'SpeedMarks: ', ds: 'DefaultSpeed: ', o: 'Orientation: ', or: 'Orientation: ',
    pe: 'PhraseEnds: ', g: 'Gati: ', a: 'Audio: ', sb: 'SongBreak'
  };

  function handleEditorKeydown(event) {
    if (event.key === 'Tab') {
      event.preventDefault();
      if (event.shiftKey || event.ctrlKey) {
        editor.setRangeText('\t', editor.selectionStart, editor.selectionEnd, 'end');
      } else {
        const caret = editor.selectionStart;
        const before = editor.value.slice(0, caret);
        const match = /([A-Za-z]+)$/.exec(before);
        const replacement = match && COMPLETIONS[match[1].toLowerCase()];
        if (replacement) editor.setRangeText(replacement, caret - match[1].length, caret, 'end');
        else editor.setRangeText('  ', editor.selectionStart, editor.selectionEnd, 'end');
      }
      onEditorInput();
    }
  }

  // ================= LINKED AUDIO =================
  function prepareLinkedAudio(song) {
    linkedAudioManager?.clear();
    $('linkedAudio').pause();
    if (localAudioObjectUrl) {
      URL.revokeObjectURL(localAudioObjectUrl);
      localAudioObjectUrl = null;
    }
    if (song.hasAudio()) {
      $('audioPanel').hidden = false;
      $('audioUrlLabel').textContent = song.getAudio();
      $('linkedAudio').src = song.getAudio();
      linkedAudioManager = new LinkedAudioManager($('linkedAudio'));
      song.setAudioManager(linkedAudioManager);
    } else {
      $('audioPanel').hidden = true;
      $('linkedAudio').removeAttribute('src');
      $('linkedAudio').load();
      $('audioUrlLabel').textContent = '';
      linkedAudioManager = null;
    }
  }

  class LinkedAudioManager {
    constructor(audio) {
      this.audio = audio;
      this.entries = [];
      this.byView = new Map();
      this.active = [];
      this.update = this.update.bind(this);
      audio.addEventListener('timeupdate', this.update);
      audio.addEventListener('seeked', this.update);
      audio.addEventListener('ended', this.update);
    }

    addTimeIndices(view, _audioUrl, indices) {
      const entry = { view, indices: indices.slice().sort((a, b) => Math.abs(a) - Math.abs(b)) };
      this.entries.push(entry);
      this.byView.set(view, entry.indices);
    }

    attach() {
      for (const entry of this.entries) {
        const element = document.getElementById(entry.view.domid);
        if (element) {
          element.classList.add('audio-seek');
          element.title = 'Seek recording to this notation';
        }
      }
      this.update();
    }

    clear() {
      for (const element of this.active) element.classList.remove('playing');
      this.active = [];
    }

    update() {
      this.clear();
      const time = this.audio.currentTime;
      for (const entry of this.entries) {
        let activeIndex = null;
        for (const index of entry.indices) {
          if (Math.abs(index) <= time) activeIndex = index;
          else break;
        }
        if (activeIndex !== null && activeIndex >= 0) {
          const element = document.getElementById(entry.view.domid);
          if (element) {
            element.classList.add('playing');
            this.active.push(element);
          }
        }
      }
    }

    seek(view) {
      const indices = this.byView.get(view);
      if (!indices) return false;
      const index = indices.find((value) => value >= 0);
      if (index === undefined) return false;
      this.audio.currentTime = index;
      this.audio.play().catch(() => showToast(t('toasts.pressPlayAudio')));
      return true;
    }
  }

  // ================= RAGA SYNTH PLAYBACK & TAMBURA =================
  function collectSwaraEvents() {
    if (!currentSong) return [];
    const viewsByModel = new Map();
    const idMap = Utils.getIdMap();
    for (const key in idMap) {
      const item = idMap[key];
      if (item?.obj?.fModel && item.obj.domid) viewsByModel.set(item.obj.fModel, item.obj);
    }
    const events = [];
    let gati = GATI_CATUSRA;
    let offset = 0;
    let blockIdx = 0;
    for (let part = currentSong.parts(); part; part = part.next) {
      if (part.fPartType === PART_TALA && part.fParts?.length) gati = part.fParts[0].fGati;
      if (part.fPartType === PART_GATISWITCH) gati = part.getGati();
      if (part.fPartType !== PART_SONGBLOCK) continue;
      for (let notation = part.firstNotation(); notation; notation = notation.next) {
        const swara = notation.swara();
        const label = swara.getLabel();
        if (!label || label === '|' || label === '||') continue;
        const duration = swara.duration(gati);
        const units = duration.fNum / (duration.fDenom || 1);
        if (!(units > 0)) continue;
        const g = swara.getGamaka ? swara.getGamaka() : null;
        let gamakaKind = '';
        if (g && g.getShortName) {
          const sn = g.getShortName();
          if (sn.includes('~')) gamakaKind = 'kampitam';
          else if (sn.includes('/')) gamakaKind = 'up';
          else if (sn.includes('\\')) gamakaKind = 'down';
          else if (sn.includes('^')) gamakaKind = 'nokku';
        }
        events.push({
          swara,
          label,
          offset,
          units,
          blockIdx,
          gamakaKind,
          domid: viewsByModel.get(swara)?.domid || null
        });
        offset += units;
      }
      blockIdx++;
    }
    return events;
  }

  function setPlayButton(playing) {
    const btn = $('playButton');
    btn.classList.toggle('playing', playing);
    btn.querySelector('use').setAttribute('href', playing ? '#i-stop' : '#i-play');
    btn.querySelector('span').textContent = playing ? t('stop') : t('play');
  }

  function clearSynthHighlights() {
    workspace.querySelectorAll('.synth-playing').forEach((el) => el.classList.remove('playing', 'synth-playing'));
  }

  function stopPlayback() {
    if (!playback) {
      setPlayButton(false);
      return;
    }
    playback.timers.forEach(clearTimeout);
    playback.context.close().catch(() => {});
    playback = null;
    clearSynthHighlights();
    setPlayButton(false);
  }

  async function playEvents(events) {
    stopPlayback();
    if (!events.length) return showToast(t('toasts.addSwarasFirst'));
    linkedAudioManager?.clear();
    $('linkedAudio').pause();
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return showToast(t('toasts.noWebAudio'));

    const context = new AudioContextClass();
    await context.resume();
    const tempo = Math.min(180, Math.max(40, Number($('tempoInput').value) || 80));
    $('tempoInput').value = tempo;
    $('tempoRange').value = tempo;
    const secondsPerBeat = 60 / tempo;
    const sa = Number($('shrutiSelect').value) || 261.63;
    const baseOffset = events[0].offset;
    const start = context.currentTime + 0.08;
    const state = { context, timers: [] };
    playback = state;

    let totalBeats = 0;
    let totalSeconds = 0;

    for (const event of events) {
      const relOffset = event.offset - baseOffset;
      const startSec = relOffset * secondsPerBeat;
      const durSec = event.units * secondsPerBeat;
      totalBeats = Math.max(totalBeats, relOffset + event.units);
      totalSeconds = Math.max(totalSeconds, startSec + durSec);

      const freq = Music.swaraFrequency(event.label, event.swara.getOctave(), event.swara.isPause(), event.swara.isEmpty(), sa, currentRaga);
      if (freq) {
        Music.scheduleCarnaticNote(context, context.destination, freq, start + startSec, durSec, event.gamakaKind);
      }
      if (event.domid) {
        state.timers.push(setTimeout(() => {
          if (playback !== state) return;
          clearSynthHighlights();
          const el = document.getElementById(event.domid);
          if (el) {
            el.classList.add('playing', 'synth-playing');
            el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
          }
        }, Math.max(0, startSec * 1000)));
      }
    }

    // Optional Tala Metronome clicks aligned to each akshara beat
    if (metronomeOn) {
      const talaInfo = Music.getTalaInfo(easyDoc?.tala || 'Adi');
      const cycleBeats = talaInfo.beats || 8;
      const wholeBeats = Math.ceil(totalBeats);
      for (let b = 0; b < wholeBeats; b++) {
        Music.scheduleMetronomeTick(context, context.destination, start + b * secondsPerBeat, (b % cycleBeats) === 0);
      }
    }

    state.timers.push(setTimeout(() => stopPlayback(), (totalSeconds + 0.2) * 1000));
    setPlayButton(true);
  }

  async function togglePlayback() {
    if (playback) return stopPlayback();
    if (!ensureRendered()) return;
    await playEvents(collectSwaraEvents());
  }

  async function playFromEventIndex(idx) {
    if (!ensureRendered()) return;
    const all = collectSwaraEvents();
    const slice = all.slice(Math.max(0, idx));
    if (slice.length) await playEvents(slice);
  }

  async function playPhraseBlock(blockIndexInEasyDoc) {
    if (!ensureRendered()) return;
    // Map Easy Doc phrase index -> SongBlock sequential index
    let sbIndex = 0;
    for (let i = 0; i < blockIndexInEasyDoc; i++) {
      if (easyDoc.blocks[i]?.type === 'phrase') sbIndex++;
    }
    const events = collectSwaraEvents().filter((e) => e.blockIdx === sbIndex);
    if (events.length) await playEvents(events);
    else showToast(t('toasts.addSwarasFirst'));
  }

  function toggleTambura() {
    const btn = $('tamburaButton');
    const ind = $('tamburaIndicator');
    if (tambura.active) {
      tambura.stop();
      btn.setAttribute('aria-pressed', 'false');
      ind.hidden = true;
      showToast(t('toasts.tamburaOff'));
    } else {
      const sa = Number($('shrutiSelect').value) || 261.63;
      const ok = tambura.start(sa);
      if (ok) {
        btn.setAttribute('aria-pressed', 'true');
        ind.hidden = false;
        const label = $('shrutiSelect').selectedOptions[0]?.textContent || 'C4';
        showToast(t('toasts.tamburaOn', { shruti: label }));
      } else {
        showToast(t('toasts.noWebAudio'));
      }
    }
  }

  // ================= ALIGN & STANDALONE EXPORT =================
  function alignEditorSource() {
    const result = Music.alignNotation(editor.value);
    if (!result.groups) return showToast(t('toasts.nothingToAlign'));
    if (result.source === editor.value) return showToast(t('toasts.alreadyAligned'));
    editor.setRangeText(result.source, 0, editor.value.length, 'end');
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    if (mode === 'text') editor.focus();
    const unit = result.groups === 1 ? t('groupSingular') : t('groupPlural');
    showToast(t('toasts.aligned', { n: result.groups, unit }));
  }

  function embeddedExportHtml() {
    const clone = workspace.cloneNode(true);
    clone.querySelectorAll('.playing, .synth-playing, .audio-seek, .playable-note').forEach((element) => {
      element.classList.remove('playing', 'synth-playing', 'audio-seek', 'playable-note');
      element.removeAttribute('title');
    });
    clone.querySelectorAll('img').forEach((img) => {
      const name = img.getAttribute('src')?.split('/').pop();
      if (exportAssets[name]) img.src = exportAssets[name];
    });
    clone.querySelectorAll('[style]').forEach((element) => {
      let style = element.getAttribute('style');
      for (const [name, data] of Object.entries(exportAssets)) {
        style = style.split(`vendor/cmnt/assets/${name}`).join(data);
      }
      element.setAttribute('style', style);
    });
    sanitizeRendered(clone);
    const title = escapeHtml(titleFromSource(editor.value));
    return `<!doctype html>
<html lang="${uiLang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · Carnatic notation</title>
<style>
*{box-sizing:border-box}
body{margin:0;padding:28px;background:#ece8df;color:#141414;font-family:"Noto Sans Kannada","Segoe UI",Arial,sans-serif}
main{min-width:max-content}
.Page{background:#fff;color:#141414;border:1px solid #d5cfc3;margin:0 auto 28px;box-shadow:0 4px 18px rgb(0 0 0 / 10%);position:relative}
.engraved-page{width:820px;min-height:1060px;padding:40px 44px 48px}
.engraved-page.is-landscape{width:1080px;min-height:760px}
.en-page-inner{display:flex;flex-direction:column}
.en-page-number{position:absolute;bottom:16px;right:28px;font-size:11px;color:#777}
.en-break{height:18px}.swara-sub{font-size:.72em;vertical-align:-.22em;font-weight:600}.en-scale-high,.en-scale-low{position:relative;display:inline-block}.en-scale-high .en-dot-up{top:-3px;width:3.2px;height:3.2px}.en-scale-low .en-dot-down{bottom:-3px;width:3.2px;height:3.2px}
.style-book .en-heading.role-title{text-align:center;font-size:20px;font-weight:700;color:#c21d1d;margin:0 0 4px}
.style-book .en-heading.role-subtitle{text-align:center;font-size:15px;font-weight:600;color:#1c1c1c;margin:0 0 12px}
.style-book .en-heading.role-meta,.style-book .en-heading.role-scale{text-align:left;font-size:13px;color:#0b4ea2;margin:1px 0;line-height:1.5}
.style-book .en-heading.role-section{text-align:center;font-size:16px;font-weight:700;color:#c21d1d;margin:20px 0 12px}
.style-book .en-heading.role-footnote{text-align:left;font-size:13.5px;font-weight:600;color:#c21d1d;margin:12px 0 2px}
.style-book .en-block{margin-bottom:14px}
.style-book .en-avartana{display:flex;align-items:stretch;margin-bottom:12px}
.style-book .en-sangati{width:26px;flex:0 0 26px;font-size:13.5px;font-weight:700;display:flex;align-items:center}
.style-book .en-avartana-body{flex:1;display:flex;align-items:stretch;gap:8px}
.style-book .en-anga{flex:var(--anga-beats,1) 1 0;display:grid;grid-template-columns:repeat(var(--anga-beats,1),minmax(0,1fr));gap:4px;align-items:start}
.style-book .en-avartana.is-manual .en-anga{flex:0 1 auto;display:flex;flex-wrap:wrap;gap:10px}
.style-book .en-bar{flex:0 0 auto;display:flex;align-items:flex-start;padding:10px 5px 0;font-size:18px;font-weight:700}
.style-book .en-bar-double{letter-spacing:-2px;padding-left:8px}
.style-book .en-beat{display:flex;flex-direction:column;align-items:flex-start;padding:2px}
.style-book .en-swara-row{display:inline-flex;align-items:baseline;gap:2px;min-height:30px;padding:9px 0 3px;color:#0b3b8c;font-size:16px;font-weight:500}
.style-book .en-lyric-row{display:inline-flex;align-items:baseline;gap:3px;min-height:22px;color:#b81d1d;font-size:14.5px;font-weight:500;padding-top:3px}
.style-book .en-lyric.is-dot{opacity:.72}
.style-grid .en-heading.role-title{text-align:center;font-size:16.5px;font-weight:700;margin:0 0 14px}
.style-grid .en-heading.role-subtitle,.style-grid .en-heading.role-meta{font-size:12.5px;font-weight:600;margin:2px 0}
.style-grid .en-heading.role-scale{font-size:13.5px;margin:6px 0;letter-spacing:.06em}
.style-grid .en-heading.role-section{text-align:center;font-size:14px;font-weight:700;margin:22px 0 14px}
.style-grid .en-avartana{display:flex;align-items:stretch;margin-bottom:14px}
.style-grid .en-avartana-body{flex:1;display:flex;align-items:stretch}
.style-grid .en-anga{flex:var(--anga-beats,1) 1 0;display:grid;grid-template-columns:repeat(var(--anga-beats,1),minmax(0,1fr))}
.style-grid .en-beat{display:flex;flex-direction:column;justify-content:space-between;padding:5px 6px 4px;border-right:1px solid #d7c7c2}
.style-grid .en-anga .en-beat:last-child{border-right:0}
.style-grid .en-bar-single{width:1.5px;flex:0 0 1.5px;background:#c92a2a}
.style-grid .en-bar-double{width:5px;flex:0 0 5px;border-left:1.5px solid #c92a2a;border-right:1.5px solid #c92a2a}
.style-grid .en-swara-row{display:flex;justify-content:space-around;padding:8px 0 2px;font-size:14.5px;font-weight:500}
.style-grid .en-lyric-row{display:flex;justify-content:space-around;color:#1d3b91;font-size:13px;font-weight:500;padding-top:3px}
.en-speed-group{display:inline-flex;align-items:baseline;gap:1px;padding:0 1px 3px}
.en-speed-group.speed-1{border-bottom:1.7px solid currentColor}
.en-speed-group.speed-2{border-bottom:4px double currentColor}
.en-swara{position:relative;display:inline-flex;align-items:baseline;justify-content:center;padding:0 1.5px}
.en-dot{position:absolute;left:50%;width:3.8px;height:3.8px;border-radius:50%;background:currentColor;transform:translateX(-50%)}
.en-dot-up{top:-5px}.en-dot-down{bottom:-4px}
.en-gamaka{position:absolute;left:50%;top:-15px;transform:translateX(-50%)}
.en-gamaka img{height:11px;display:block}
.song{border-collapse:collapse}
details{max-width:820px;margin:28px auto;padding:14px 18px;background:#fff;border:1px solid #ccc;border-radius:8px}
summary{cursor:pointer;font-weight:700}
pre{white-space:pre-wrap;font:13px/1.6 monospace}
@media print{@page{margin:0}body{padding:0;background:#fff}.Page{border:0;box-shadow:none;margin:0 auto;break-after:page}details{display:none}}
</style></head><body><main>${clone.innerHTML}</main>
<details><summary>Editable CMNT source</summary><pre>${escapeHtml(editor.value)}</pre></details>
</body></html>`;
  }

  function exportStandalone() {
    if (!ensureRendered()) return;
    const name = sourceFileName().replace(/\.(?:cmnt\.txt|cmnt|txt)$/i, '') + '.html';
    downloadBlob(new Blob([embeddedExportHtml()], { type: 'text/html;charset=utf-8' }), name);
    $('exportMenu').open = false;
    showToast(t('toasts.exported', { name }));
  }

  function printNotation() {
    if (!ensureRendered()) return;
    stopPlayback();
    $('exportMenu').open = false;
    window.print();
  }

  function applyTheme(theme) {
    document.body.dataset.theme = theme === 'dark' ? 'dark' : 'light';
    try { localStorage.setItem(THEME_KEY, document.body.dataset.theme); } catch (_) {}
  }

  // ================= EVENT BINDING =================
  function bindEvents() {
    // Raw editor events
    editor.addEventListener('input', onEditorInput);
    editor.addEventListener('keydown', handleEditorKeydown);
    editor.addEventListener('scroll', () => { $('lineNumbers').scrollTop = editor.scrollTop; });
    editor.addEventListener('focus', () => { lastFocusedInput = editor; });
    ['click', 'keyup', 'select'].forEach((ev) => editor.addEventListener(ev, updateCursorPosition));

    // Mode & Language & Sheet Style switches
    document.querySelectorAll('[data-mode-btn]').forEach((btn) => {
      btn.addEventListener('click', () => setMode(btn.dataset.modeBtn));
    });
    document.querySelectorAll('[data-ui-lang]').forEach((btn) => {
      btn.addEventListener('click', () => applyUiLanguage(btn.dataset.uiLang, true));
    });
    document.querySelectorAll('[data-sheet-style]').forEach((btn) => {
      btn.addEventListener('click', () => setSheetStyle(btn.dataset.sheetStyle));
    });

    // Quick score script switch on preview bar
    $('scoreScriptQuick').addEventListener('change', () => {
      const lang = $('scoreScriptQuick').value;
      if (easyDoc) {
        easyDoc.language = lang;
        easyDoc.hasLanguage = true;
        $('easyLanguage').value = lang;
        commitEasyToSource(true);
        renderEasyCards();
      }
    });

    // Easy Mode Song Setup Controls
    $('easyTitle').addEventListener('input', () => {
      if (!easyDoc) return;
      easyDoc.title = $('easyTitle').value;
      easyDoc.hasTitleHeading = Boolean(easyDoc.title.trim());
      commitEasyToSource(false);
    });
    $('easyTala').addEventListener('change', () => {
      if (!easyDoc) return;
      easyDoc.tala = $('easyTala').value;
      commitEasyToSource(true);
      renderEasyCards();
    });
    $('easySpeed').addEventListener('change', () => {
      if (!easyDoc) return;
      easyDoc.defaultSpeed = Number($('easySpeed').value);
      easyDoc.hasDefaultSpeed = true;
      commitEasyToSource(true);
      renderEasyCards();
    });
    $('easyLanguage').addEventListener('change', () => {
      if (!easyDoc) return;
      easyDoc.language = $('easyLanguage').value;
      easyDoc.hasLanguage = true;
      $('scoreScriptQuick').value = easyDoc.language;
      commitEasyToSource(true);
      renderEasyCards();
    });
    $('easyLayout').addEventListener('change', () => {
      if (!easyDoc) return;
      easyDoc.layout = $('easyLayout').value;
      easyDoc.hasLayout = true;
      commitEasyToSource(true);
    });
    $('easyWidth').addEventListener('change', () => {
      if (!easyDoc) return;
      easyDoc.width = $('easyWidth').value;
      easyDoc.hasLayout = true;
      commitEasyToSource(true);
    });
    $('easyOrientation').addEventListener('change', () => {
      if (!easyDoc) return;
      easyDoc.orientation = $('easyOrientation').value;
      easyDoc.hasOrientation = true;
      commitEasyToSource(true);
    });
    $('easySpeedMarks').addEventListener('change', () => {
      if (!easyDoc) return;
      easyDoc.speedMarks = $('easySpeedMarks').value;
      easyDoc.hasSpeedMarks = true;
      commitEasyToSource(true);
    });
    $('toggleMoreSettings').addEventListener('click', () => {
      const row = $('moreSettingsRow');
      const open = row.hidden;
      row.hidden = !open;
      $('toggleMoreSettings').setAttribute('aria-expanded', String(open));
      $('toggleMoreSettings').textContent = open ? t('lessSettings') : t('moreSettings');
    });

    // Easy Mode Cards delegation
    const easyCards = $('easyCards');
    easyCards.addEventListener('focusin', (event) => {
      const input = event.target.closest('input');
      if (input) lastFocusedInput = input;
      const card = event.target.closest('.easy-card');
      if (card) {
        const idx = Number(card.dataset.blockIndex);
        if (idx !== activePhraseIndex) {
          activePhraseIndex = idx;
          easyCards.querySelectorAll('[data-pair-strip]').forEach((s) => { s.hidden = true; });
          const strip = card.querySelector('[data-pair-strip]');
          if (strip && strip.innerHTML) strip.hidden = false;
        }
      }
    });

    easyCards.addEventListener('input', (event) => {
      const card = event.target.closest('.easy-card');
      if (!card || !easyDoc) return;
      const idx = Number(card.dataset.blockIndex);
      const block = easyDoc.blocks[idx];
      if (!block) return;

      const field = event.target.dataset.field;
      if (field === 'heading') block.text = event.target.value;
      else if (field === 'raw') block.text = event.target.value;
      else if (field === 'label') block.label = event.target.value;
      else if (field === 'swaras') block.swaras = event.target.value;
      else if (field === 'lyric') block.lyrics[Number(event.target.dataset.lyricIndex) || 0] = event.target.value;

      updateCardLiveFeedback(card, idx);
      commitEasyToSource(false);
    });

    easyCards.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-card-action]');
      if (!btn || !easyDoc) return;
      const card = btn.closest('.easy-card');
      const idx = Number(card.dataset.blockIndex);
      const action = btn.dataset.cardAction;

      if (action === 'up' && idx > 0) {
        [easyDoc.blocks[idx - 1], easyDoc.blocks[idx]] = [easyDoc.blocks[idx], easyDoc.blocks[idx - 1]];
        activePhraseIndex = idx - 1;
        renderEasyCards();
        commitEasyToSource(true);
      } else if (action === 'down' && idx < easyDoc.blocks.length - 1) {
        [easyDoc.blocks[idx], easyDoc.blocks[idx + 1]] = [easyDoc.blocks[idx + 1], easyDoc.blocks[idx]];
        activePhraseIndex = idx + 1;
        renderEasyCards();
        commitEasyToSource(true);
      } else if (action === 'duplicate') {
        const clone = JSON.parse(JSON.stringify(easyDoc.blocks[idx]));
        easyDoc.blocks.splice(idx + 1, 0, clone);
        activePhraseIndex = idx + 1;
        renderEasyCards();
        commitEasyToSource(true);
      } else if (action === 'delete') {
        easyDoc.blocks.splice(idx, 1);
        renderEasyCards();
        commitEasyToSource(true);
      } else if (action === 'add-lyric') {
        easyDoc.blocks[idx].lyrics.push('');
        renderEasyCards();
        const inputs = $('easyCards').querySelectorAll(`[data-block-index="${idx}"] .lyric-input`);
        inputs[inputs.length - 1]?.focus();
      } else if (action === 'play-phrase') {
        playPhraseBlock(idx).catch((err) => { console.error(err); stopPlayback(); });
      }
    });

    // Add Phrase / Add Section / Add Arohana buttons
    $('addPhraseBtn').addEventListener('click', () => {
      if (!easyDoc) return;
      easyDoc.blocks.push({ type: 'phrase', label: '', swaras: '', lyrics: [''], extras: [] });
      activePhraseIndex = easyDoc.blocks.length - 1;
      renderEasyCards();
      commitEasyToSource(false);
      const swInput = $('easyCards').querySelector(`[data-block-index="${activePhraseIndex}"] .swara-input`);
      swInput?.focus();
      swInput?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    $('addSectionBtn').addEventListener('click', () => {
      if (!easyDoc) return;
      const presets = t('sectionPresets');
      const existing = easyDoc.blocks.filter((b) => b.type === 'heading' && !/^(arohana|avarohana|ārōhaṇam|avarōhaṇam|ಆರೋಹಣ|ಅವರೋಹಣ|composer|r[aā]gam?|t[aā]lam?)/i.test(b.text || '')).length;
      const nextLabel = Array.isArray(presets) ? (presets[existing % presets.length] || presets[0]) : 'Pallavi';
      easyDoc.blocks.push({ type: 'heading', text: nextLabel, attrs: 'bold,center,15' });
      renderEasyCards();
      commitEasyToSource(true);
      const hInput = $('easyCards').querySelector(`[data-block-index="${easyDoc.blocks.length - 1}"] .heading-input`);
      hInput?.select();
    });

    $('addArohanaBtn').addEventListener('click', () => {
      if (!easyDoc) return;
      const isKn = (easyDoc.language === 'kannada') || uiLang === 'kn';
      easyDoc.blocks.unshift(
        { type: 'heading', text: isKn ? "ಆರೋಹಣ: ಸ ರಿ2 ಗ3 ಮ1 ಪ ದ2 ನಿ3 ಸ'" : "Arohana: s r2 g3 m1 p d2 n3 s'", attrs: 'left,11' },
        { type: 'heading', text: isKn ? "ಅವರೋಹಣ: ಸ' ನಿ3 ದ2 ಪ ಮ1 ಗ3 ರಿ2 ಸ" : "Avarohana: s' n3 d2 p m1 g3 r2 s", attrs: 'left,11' }
      );
      easyDoc.languageIndex = (Number(easyDoc.languageIndex) || 0) + 2;
      renderEasyCards();
      commitEasyToSource(true);
    });

    // Keypad events
    $('swaraKeypad').addEventListener('mousedown', (e) => {
      // Prevent stealing focus before insertion
      if (e.target.closest('button')) e.preventDefault();
    });
    $('swaraKeypad').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (btn) applyKeypadButton(btn);
    });
    $('toggleKeypadBtn').addEventListener('click', () => {
      const pad = $('swaraKeypad');
      const open = pad.hidden;
      pad.hidden = !open;
      $('toggleKeypadBtn').setAttribute('aria-expanded', String(open));
    });
    $('undoButton').addEventListener('click', performUndo);
    $('redoButton').addEventListener('click', performRedo);

    // Topbar & Dialog triggers
    $('libraryButton').addEventListener('click', () => { renderLibrary(); $('libraryDialog').showModal(); });
    $('closeLibraryButton').addEventListener('click', () => $('libraryDialog').close());
    $('libSaveCopyBtn').addEventListener('click', saveCurrentToLibrary);
    $('libNewBlankBtn').addEventListener('click', () => { $('libraryDialog').close(); $('newDialog').showModal(); $('newTitle').select(); });
    $('libOpenFileBtn').addEventListener('click', () => { $('libraryDialog').close(); $('fileInput').click(); });
    document.querySelectorAll('[data-lib-tab]').forEach((btn) => btn.addEventListener('click', () => {
      libTab = btn.dataset.libTab;
      document.querySelectorAll('[data-lib-tab]').forEach((b) => b.classList.toggle('active', b === btn));
      renderLibrary();
    }));
    $('libraryContent').addEventListener('click', (event) => {
      const openTpl = event.target.closest('[data-open-template]');
      if (openTpl) {
        const tpl = TEMPLATES.find((x) => x.id === openTpl.dataset.openTemplate);
        if (tpl) {
          loadSource(tpl.source, tpl.file, { raga: tpl.raga, style: tpl.style || 'book' });
          $('libraryDialog').close();
          showToast(t('toasts.loadedSong', { name: tpl.title[uiLang] || tpl.title.en }));
        }
        return;
      }
      const openSaved = event.target.closest('[data-open-saved]');
      if (openSaved) {
        const item = getSavedSongs().find((x) => x.id === openSaved.dataset.openSaved);
        if (item) {
          loadSource(item.source, item.file, { raga: item.raga, style: item.style || 'book' });
          $('libraryDialog').close();
          showToast(t('toasts.loadedSong', { name: item.title || item.file }));
        }
        return;
      }
      const delSaved = event.target.closest('[data-delete-saved]');
      if (delSaved) {
        const list = getSavedSongs();
        const item = list.find((x) => x.id === delSaved.dataset.deleteSaved);
        if (item && window.confirm(t('deleteSongConfirm', { name: item.title || item.file }))) {
          setSavedSongs(list.filter((x) => x.id !== item.id));
          renderLibrary();
          showToast(t('toasts.deletedSong', { name: item.title || item.file }));
        }
      }
    });

    $('newButton').addEventListener('click', () => {
      $('newLanguage').value = uiLang === 'kn' ? 'kannada' : 'english';
      $('newTitle').value = t('newTitleDefault');
      $('newDialog').showModal();
      $('newTitle').select();
    });
    $('createSongButton').addEventListener('click', (event) => {
      event.preventDefault();
      if ($('newForm').reportValidity()) createNewSong();
    });
    $('openButton').addEventListener('click', () => $('fileInput').click());
    $('fileInput').addEventListener('change', async (event) => {
      await openSourceFile(event.target.files[0]);
      event.target.value = '';
    });
    $('saveButton').addEventListener('click', saveSource);
    $('exportSourceButton').addEventListener('click', () => { saveSource(); $('exportMenu').open = false; });
    $('exportHtmlButton').addEventListener('click', exportStandalone);
    $('printButton').addEventListener('click', printNotation);
    $('exportPrintButton').addEventListener('click', printNotation);
    $('updateButton').addEventListener('click', () => renderSource({ focusError: true }));
    $('livePreviewInput').addEventListener('change', () => { saveDraft(); if ($('livePreviewInput').checked) renderSource(); });
    $('goToErrorButton').addEventListener('click', goToErrorLine);
    $('dismissErrorButton').addEventListener('click', hideError);

    // Zoom
    $('zoomOutButton').addEventListener('click', () => setZoom(zoom - 0.1));
    $('zoomInButton').addEventListener('click', () => setZoom(zoom + 0.1));
    $('zoomResetButton').addEventListener('click', fitPreview);

    // Practice & Playback controls
    $('playButton').addEventListener('click', () => togglePlayback().catch((err) => {
      console.error(err);
      stopPlayback();
      showToast(t('toasts.playbackFailed'));
    }));
    $('ragaSelect').addEventListener('change', () => { currentRaga = $('ragaSelect').value; savePrefs(); });
    $('shrutiSelect').addEventListener('change', () => {
      tambura.setShruti(Number($('shrutiSelect').value));
      savePrefs();
    });
    $('tempoRange').addEventListener('input', () => { $('tempoInput').value = $('tempoRange').value; savePrefs(); });
    $('tempoInput').addEventListener('input', () => { $('tempoRange').value = $('tempoInput').value; savePrefs(); });
    $('tamburaButton').addEventListener('click', toggleTambura);
    $('metronomeButton').addEventListener('click', () => {
      metronomeOn = !metronomeOn;
      $('metronomeButton').setAttribute('aria-pressed', String(metronomeOn));
      savePrefs();
    });

    // Assist / Guide
    $('assistButton').addEventListener('click', openAssist);
    $('alignButton').addEventListener('click', alignEditorSource);
    $('closeAssistButton').addEventListener('click', () => $('assistDialog').close());
    $('assistSearch').addEventListener('input', renderAssist);
    document.querySelectorAll('[data-assist-tab]').forEach((button) => button.addEventListener('click', () => {
      assistTab = button.dataset.assistTab;
      document.querySelectorAll('[data-assist-tab]').forEach((tab) => tab.classList.toggle('active', tab === button));
      renderAssist();
    }));
    $('assistContent').addEventListener('click', (event) => {
      const button = event.target.closest('[data-assist-index]');
      if (!button) return;
      const list = getAssistItems(assistTab);
      const item = list[Number(button.dataset.assistIndex)];
      $('assistDialog').close();
      if (assistSelection) editor.setSelectionRange(assistSelection.start, assistSelection.end);
      insertAtCursor(item.code, item);
      assistSelection = null;
    });

    // About / Theme / Copy
    $('aboutButton').addEventListener('click', () => $('aboutDialog').showModal());
    $('closeAboutButton').addEventListener('click', () => $('aboutDialog').close());
    $('themeButton').addEventListener('click', () => applyTheme(document.body.dataset.theme === 'dark' ? 'light' : 'dark'));
    $('copyButton').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(editor.value); showToast(t('toasts.copied')); }
      catch (_) {
        const start = editor.selectionStart, end = editor.selectionEnd;
        editor.select(); document.execCommand('copy'); editor.setSelectionRange(start, end); showToast(t('toasts.copied'));
      }
    });

    // Linked local audio
    $('chooseAudioButton').addEventListener('click', () => $('audioFileInput').click());
    $('audioFileInput').addEventListener('change', (event) => {
      const file = event.target.files[0];
      if (!file) return;
      if (localAudioObjectUrl) URL.revokeObjectURL(localAudioObjectUrl);
      localAudioObjectUrl = URL.createObjectURL(file);
      $('linkedAudio').src = localAudioObjectUrl;
      $('audioUrlLabel').textContent = `${file.name} (local)`;
      linkedAudioManager?.update();
      showToast(t('toasts.localAudioLinked'));
      event.target.value = '';
    });
    workspace.addEventListener('click', (event) => {
      if (!linkedAudioManager) return;
      for (let node = event.target; node && node !== workspace; node = node.parentNode) {
        const view = Utils.getObjForId(node);
        if (view && linkedAudioManager.seek(view)) break;
      }
    });

    // Global keyboard shortcuts
    document.addEventListener('keydown', (event) => {
      const mod = event.ctrlKey || event.metaKey;
      if (mod && event.key.toLowerCase() === 's') { event.preventDefault(); saveSource(); }
      else if (mod && event.key.toLowerCase() === 'o') { event.preventDefault(); $('fileInput').click(); }
      else if (mod && event.key === 'Enter') { event.preventDefault(); renderSource({ focusError: true }); }
      else if (event.key === 'F1') { event.preventDefault(); openAssist(); }
    });

    // Close popovers on outside click
    document.addEventListener('click', (event) => {
      if (!$('exportMenu').contains(event.target)) $('exportMenu').open = false;
      if (!$('practiceMenu').contains(event.target)) $('practiceMenu').open = false;
    });

    // Close dialogs on backdrop click
    document.querySelectorAll('dialog').forEach((dialog) => dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
          dialog.close();
        }
      }
    }));

    // Drag and drop .cmnt.txt / .xml anywhere
    let dragDepth = 0;
    document.addEventListener('dragenter', (e) => {
      if (e.dataTransfer?.types?.includes('Files')) {
        dragDepth++;
        $('dropOverlay').hidden = false;
      }
    });
    document.addEventListener('dragover', (e) => {
      if (e.dataTransfer?.types?.includes('Files')) e.preventDefault();
    });
    document.addEventListener('dragleave', () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) $('dropOverlay').hidden = true;
    });
    document.addEventListener('drop', async (e) => {
      dragDepth = 0;
      $('dropOverlay').hidden = true;
      const file = e.dataTransfer?.files?.[0];
      if (file) {
        e.preventDefault();
        await openSourceFile(file);
      }
    });

    // Resizable splitter (Left = Composer, Right = Score)
    const splitter = $('splitter');
    splitter.addEventListener('pointerdown', (event) => {
      const grid = $('workspaceGrid');
      const leftPane = document.querySelector('.editor-pane');
      const startX = event.clientX;
      const startWidth = leftPane.getBoundingClientRect().width;
      splitter.setPointerCapture(event.pointerId);
      splitter.classList.add('dragging');
      const move = (moveEvent) => {
        const max = grid.clientWidth - 360;
        const width = Math.min(max, Math.max(360, startWidth + moveEvent.clientX - startX));
        grid.style.gridTemplateColumns = `${width}px 6px minmax(360px,1fr)`;
      };
      const up = () => {
        splitter.classList.remove('dragging');
        splitter.removeEventListener('pointermove', move);
        splitter.removeEventListener('pointerup', up);
        fitPreviewIfNeeded();
      };
      splitter.addEventListener('pointermove', move);
      splitter.addEventListener('pointerup', up);
    });
    splitter.addEventListener('dblclick', () => {
      $('workspaceGrid').style.gridTemplateColumns = '';
      fitPreviewIfNeeded();
    });
    window.addEventListener('resize', () => fitPreviewIfNeeded());
  }

  async function preloadNotationAssets() {
    await Promise.all(Object.keys(exportAssets).map((name) => new Promise((resolve) => {
      const img = new Image();
      img.onload = img.onerror = resolve;
      img.src = `vendor/cmnt/assets/${name}`;
    })));
  }

  async function init() {
    bindEvents();
    try { applyTheme(localStorage.getItem(THEME_KEY) || 'light'); } catch (_) { applyTheme('light'); }

    // Restore user prefs
    try {
      const prefs = JSON.parse(localStorage.getItem(PREFS_KEY) || 'null');
      if (prefs) {
        if (prefs.uiLang === 'kn' || prefs.uiLang === 'en') uiLang = prefs.uiLang;
        if (['easy', 'text', 'score'].includes(prefs.mode)) mode = prefs.mode;
        if (['book', 'grid', 'classic'].includes(prefs.sheetStyle)) sheetStyle = prefs.sheetStyle;
        if (prefs.raga && prefs.raga in Music.RAGA_SCALES) currentRaga = prefs.raga;
        if (prefs.tempo) { $('tempoInput').value = prefs.tempo; $('tempoRange').value = prefs.tempo; }
        if (prefs.shruti) $('shrutiSelect').value = prefs.shruti;
        if (prefs.metronome) {
          metronomeOn = true;
          $('metronomeButton').setAttribute('aria-pressed', 'true');
        }
      }
    } catch (_) {}

    Utils.fIsSafari = false;
    LookAndFeel.init(document.body, 'vendor/cmnt/assets', true);
    await preloadNotationAssets();
    GamakaManager.init(document.body);

    applyUiLanguage(uiLang, false);
    document.querySelectorAll('[data-sheet-style]').forEach((b) => b.classList.toggle('active', b.dataset.sheetStyle === sheetStyle));
    setMode(mode);

    let restored = false;
    try {
      const draft = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (draft && typeof draft.source === 'string' && draft.source.trim()) {
        editor.value = draft.source;
        currentFile = safeFileName(draft.file || DEFAULT_FILE);
        $('livePreviewInput').checked = draft.live !== false;
        if (draft.raga && draft.raga in Music.RAGA_SCALES) {
          currentRaga = draft.raga;
          $('ragaSelect').value = currentRaga;
        }
        if (draft.sheetStyle && ['book', 'grid', 'classic'].includes(draft.sheetStyle)) {
          sheetStyle = draft.sheetStyle;
          document.querySelectorAll('[data-sheet-style]').forEach((b) => b.classList.toggle('active', b.dataset.sheetStyle === sheetStyle));
        }
        restored = true;
      }
    } catch (_) {}

    if (!restored) {
      // Start with Kanukontini (authentic Kannada Book Style showcase!) so first impression is publication-grade
      const starter = TEMPLATES[0];
      editor.value = starter.source;
      currentFile = starter.file;
      currentRaga = starter.raga;
      $('ragaSelect').value = currentRaga;
    }

    $('fileName').textContent = currentFile;
    undoStack = [editor.value];
    updateHistoryButtons();
    syncEasyFromSource();
    updateEditorMeta();
    const initialOk = renderSource();
    if (!initialOk && restored) {
      // Saved draft from an older session failed to parse: recover cleanly to the starter showcase
      const starter = TEMPLATES[0];
      editor.value = starter.source;
      currentFile = starter.file;
      currentRaga = starter.raga;
      sheetStyle = starter.style || 'book';
      $('ragaSelect').value = currentRaga;
      $('fileName').textContent = currentFile;
      document.querySelectorAll('[data-sheet-style]').forEach((b) => b.classList.toggle('active', b.dataset.sheetStyle === sheetStyle));
      undoStack = [editor.value];
      updateHistoryButtons();
      syncEasyFromSource();
      updateEditorMeta();
      renderSource();
      restored = false;
    }
    fitPreviewIfNeeded();
    saveDraft();
    if (restored) showToast(t('toasts.draftRestored'));

    window.CMNTLocal = Object.freeze({
      version: '2.0.0',
      render: () => renderSource(),
      load: (source, name = 'test.cmnt.txt', opts = {}) => loadSource(String(source), name, opts),
      events: () => collectSwaraEvents().map(({ swara, ...ev }) => ({ ...ev, octave: swara.getOctave(), pause: swara.isPause() })),
      exportHtml: embeddedExportHtml,
      align: (source) => Music.alignNotation(source).source,
      setUiLang: (lang) => applyUiLanguage(lang, false),
      setMode: (m) => setMode(m),
      setSheetStyle: (s) => setSheetStyle(s),
      setRaga: (r) => { if (r in Music.RAGA_SCALES) { currentRaga = r; $('ragaSelect').value = r; } },
      getLibrary: () => getSavedSongs(),
      get song() { return currentSong; },
      get view() { return currentView; },
      get lastGoodSource() { return lastGoodSource; },
      get uiLang() { return uiLang; },
      get sheetStyle() { return sheetStyle; },
      get mode() { return mode; }
    });
  }

  init().catch((error) => {
    console.error(error);
    showError(`The notation engine could not start: ${error.message || error}`);
  });
})();
