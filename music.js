(() => {
  'use strict';

  // Authentic 12-TET semitone intervals for each Carnatic raga (s r g m p d n)
  // Plus * (anya / alternate) adjustments
  const RAGA_SCALES = {
    mayamalavagowla:  { s: 0, r: 1, g: 4, m: 5, p: 7, d: 8, n: 11 },
    bilahari:         { s: 0, r: 2, g: 4, m: 5, p: 7, d: 9, n: 11 },
    jayantasri:       { s: 0, r: 2, g: 3, m: 5, p: 7, d: 8, n: 10 },
    chakravaka:       { s: 0, r: 1, g: 4, m: 5, p: 7, d: 9, n: 10 },
    shankarabharanam: { s: 0, r: 2, g: 4, m: 5, p: 7, d: 9, n: 11 },
    kalyani:          { s: 0, r: 2, g: 4, m: 6, p: 7, d: 9, n: 11 },
    mohanam:          { s: 0, r: 2, g: 4, m: 5, p: 7, d: 9, n: 11 },
    malahari:         { s: 0, r: 1, g: 4, m: 5, p: 7, d: 8, n: 11 },
    kharaharapriya:   { s: 0, r: 2, g: 3, m: 5, p: 7, d: 9, n: 10 },
    harikambhoji:     { s: 0, r: 2, g: 4, m: 5, p: 7, d: 9, n: 10 },
    hamsadhwani:      { s: 0, r: 2, g: 4, m: 5, p: 7, d: 9, n: 11 },
    kamboji:          { s: 0, r: 2, g: 4, m: 5, p: 7, d: 9, n: 10 },
    saveri:           { s: 0, r: 1, g: 4, m: 5, p: 7, d: 8, n: 11 },
    shuddhasaveri:    { s: 0, r: 2, g: 4, m: 5, p: 7, d: 9, n: 11 },
    abhogi:           { s: 0, r: 2, g: 3, m: 5, p: 7, d: 9, n: 10 },
    bhairavi:         { s: 0, r: 2, g: 3, m: 5, p: 7, d: 8, n: 10 },
    natabhairavi:     { s: 0, r: 2, g: 3, m: 5, p: 7, d: 8, n: 10 }
  };

  // Beats per avartana (cycle) in slow (speed 0) aksharas for each Tala
  const TALA_INFO = {
    adi:          { name: 'Adi', beats: 8, angas: [4, 2, 2] },
    adi2kalai:    { name: 'Adi2Kalai', beats: 16, angas: [8, 4, 4] },
    roopaka:      { name: 'Roopaka', beats: 6, angas: [2, 4] },
    rupaka:       { name: 'Roopaka', beats: 6, angas: [2, 4] },
    roopakacapu:  { name: 'RoopakaCapu', beats: 3, angas: [1, 2] },
    rupakacapu:   { name: 'RoopakaCapu', beats: 3, angas: [1, 2] },
    misracapu:    { name: 'MisraCapu', beats: 7, angas: [3, 2, 2] },
    khandacapu:   { name: 'KhandaCapu', beats: 5, angas: [2, 3] },
    triputa:      { name: 'Triputa', beats: 7, angas: [3, 2, 2] },
    dhruva:       { name: 'Dhruva', beats: 14, angas: [4, 2, 4, 4] },
    matya:        { name: 'Matya', beats: 10, angas: [4, 2, 4] },
    ata:          { name: 'Ata', beats: 14, angas: [5, 5, 2, 2] },
    jhampa:       { name: 'Jhampa', beats: 10, angas: [7, 1, 2] },
    eka:          { name: 'Eka', beats: 4, angas: [4] },
    manual:       { name: 'Manual', beats: null, angas: [] }
  };

  function getTalaInfo(talaName) {
    const key = String(talaName || 'adi').trim().toLowerCase();
    return TALA_INFO[key] || { name: talaName || 'Adi', beats: null, angas: [] };
  }

  function tokenizeSwaraLine(line) {
    return String(line || '').match(/"(?:\\.|[^"\\])*"|\S+/g) || [];
  }

  function tokenizeLyricLine(line) {
    return String(line || '').match(/"(?:\\.|[^"\\])*"|\S+/g) || [];
  }

  // Compute akshara (beat) count of a raw swara body string at a given DefaultSpeed (0, 1, 2)
  function countSwaraBeats(swaraBody, defaultSpeed = 1) {
    const tokens = tokenizeSwaraLine(swaraBody);
    let idx = 0;
    if (tokens[0] && tokens[0].startsWith('"')) idx = 1; // skip sangati label
    let speed = Number(defaultSpeed) || 0;
    let total = 0;
    let countedNotes = 0;
    const items = [];

    for (; idx < tokens.length; idx++) {
      const tok = tokens[idx];
      if (tok === '|' || tok === '||') continue;
      if (tok === '(') { speed++; continue; }
      if (tok === ')') { speed = Math.max(0, speed - 1); continue; }
      const scale = Math.pow(0.5, speed);
      let units = 0;
      if (tok === ';' || tok === '--' || tok === '__') {
        units = 2 * scale;
      } else if (tok === ',' || tok === '-' || tok === '_' || tok === '=') {
        units = 1 * scale;
      } else {
        const match = /^([srgmpdn])([ai])?/i.exec(tok);
        if (match) {
          units = (match[2] ? 2 : 1) * scale;
        } else {
          units = 1 * scale;
        }
      }
      total += units;
      countedNotes++;
      items.push({ token: tok, units });
    }
    return { beats: Math.round(total * 1000) / 1000, countedNotes, items };
  }

  // Lossless parser: CMNT raw text -> structured document for Easy Mode
  function parseDocument(source) {
    const rawLines = String(source || '').replace(/\r\n/g, '\n').split('\n');
    const doc = {
      layout: 'Kriti',
      width: 'Compact',
      hasLayout: false,
      tala: 'Adi',
      defaultSpeed: 1,
      hasDefaultSpeed: false,
      speedMarks: 'Above',
      hasSpeedMarks: false,
      orientation: 'Portrait',
      hasOrientation: false,
      title: '',
      titleAttrs: 'bold,center,20',
      hasTitleHeading: false,
      language: 'english',
      hasLanguage: false,
      languageIndex: 0,
      leadingDirectives: [],
      blocks: []
    };

    let sawContent = false;
    let sawPhrase = false;
    let i = 0;

    while (i < rawLines.length) {
      const raw = rawLines[i];
      const trimmed = raw.trim();
      if (!trimmed) {
        i++;
        continue;
      }

      // Header-level settings (only absorb into header strip if before musical blocks)
      const layoutM = /^Layout:\s*([^,\s]+)(?:\s*,\s*([^,\s]+))?\s*$/i.exec(trimmed);
      if (!sawContent && layoutM) {
        doc.hasLayout = true;
        doc.layout = normalizeCase(layoutM[1], ['Kriti', 'Varnam', 'Gitam']);
        if (layoutM[2]) doc.width = normalizeCase(layoutM[2], ['Compact', 'FullWidth']);
        i++; continue;
      }

      const talaM = /^Tala:\s*(.+)$/i.exec(trimmed);
      if (!sawContent && talaM) {
        doc.tala = talaM[1].trim();
        i++; continue;
      }

      const speedM = /^DefaultSpeed:\s*([012])\s*$/i.exec(trimmed);
      if (!sawContent && speedM) {
        doc.hasDefaultSpeed = true;
        doc.defaultSpeed = Number(speedM[1]);
        i++; continue;
      }

      const smarksM = /^SpeedMarks:\s*(Above|Below)\s*$/i.exec(trimmed);
      if (!sawContent && smarksM) {
        doc.hasSpeedMarks = true;
        doc.speedMarks = normalizeCase(smarksM[1], ['Above', 'Below']);
        i++; continue;
      }

      const orientM = /^Orientation:\s*(Portrait|Landscape)\s*$/i.exec(trimmed);
      if (!sawContent && orientM) {
        doc.hasOrientation = true;
        doc.orientation = normalizeCase(orientM[1], ['Portrait', 'Landscape']);
        i++; continue;
      }

      const langM = /^Language:\s*(\S+)\s*$/i.exec(trimmed);
      if (!sawPhrase && langM && !doc.hasLanguage) {
        doc.hasLanguage = true;
        doc.language = langM[1].toLowerCase();
        doc.languageIndex = doc.blocks.length;
        i++; continue;
      }

      const headingM = /^Heading:\s*"([^"]*)"(.*)$/i.exec(trimmed);
      if (headingM) {
        const text = headingM[1];
        const rest = headingM[2].replace(/^\s*,\s*/, '').trim();
        // Treat first centered large heading before phrases as the song title
        if (!sawContent && !doc.hasTitleHeading && (!rest || /center/i.test(rest))) {
          doc.hasTitleHeading = true;
          doc.title = text;
          doc.titleAttrs = rest || 'bold,center,20';
          i++; continue;
        }
        sawContent = true;
        doc.blocks.push({
          type: 'heading',
          text,
          attrs: rest || 'bold,left,14'
        });
        i++; continue;
      }

      const swaraM = /^S:[ \t]*(.*)$/i.exec(trimmed);
      if (swaraM) {
        sawContent = true;
        sawPhrase = true;
        let swaraText = swaraM[1].trim();
        let label = '';
        const labelM = /^"([^"]*)"\s*(.*)$/.exec(swaraText);
        if (labelM) {
          label = labelM[1];
          swaraText = labelM[2];
        }
        const lyrics = [];
        const extras = [];
        i++;
        while (i < rawLines.length) {
          const next = rawLines[i].trim();
          if (!next) { i++; continue; }
          const lM = /^L:[ \t]*(.*)$/i.exec(next);
          if (lM) {
            lyrics.push(lM[1].trim());
            i++; continue;
          }
          const tM = /^(T|TL):[ \t]*(.*)$/i.exec(next);
          if (tM) {
            extras.push(`${tM[1].toUpperCase()}: ${tM[2].trim()}`);
            i++; continue;
          }
          break;
        }
        if (!lyrics.length) lyrics.push('');
        doc.blocks.push({
          type: 'phrase',
          label,
          swaras: swaraText,
          lyrics,
          extras
        });
        continue;
      }

      // Preserve any other directive untouched
      if (!sawContent && !/^(SongBreak|Gati:)/i.test(trimmed)) {
        doc.leadingDirectives.push(trimmed);
      } else {
        sawContent = true;
        doc.blocks.push({ type: 'raw', text: trimmed });
      }
      i++;
    }

    return doc;
  }

  function normalizeCase(val, choices) {
    const low = String(val || '').toLowerCase();
    return choices.find((c) => c.toLowerCase() === low) || val;
  }

  function serializeDocument(doc) {
    const lines = [];
    if (doc.hasLayout || doc.layout !== 'Kriti' || doc.width !== 'Compact') {
      lines.push(`Layout: ${doc.layout},${doc.width}`);
    }
    lines.push(`Tala: ${doc.tala || 'Adi'}`);
    if (doc.hasDefaultSpeed || doc.defaultSpeed !== 0) {
      lines.push(`DefaultSpeed: ${doc.defaultSpeed}`);
    }
    if (doc.hasSpeedMarks || doc.speedMarks !== 'Above') {
      lines.push(`SpeedMarks: ${doc.speedMarks}`);
    }
    if (doc.hasOrientation || doc.orientation !== 'Portrait') {
      lines.push(`Orientation: ${doc.orientation}`);
    }
    for (const d of doc.leadingDirectives || []) {
      if (d.trim()) lines.push(d.trim());
    }
    if (doc.title && doc.title.trim()) {
      const cleanTitle = doc.title.replace(/"/g, '');
      lines.push(`Heading: "${cleanTitle}",${doc.titleAttrs || 'bold,center,20'}`);
    }
    const emitLang = doc.hasLanguage || (doc.language && doc.language !== 'english');
    const blocks = doc.blocks || [];
    const langPos = Math.min(blocks.length, Math.max(0, Number(doc.languageIndex) || 0));
    let langEmitted = false;
    const maybeEmitLang = (idx) => {
      if (emitLang && !langEmitted && idx === langPos) {
        lines.push(`Language: ${doc.language || 'english'}`);
        langEmitted = true;
      }
    };
    for (let idx = 0; idx < blocks.length; idx++) {
      maybeEmitLang(idx);
      const block = blocks[idx];
      if (block.type === 'heading') {
        const clean = (block.text || '').replace(/"/g, '');
        lines.push(`Heading: "${clean}",${block.attrs || 'bold,left,14'}`);
      } else if (block.type === 'phrase') {
        const prefix = block.label && block.label.trim() ? `"${block.label.replace(/"/g, '')}" ` : '';
        lines.push(`S: ${prefix}${(block.swaras || '').trim()}`.trimEnd());
        for (const lyric of block.lyrics || []) {
          if (lyric.trim()) lines.push(`L: ${lyric.trim()}`);
        }
        for (const ex of block.extras || []) {
          if (ex.trim()) lines.push(ex.trim());
        }
      } else if (block.type === 'raw') {
        if (block.text && block.text.trim()) lines.push(block.text.trim());
      }
    }
    maybeEmitLang(blocks.length);
    return lines.join('\n');
  }

  // Align lyric and timing columns directly beneath their swaras
  function alignNotation(source) {
    const lines = String(source).split('\n');
    const parsed = lines.map((text) => {
      const match = /^\s*(S|L|T|TL):[ \t]*(.*?)[ \t]*\r?$/i.exec(text);
      return match ? {
        type: match[1].toUpperCase(),
        tokens: match[2].match(/"(?:\\.|[^"\\])*"|\S+/g) || []
      } : null;
    });
    const output = lines.slice();
    let groups = 0;

    for (let start = 0; start < lines.length; start++) {
      if (parsed[start]?.type !== 'S') continue;
      let end = start + 1;
      while (end < lines.length && parsed[end] && parsed[end].type !== 'S') end++;
      if (end === start + 1) continue;
      const group = parsed.slice(start, end);
      const swaras = group[0].tokens;
      const labelColumns = swaras[0]?.startsWith('"') ? 1 : 0;
      const music = swaras.slice(labelColumns);
      const lyricColumns = music.map((token, index) => ({ token, index }))
        .filter(({ token }) => !['|', '||', '(', ')'].includes(token))
        .map(({ index }) => index + labelColumns);
      const tokenCount = Math.max(0, ...group.slice(1).map((row) => row.tokens.length));
      const columnCount = swaras.length + Math.max(0, tokenCount - lyricColumns.length);
      const cells = group.map((row, rowIndex) => {
        const columns = Array(columnCount).fill('');
        if (rowIndex === 0) {
          row.tokens.forEach((token, index) => { columns[index] = token; });
        } else {
          row.tokens.forEach((token, index) => {
            const column = index < lyricColumns.length
              ? lyricColumns[index]
              : swaras.length + index - lyricColumns.length;
            columns[column] = token;
          });
        }
        return columns;
      });
      const widths = Array(columnCount).fill(1);
      cells.forEach((row) => row.forEach((token, index) => {
        widths[index] = Math.max(widths[index], [...token].length);
      }));
      group.forEach((row, rowIndex) => {
        const columns = cells[rowIndex];
        const last = columns.reduce((found, token, index) => token ? index : found, -1);
        let text = `${row.type}: `;
        for (let index = 0; index <= last; index++) {
          const token = columns[index];
          text += token;
          if (index < last) text += ' '.repeat(widths[index] - [...token].length + 2);
        }
        output[start + rowIndex] = text.trimEnd();
      });
      groups++;
      start = end - 1;
    }
    return { source: output.join('\n'), groups };
  }

  // Pitch calculation with authentic raga scale + octave + anya (*)
  function swaraFrequency(label, octave, isPause, isEmpty, sa, ragaKey = 'mayamalavagowla') {
    if (isPause || isEmpty) return null;
    const raw = String(label || '').toLowerCase();
    const clean = raw.replace(/[\-*~^/\\()`']/g, '');
    const baseKey = clean.charAt(0);
    const scale = RAGA_SCALES[ragaKey] || RAGA_SCALES.mayamalavagowla;
    if (!(baseKey in scale)) return null;
    let pitch = scale[baseKey];
    if (raw.includes('*')) {
      if (baseKey === 'm') pitch = pitch === 5 ? 6 : 5;
      else if (baseKey === 'n') pitch = pitch === 11 ? 10 : 11;
      else if (baseKey === 'd') pitch = pitch === 9 ? 8 : 9;
      else if (baseKey === 'g') pitch = pitch === 4 ? 3 : 4;
      else if (baseKey === 'r') pitch = pitch === 2 ? 1 : 2;
    }
    return sa * Math.pow(2, pitch / 12 + (octave || 0));
  }

  // Synthesize one warm Carnatic veena/flute-inspired note with subtle gamaka inflection
  function scheduleCarnaticNote(context, dest, freq, startTime, duration, gamakaKind) {
    const masterGain = context.createGain();
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(2800, freq * 5.2), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.min(1400, freq * 2.4), startTime + Math.max(0.08, duration));

    const osc1 = context.createOscillator();
    const osc2 = context.createOscillator();
    const gain1 = context.createGain();
    const gain2 = context.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    gain1.gain.value = 0.78;
    gain2.gain.value = 0.22;

    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    // Subtle gamaka inflection
    if (gamakaKind === 'kampitam' && duration > 0.16) {
      const lfo = context.createOscillator();
      const lfoGain = context.createGain();
      lfo.frequency.value = 5.5;
      lfoGain.gain.value = freq * 0.022;
      lfo.connect(lfoGain);
      lfoGain.connect(osc1.frequency);
      lfo.start(startTime);
      lfo.stop(startTime + duration);
    } else if (gamakaKind === 'up') {
      osc1.frequency.setValueAtTime(freq * 0.91, startTime);
      osc1.frequency.exponentialRampToValueAtTime(freq, startTime + Math.min(0.14, duration * 0.45));
      osc2.frequency.setValueAtTime(freq * 1.82, startTime);
      osc2.frequency.exponentialRampToValueAtTime(freq * 2, startTime + Math.min(0.14, duration * 0.45));
    } else if (gamakaKind === 'down') {
      osc1.frequency.setValueAtTime(freq * 1.09, startTime);
      osc1.frequency.exponentialRampToValueAtTime(freq, startTime + Math.min(0.14, duration * 0.45));
      osc2.frequency.setValueAtTime(freq * 2.18, startTime);
      osc2.frequency.exponentialRampToValueAtTime(freq * 2, startTime + Math.min(0.14, duration * 0.45));
    } else if (gamakaKind === 'nokku') {
      osc1.frequency.setValueAtTime(freq * 1.05, startTime);
      osc1.frequency.exponentialRampToValueAtTime(freq, startTime + Math.min(0.06, duration * 0.25));
    }

    const attack = Math.min(0.032, duration * 0.2);
    const release = Math.min(0.09, duration * 0.3);
    masterGain.gain.setValueAtTime(0.0001, startTime);
    masterGain.gain.exponentialRampToValueAtTime(0.22, startTime + attack);
    masterGain.gain.exponentialRampToValueAtTime(0.14, startTime + Math.max(attack + 0.01, duration - release));
    masterGain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(attack + 0.02, duration));

    osc1.connect(gain1).connect(filter);
    osc2.connect(gain2).connect(filter);
    filter.connect(masterGain).connect(dest);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.02);
    osc2.stop(startTime + duration + 0.02);
  }

  function scheduleMetronomeTick(context, dest, time, isSamam) {
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isSamam ? 1180 : 760, time);
    osc.frequency.exponentialRampToValueAtTime(isSamam ? 520 : 340, time + 0.035);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(isSamam ? 0.13 : 0.06, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);
    osc.connect(gain).connect(dest);
    osc.start(time);
    osc.stop(time + 0.05);
  }

  // Continuous warm Tambura Shruti Drone (Pa - Sa - Sa - low Sa)
  class TamburaDrone {
    constructor() {
      this.context = null;
      this.timer = 0;
      this.master = null;
      this.active = false;
      this.sa = 261.63;
      this.stringIndex = 0;
    }

    start(sa) {
      this.sa = Number(sa) || 261.63;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.stop();
      this.context = new AudioCtx();
      this.context.resume().catch(() => {});
      this.master = this.context.createGain();
      this.master.gain.setValueAtTime(0.001, this.context.currentTime);
      this.master.gain.linearRampToValueAtTime(0.11, this.context.currentTime + 0.35);
      this.master.connect(this.context.destination);
      this.active = true;
      this.stringIndex = 0;
      this._pluckNext();
      this.timer = setInterval(() => this._pluckNext(), 900);
      return true;
    }

    setShruti(sa) {
      this.sa = Number(sa) || 261.63;
    }

    _pluckNext() {
      if (!this.active || !this.context || !this.master) return;
      // Classic 4-string cycle: Mandra Pa, Madhya Sa, Madhya Sa, Mandra Sa
      const ratios = [0.75, 1.0, 1.0, 0.5];
      const freq = this.sa * ratios[this.stringIndex % 4];
      this.stringIndex++;
      const now = this.context.currentTime + 0.02;
      const dur = 3.2;

      const filter = this.context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(freq * 4.5, now);
      filter.frequency.exponentialRampToValueAtTime(freq * 1.9, now + dur);

      const env = this.context.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.32, now + 0.14);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      const osc1 = this.context.createOscillator();
      const osc2 = this.context.createOscillator();
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 1.0015, now); // subtle jawari shimmer

      const mix1 = this.context.createGain();
      const mix2 = this.context.createGain();
      mix1.gain.value = 0.25;
      mix2.gain.value = 0.75;

      osc1.connect(mix1).connect(filter);
      osc2.connect(mix2).connect(filter);
      filter.connect(env).connect(this.master);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.05);
      osc2.stop(now + dur + 0.05);
    }

    stop() {
      this.active = false;
      clearInterval(this.timer);
      this.timer = 0;
      if (this.context) {
        const ctx = this.context;
        this.context = null;
        this.master = null;
        ctx.close().catch(() => {});
      }
    }
  }

  // Normalize L: lines for live rendering while preserving exact 1-to-1 line numbers:
  // - strips stray | / || bar tokens users accidentally type in lyrics
  // - pads short lyric lines with "_" while the user is mid-sentence
  // - trims extra lyric tokens beyond the swara count so live preview never crashes
  // - blanks empty "S:" placeholder rows (and their paired L:) until swaras are entered
  function normalizeSourceForRender(source) {
    const lines = String(source || '').replace(/\r\n/g, '\n').split('\n');
    const out = lines.slice();

    for (let i = 0; i < lines.length; i++) {
      const swMatch = /^\s*S:[ \t]*(.*)$/i.exec(lines[i]);
      if (!swMatch) continue;

      let body = swMatch[1].trim();
      const labelM = /^"(?:\\.|[^"\\])*"\s*(.*)$/.exec(body);
      if (labelM) body = labelM[1].trim();
      const swTokens = tokenizeSwaraLine(body).filter((t) => t !== '|' && t !== '||' && t !== '(' && t !== ')');
      const expected = swTokens.length;

      // Collect paired L: lines directly following this S: line (skipping blank lines / T: / TL:)
      let j = i + 1;
      const lyricLineIndices = [];
      const timingLineIndices = [];
      while (j < lines.length) {
        const t = lines[j].trim();
        if (!t) { j++; continue; }
        if (/^L:/i.test(t)) { lyricLineIndices.push(j); j++; continue; }
        if (/^(T|TL):/i.test(t)) { timingLineIndices.push(j); j++; continue; }
        break;
      }

      if (expected === 0) {
        // Placeholder empty S: line (e.g. just clicked + Phrase) -> keep blank line so line numbers stay identical
        out[i] = '';
        for (const li of lyricLineIndices) out[li] = '';
        for (const ti of timingLineIndices) out[ti] = '';
        continue;
      }

      for (const li of lyricLineIndices) {
        const lMatch = /^\s*L:[ \t]*(.*)$/i.exec(lines[li]);
        const rawLyric = lMatch ? lMatch[1].trim() : '';
        if (!rawLyric) {
          out[li] = '';
          continue;
        }
        const cleaned = tokenizeLyricLine(rawLyric).filter((tok) => tok !== '|' && tok !== '||');
        if (!cleaned.length) {
          out[li] = '';
          continue;
        }
        const fitted = cleaned.slice(0, expected);
        while (fitted.length < expected) fitted.push('_');
        out[li] = 'L: ' + fitted.join(' ');
      }
    }
    return out.join('\n');
  }

  window.SwaralipiMusic = Object.freeze({
    RAGA_SCALES,
    TALA_INFO,
    getTalaInfo,
    tokenizeSwaraLine,
    tokenizeLyricLine,
    countSwaraBeats,
    parseDocument,
    serializeDocument,
    normalizeSourceForRender,
    alignNotation,
    swaraFrequency,
    scheduleCarnaticNote,
    scheduleMetronomeTick,
    TamburaDrone
  });
})();
