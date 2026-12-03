(() => {
  'use strict';

  const SUBSCRIPT_DIGITS = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Safely render CMNT heading rich text ([b], [i], [u], [br], \n) with zero XSS risk
  function formatHeadingSafe(rawText, translator, allowSubscripts) {
    let text = String(rawText ?? '');
    if (translator) {
      try { text = translator.translate(text); } catch (_) {}
    }
    // Escape HTML first so no raw tags or event handlers can ever survive
    let safe = escapeHtml(text);
    // Support CMNT rich-text tags [b], [i], [u], [br] and literal \n
    safe = safe
      .replace(/\[b\]([\s\S]*?)\[\/b\]/gi, '<strong>$1</strong>')
      .replace(/\[i\]([\s\S]*?)\[\/i\]/gi, '<em>$1</em>')
      .replace(/\[u\]([\s\S]*?)\[\/u\]/gi, '<u>$1</u>')
      .replace(/\[br\]/gi, '<br>')
      .replace(/\\n/g, '<br>');

    // Convert swarasthana numbers and octave dots on scale headings into crisp subscripts & CSS dots (no tofu boxes)
    if (allowSubscripts) {
      safe = safe.replace(/([ಸರಿಗಮಪದನಿsrgmpdnSRGMPDN])([123])/g, (_, ch, d) => `${ch}<sub class="swara-sub">${d}</sub>`);
      safe = safe.replace(/([ಸರಿಗಮಪದನಿsrgmpdn])(?:&#39;|'|̇)/g, (_, ch) => `<span class="en-scale-high">${ch}<span class="en-dot en-dot-up" aria-hidden="true"></span></span>`);
      safe = safe.replace(/([ಸರಿಗಮಪದನಿsrgmpdn])`/g, (_, ch) => `<span class="en-scale-low">${ch}<span class="en-dot en-dot-down" aria-hidden="true"></span></span>`);
    }
    return safe;
  }

  function translateSwaraLabel(swara) {
    const rawLabel = swara.getLabel();
    if (!rawLabel || swara.isEmpty()) return '';
    if (swara.isPause()) return rawLabel;
    const translator = swara.getTranslator();
    if (!translator || translator.getLanguageName().toLowerCase() === 'english') {
      return rawLabel;
    }
    const match = /^(sa|s|ri|r|ga|g|ma|m|pa|p|da|d|ni|n)(.*)$/i.exec(rawLabel);
    let txt = rawLabel;
    if (match) {
      const c = match[1].toLowerCase();
      const isTamil = translator.getLanguageName().toLowerCase() === 'tamizh';
      const map = {
        s: 's2a', sa: 's2A',
        r: 'ri', ri: 'rI',
        g: 'ga', ga: 'gA',
        m: 'ma', ma: 'mA',
        p: 'pa', pa: 'pA',
        d: 'da', da: 'dA',
        n: isTamil ? 'n2i' : 'ni',
        ni: isTamil ? 'n2I' : 'nI'
      };
      if (map[c]) txt = map[c] + match[2];
    }
    let prevScheme = null;
    if (translator.getQualScheme) {
      prevScheme = translator.getQualScheme('noqual');
      translator.setQualScheme('noqual');
    }
    let out = txt;
    try { out = translator.translate(txt); } catch (_) {}
    if (translator.getQualScheme && prevScheme !== null) {
      translator.setQualScheme(prevScheme);
    }
    return out;
  }

  function translateLyricText(lyric) {
    const raw = lyric.getRawText();
    if (!raw || raw === '_' || raw === '__') return '';
    let translated = '';
    try { translated = lyric.getText(); } catch (_) { translated = raw; }
    return String(translated || '').trim();
  }

  // Extract anga beat counts for a Tala (e.g. Adi -> [4, 2, 2], Roopaka -> [2, 4])
  function getTalaAngas(tala) {
    const rawName = String(tala && tala.name ? tala.name() : '').toLowerCase();
    if (!tala || rawName === 'manual') return { manual: true, total: 0, angas: [] };
    const total = tala.aksharaCount ? tala.aksharaCount() : 8;
    const parts = tala.fParts || [];
    if (parts.length > 0 && typeof parts[0].fIndex === 'number') {
      const starts = [];
      for (const p of parts) {
        if (p.fMarker === MIDDLETALAMARKER || p.fMarker === ENDTALAMARKER) {
          starts.push(p.fIndex);
        }
      }
      if (starts.length > 0) {
        const angas = [];
        for (let i = 0; i < starts.length; i++) {
          const next = i + 1 < starts.length ? starts[i + 1] : total;
          if (next > starts[i]) angas.push(next - starts[i]);
        }
        if (angas.reduce((a, b) => a + b, 0) === total) {
          return { manual: false, total, angas };
        }
      }
    }
    // Fallback lookup by tala name
    const name = rawName;
    if (total === 16) return { manual: false, total: 16, angas: [8, 4, 4] };
    if (total === 8) return { manual: false, total: 8, angas: [4, 2, 2] };
    if (total === 6) return { manual: false, total: 6, angas: [2, 4] };
    if (total === 3) return { manual: false, total: 3, angas: [1, 2] };
    if (total === 5) return { manual: false, total: 5, angas: [2, 3] };
    if (total === 7) return { manual: false, total: 7, angas: [3, 2, 2] };
    if (total === 14 && name.includes('ata')) return { manual: false, total: 14, angas: [5, 5, 2, 2] };
    if (total === 14) return { manual: false, total: 14, angas: [4, 2, 4, 4] };
    if (total === 10 && name.includes('jhampa')) return { manual: false, total: 10, angas: [7, 1, 2] };
    if (total === 10) return { manual: false, total: 10, angas: [4, 2, 4] };
    return { manual: false, total: total || 8, angas: [total || 8] };
  }

  function classifyHeading(heading, index, firstBlockIndex, totalParts) {
    const raw = String(heading.getText() || '').trim();
    const lower = raw.toLowerCase();
    const isMeta = /^(composer|r[aā]gam?|t[aā][lḷ]am?|[aā]r[oō]ha[nṇ]am?|avar[oō]ha[nṇ]am?|ರಾಗ|ತಾಳ|ರಚನೆ|ಆರೋಹಣ|ಅವರೋಹಣ)\s*:/i.test(raw);
    const isScaleLine = /^([aā]r[oō]ha[nṇ]am?|avar[oō]ha[nṇ]am?|ಆರೋಹಣ|ಅವರೋಹಣ)/i.test(raw);
    const isCentered = heading.fAlignment === ALIGN_CENTER;

    const isSectionWord = /^(pallavi|anupallavi|charanam|chara[nṇ]a[mṁ]?|samashti|samaśti|chittaswara|mukthayi|geetham|g[iī]tam|arohana|avarohana|ಪಲ್ಲವಿ|ಅನುಪಲ್ಲವಿ|ಚರಣಂ?|ಸಮಷ್ಟಿ|ಚಿಟ್ಟೆಸ್ವರ|ಗೀತಂ|ಲಂಬೋದರ)/i.test(raw);
    if (isMeta || isScaleLine) return { role: isScaleLine ? 'scale' : 'meta', isScale: isScaleLine };
    if (isSectionWord && raw.length < 48) return { role: 'section', isScale: false };
    if (firstBlockIndex < 0 || index < firstBlockIndex) {
      if (isCentered) {
        const size = parseFloat(heading.fFontSize) || 14;
        if (size >= 16 || heading.fBold) return { role: 'title', isScale: false };
        return { role: 'subtitle', isScale: false };
      }
      // Left-aligned small heading right before first block is a section header (e.g., "Arohana" or "Pallavi")
      if (index === firstBlockIndex - 1 && raw.length < 48) {
        return { role: 'section', isScale: false };
      }
      return { role: 'meta', isScale: false };
    }
    // After music blocks: short heading is section (Pallavi / Anupallavi / Charanam), long left-aligned is footnote
    if (raw.length > 44 && !isCentered) return { role: 'footnote', isScale: false };
    if (index === totalParts - 1 && !isCentered && raw.length > 26) return { role: 'footnote', isScale: false };
    return { role: 'section', isScale: false };
  }

  // Group a flat list of notations into beats (aksharas) -> angas -> avartanas
  function groupNotationsIntoRows(notations, talaSpec, gati, baseSpeed) {
    if (!notations.length) return [];

    // Manual tala: split by explicit | and || tokens
    if (talaSpec.manual) {
      const rows = [];
      let currentRow = { angas: [] };
      let currentAnga = [];
      for (const n of notations) {
        const lbl = n.swara.getLabel();
        if (lbl === '|') {
          if (currentAnga.length) { currentRow.angas.push(currentAnga); currentAnga = []; }
        } else if (lbl === '||') {
          if (currentAnga.length) { currentRow.angas.push(currentAnga); currentAnga = []; }
          currentRow.closed = true;
          if (currentRow.angas.length) rows.push(currentRow);
          currentRow = { angas: [] };
        } else {
          currentAnga.push([n]); // 1 note per cell in manual mode
        }
      }
      if (currentAnga.length) currentRow.angas.push(currentAnga);
      if (currentRow.angas.length) rows.push(currentRow);
      return rows;
    }

    // Automatic tala: bucket notes into 1-akshara beat cells, then group into angas & avartanas
    const EPS = 0.0005;
    const beats = [];
    let currentBeat = [];
    let beatUnits = 0;

    for (const n of notations) {
      const lbl = n.swara.getLabel();
      if (lbl === '|' || lbl === '||') continue;
      const dur = n.swara.duration(gati);
      const u = dur.fNum / (dur.fDenom || 1);
      n.units = u;

      if (currentBeat.length > 0 && beatUnits + u > 1 + EPS) {
        beats.push(currentBeat);
        currentBeat = [];
        beatUnits = 0;
      }
      currentBeat.push(n);
      beatUnits += u;

      if (beatUnits >= 1 - EPS) {
        beats.push(currentBeat);
        currentBeat = [];
        beatUnits = 0;
      }
    }
    if (currentBeat.length) beats.push(currentBeat);

    // Slice beats into avartanas according to talaSpec.angas
    const rows = [];
    const angasSpec = talaSpec.angas.length ? talaSpec.angas : [talaSpec.total || 8];
    const totalBeats = angasSpec.reduce((a, b) => a + b, 0);
    let cursor = 0;

    while (cursor < beats.length) {
      const row = { angas: [], angaSizes: angasSpec.slice(), closed: false };
      let consumed = 0;
      for (const angaSize of angasSpec) {
        const slice = cursor < beats.length ? beats.slice(cursor, cursor + angaSize) : [];
        cursor += slice.length;
        consumed += slice.length;
        row.angas.push(slice);
      }
      if (consumed >= totalBeats) row.closed = true;
      rows.push(row);
    }
    return rows;
  }

  // Render a single swara token node with crisp octave dots, gamaka, and audio/synth binding
  function createSwaraNode(item, baseSpeed, audioManager, audioUrl, onNoteClick) {
    const sw = item.swara;
    const domid = Utils.getNewId('sw');
    const span = document.createElement('span');
    span.id = domid;
    span.className = 'en-swara';

    const label = translateSwaraLabel(sw);
    const octave = sw.getOctave ? sw.getOctave() : 0;
    const speed = sw.getSpeed ? sw.getSpeed() : 0;
    const gamaka = sw.getGamaka ? sw.getGamaka() : null;

    if (sw.isPause()) span.classList.add('is-pause');
    if (sw.isEmpty()) span.classList.add('is-empty');
    if (octave === 1) span.classList.add('oct-high');
    if (octave === -1) span.classList.add('oct-low');

    // Speed bar level relative to base speed (or absolute if speed > 0 inside a fast group)
    const speedDelta = Math.max(0, speed - baseSpeed);
    if (speedDelta >= 1) span.dataset.speedLevel = String(Math.min(2, speedDelta));

    // Register with Utils & AudioManager for highlighting and seek
    const viewProxy = { domid, fModel: sw };
    Utils.addToIdMap(span, viewProxy);
    if (audioManager && sw.hasTimeIndices && sw.hasTimeIndices()) {
      audioManager.addTimeIndices(viewProxy, audioUrl, sw.getTimeIndices());
    }

    if (onNoteClick && !sw.isPause() && !sw.isEmpty()) {
      span.classList.add('playable-note');
      span.addEventListener('click', (e) => {
        if (audioManager) return; // let linked audio handler handle seek
        e.stopPropagation();
        onNoteClick(item.eventIndex);
      });
    }

    // Gamaka floating above swara
    if (gamaka) {
      const gWrap = document.createElement('span');
      gWrap.className = 'en-gamaka';
      if (gamaka.fType === GamakaTypes.IMAGE && gamaka.url) {
        const img = document.createElement('img');
        img.src = gamaka.url();
        img.alt = gamaka.getShortName ? gamaka.getShortName() : '';
        gWrap.appendChild(img);
      } else if (gamaka.getText) {
        gWrap.classList.add('en-gamaka-text');
        gWrap.textContent = gamaka.getText();
      }
      span.appendChild(gWrap);
    }

    // Crisp octave dot above
    if (octave === 1 && !sw.isPause() && !sw.isEmpty()) {
      const dot = document.createElement('span');
      dot.className = 'en-dot en-dot-up';
      dot.setAttribute('aria-hidden', 'true');
      span.appendChild(dot);
    }

    const glyph = document.createElement('span');
    glyph.className = 'en-glyph';
    glyph.textContent = label || '\u00A0';
    span.appendChild(glyph);

    // Crisp octave dot below
    if (octave === -1 && !sw.isPause() && !sw.isEmpty()) {
      const dot = document.createElement('span');
      dot.className = 'en-dot en-dot-down';
      dot.setAttribute('aria-hidden', 'true');
      span.appendChild(dot);
    }

    return span;
  }

  function createLyricNode(lyric, swara, audioManager, audioUrl, style) {
    const domid = Utils.getNewId('ly');
    const span = document.createElement('span');
    span.id = domid;
    span.className = 'en-lyric';

    const txt = lyric ? translateLyricText(lyric) : '';
    if (txt) {
      span.textContent = txt;
    } else if (swara && (swara.isPause() || style === 'grid' || style === 'book')) {
      span.textContent = '.';
      span.classList.add('is-dot');
    } else {
      span.textContent = '\u00A0';
    }

    if (lyric) {
      const viewProxy = { domid, fModel: lyric };
      Utils.addToIdMap(span, viewProxy);
      if (audioManager && lyric.hasTimeIndices && lyric.hasTimeIndices()) {
        audioManager.addTimeIndices(viewProxy, audioUrl, lyric.getTimeIndices());
      }
    }
    return span;
  }

  // Build one engraved beat cell containing 1 or more swaras (with contiguous speed underlines!) and aligned lyric rows
  function createBeatCell(beatItems, lyricRowCount, baseSpeed, speedMarksBelow, audioManager, audioUrl, style, onNoteClick) {
    const cell = document.createElement('div');
    cell.className = 'en-beat';
    if (beatItems.length > 1) cell.classList.add('is-cluster');
    if (beatItems.length >= 4) cell.classList.add('is-dense');

    // Swara sub-row
    const swRow = document.createElement('div');
    swRow.className = 'en-swara-row';
    if (speedMarksBelow) swRow.classList.add('marks-below');

    // Group adjacent notes sharing the same speedDelta > 0 so speed underline spans cleanly across the whole group!
    let idx = 0;
    while (idx < beatItems.length) {
      const sp = beatItems[idx].swara.getSpeed ? beatItems[idx].swara.getSpeed() : 0;
      const delta = Math.max(0, sp - baseSpeed);
      if (delta > 0) {
        const grp = document.createElement('span');
        grp.className = `en-speed-group speed-${Math.min(2, delta)}`;
        while (idx < beatItems.length) {
          const curSp = beatItems[idx].swara.getSpeed ? beatItems[idx].swara.getSpeed() : 0;
          if (Math.max(0, curSp - baseSpeed) !== delta) break;
          grp.appendChild(createSwaraNode(beatItems[idx], baseSpeed, audioManager, audioUrl, onNoteClick));
          idx++;
        }
        swRow.appendChild(grp);
      } else {
        swRow.appendChild(createSwaraNode(beatItems[idx], baseSpeed, audioManager, audioUrl, onNoteClick));
        idx++;
      }
    }
    cell.appendChild(swRow);

    // Lyric sub-rows (1 per L: line)
    for (let r = 0; r < lyricRowCount; r++) {
      const lyRow = document.createElement('div');
      lyRow.className = 'en-lyric-row';
      if (r > 0) lyRow.classList.add('secondary-lyric');
      for (const item of beatItems) {
        const lyric = item.lyrics[r] || null;
        lyRow.appendChild(createLyricNode(lyric, item.swara, audioManager, audioUrl, style));
      }
      cell.appendChild(lyRow);
    }

    return cell;
  }

  function renderEngravedSong(song, container, options = {}) {
    const style = options.style === 'grid' ? 'grid' : 'book';
    const onNoteClick = options.onNoteClick || null;
    const audioManager = song.hasAudio && song.hasAudio() ? (song.getAudioManager ? song.getAudioManager() : song.audioManager) : null;
    const audioUrl = song.hasAudio && song.hasAudio() ? song.getAudio() : '';
    const speedMarksBelow = style === 'book' ? true : Boolean(song.getSpeedMarksPreference && song.getSpeedMarksPreference());
    const isLandscape = song.fIsPortrait === false;

    // Collect parts array
    const parts = [];
    for (let p = song.parts(); p; p = p.next) parts.push(p);
    const firstBlockIdx = parts.findIndex((p) => p.fPartType === PART_SONGBLOCK);

    // Determine base speed from DefaultSpeed or first swara
    let baseSpeed = 0;
    for (const p of parts) {
      if (p.fPartType === PART_SONGBLOCK) {
        const first = p.firstNotation();
        if (first && first.swara()) {
          baseSpeed = first.swara().getSpeed ? first.swara().getSpeed() : 0;
          break;
        }
      }
    }
    // In Grid style (like Gajananayutam), each beat holds 4 units if DefaultSpeed=2 or 2 units if DefaultSpeed=1,
    // so speed underlines only appear when faster than baseSpeed!

    // Build all logical flow elements first, then paginate cleanly into A4 .Page sheets
    const flowNodes = [];
    let currentTala = null;
    let currentGati = GATI_CATUSRA;
    let seenTitle = false;
    let globalEventIndex = 0;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];

      if (part.fPartType === PART_TALA) {
        currentTala = part;
        if (part.fParts && part.fParts.length) currentGati = part.fParts[0].fGati || GATI_CATUSRA;
        continue;
      }

      if (part.fPartType === PART_GATISWITCH) {
        currentGati = part.getGati();
        continue;
      }

      if (part.fPartType === PART_BREAK) {
        const brk = document.createElement('div');
        brk.className = 'en-break';
        flowNodes.push(brk);
        continue;
      }

      if (part.fPartType === PART_HEADING) {
        const info = classifyHeading(part, i, firstBlockIdx, parts.length);
        let role = info.role;
        if (role === 'title' && seenTitle) role = 'subtitle';
        if (role === 'title') seenTitle = true;

        const el = document.createElement('div');
        el.className = `en-heading role-${role}`;
        if (part.fBold) el.classList.add('is-bold');
        if (part.fItalic) el.classList.add('is-italic');
        if (part.fAlignment === ALIGN_CENTER) el.classList.add('align-center');
        else if (part.fAlignment === ALIGN_RIGHT) el.classList.add('align-right');
        else el.classList.add('align-left');

        const inner = formatHeadingSafe(part.getText(), part.getTranslator(), info.isScale || role === 'meta');
        if (style === 'grid' && role === 'section') {
          el.innerHTML = `<span class="en-sec-bars">||</span> ${inner} <span class="en-sec-bars">||</span>`;
        } else {
          el.innerHTML = inner;
        }
        flowNodes.push(el);
        continue;
      }

      if (part.fPartType === PART_SONGBLOCK) {
        const talaSpec = getTalaAngas(currentTala);
        const sangatiLabel = part.getHeading ? String(part.getHeading() || '').trim() : '';
        const notations = [];
        let maxLyrics = 0;

        for (let n = part.firstNotation(); n; n = n.next) {
          const sw = n.swara();
          const lbl = sw.getLabel();
          const isBar = lbl === '|' || lbl === '||';
          const lyrics = n.lyrics ? n.lyrics() : [];
          if (!isBar) {
            for (let li = 0; li < lyrics.length; li++) {
              if (translateLyricText(lyrics[li])) maxLyrics = Math.max(maxLyrics, li + 1);
            }
          }
          const evIdx = (!isBar && !sw.isEmpty()) ? globalEventIndex++ : -1;
          notations.push({ swara: sw, lyrics, eventIndex: evIdx });
        }

        // Check if any lyric line exists at all (even blank underscores)
        const hasLyrics = maxLyrics > 0;
        const rows = groupNotationsIntoRows(notations, talaSpec, currentGati, baseSpeed);

        const blockWrap = document.createElement('div');
        blockWrap.className = 'en-block';
        if (sangatiLabel) blockWrap.classList.add('has-sangati');

        rows.forEach((row, rowIdx) => {
          const avartana = document.createElement('div');
          avartana.className = 'en-avartana';
          if (talaSpec.manual) avartana.classList.add('is-manual');

          // Left sangati gutter (in Book style, or when any sangati exists)
          const gutter = document.createElement('div');
          gutter.className = 'en-sangati';
          if (rowIdx === 0 && sangatiLabel) {
            gutter.textContent = sangatiLabel;
          }
          avartana.appendChild(gutter);

          const body = document.createElement('div');
          body.className = 'en-avartana-body';

          // Opening double bar for Grid style
          if (style === 'grid') {
            const openBar = document.createElement('span');
            openBar.className = 'en-bar en-bar-double en-bar-open';
            openBar.setAttribute('aria-hidden', 'true');
            body.appendChild(openBar);
          }

          row.angas.forEach((angaBeats, angaIdx) => {
            const targetSize = (row.angaSizes && row.angaSizes[angaIdx]) ? row.angaSizes[angaIdx] : Math.max(1, angaBeats.length);
            const angaEl = document.createElement('div');
            angaEl.className = 'en-anga';
            angaEl.style.setProperty('--anga-beats', String(targetSize));

            angaBeats.forEach((beatItems) => {
              angaEl.appendChild(
                createBeatCell(beatItems, hasLyrics ? maxLyrics : 0, baseSpeed, speedMarksBelow, audioManager, audioUrl, style, onNoteClick)
              );
            });
            // Keep vertical tala bar alignment consistent by padding trailing beats in partial rows
            for (let pad = angaBeats.length; pad < targetSize; pad++) {
              const spacer = document.createElement('div');
              spacer.className = 'en-beat is-spacer';
              angaEl.appendChild(spacer);
            }
            body.appendChild(angaEl);

            // Anga divider or closing double bar
            const isLastAnga = angaIdx === row.angas.length - 1;
            if (!isLastAnga) {
              const bar = document.createElement('span');
              bar.className = 'en-bar en-bar-single';
              bar.textContent = style === 'grid' ? '' : '|';
              body.appendChild(bar);
            } else if (row.closed || style === 'grid') {
              const bar = document.createElement('span');
              bar.className = 'en-bar en-bar-double en-bar-close';
              bar.textContent = style === 'grid' ? '' : '||';
              body.appendChild(bar);
            }
          });

          avartana.appendChild(body);
          blockWrap.appendChild(avartana);
        });

        flowNodes.push(blockWrap);
      }
    }

    // Paginate cleanly into A4 sheets
    const maxPageHeight = isLandscape ? 660 : 970;
    const makePage = (pageNum) => {
      const page = document.createElement('div');
      page.className = `Page engraved-page style-${style}${isLandscape ? ' is-landscape' : ''}`;
      page.dataset.page = String(pageNum);
      const inner = document.createElement('div');
      inner.className = 'en-page-inner';
      page.appendChild(inner);
      container.appendChild(page);
      return { page, inner };
    };

    let pageNum = 1;
    let current = makePage(pageNum);

    for (const node of flowNodes) {
      current.inner.appendChild(node);
      // Only break to a new page if this page already has at least 2 items and overflows cleanly
      if (current.inner.children.length > 1 && current.inner.scrollHeight > maxPageHeight) {
        current.inner.removeChild(node);
        pageNum++;
        current = makePage(pageNum);
        current.inner.appendChild(node);
      }
    }

    // Page numbers if multi-page
    if (pageNum > 1) {
      container.querySelectorAll('.engraved-page').forEach((p, idx) => {
        const foot = document.createElement('div');
        foot.className = 'en-page-number';
        foot.textContent = `${idx + 1} / ${pageNum}`;
        p.appendChild(foot);
      });
    }

    return { pages: pageNum };
  }

  window.SwaralipiEngraver = Object.freeze({
    renderEngravedSong,
    translateSwaraLabel,
    getTalaAngas
  });
})();
