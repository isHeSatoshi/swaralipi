(() => {
  'use strict';
  const results = [];
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const test = async (name, fn) => {
    try { await fn(); results.push({ name, pass: true }); }
    catch (error) { results.push({ name, pass: false, error: error.message }); }
  };

  window.runCmntTests = async (frame) => {
    results.length = 0;
    const app = frame.contentWindow;
    const doc = frame.contentDocument;
    const original = `Tala: Adi\nDefaultSpeed: 1\nHeading: "Sarali Varisai",bold,center,20\nLanguage: english\nHeading: "Arohana",bold,left,14\nS: s r g m | p d n s' ||\nL: Sa Ri Ga Ma Pa Dha Ni Sā\nS: s' n d p | m g r s ||\nL: Sā Ni Dha Pa Ma Ga Ri Sa`;
    app.CMNTLocal.load(original, 'sarali-varisai.cmnt.txt');
    const source = (body) => `Tala: Adi\n${body}`;

    await test('Default notation renders a paginated song', async () => {
      assert(app.CMNTLocal.song, 'No song model');
      assert(doc.querySelectorAll('#Workspace .Page').length === 1, 'Expected one page');
      assert(doc.querySelector('#Workspace').textContent.includes('Sarali Varisai'), 'Missing title');
      assert(app.CMNTLocal.events().length === 16, 'Expected sixteen swaras');
      assert(app.CMNTLocal.events()[0].units === 0.5, 'Incorrect medium-speed duration');
      assert(app.CMNTLocal.events()[7].octave === 1, 'Missing upper octave');
    });

    await test('Parser reports line errors without replacing last good preview', async () => {
      const before = doc.querySelector('#Workspace').innerHTML;
      app.CMNTLocal.load('Tala: Adi\nS: x');
      assert(!doc.querySelector('#errorBanner').hidden, 'Error banner not shown');
      assert(doc.querySelector('#errorText').textContent.includes('Line 2'), 'Wrong error line');
      assert(doc.querySelector('#Workspace').innerHTML === before, 'Last good preview was replaced');
      assert(app.CMNTLocal.lastGoodSource === original, 'Last good source changed');
    });

    await test('All five lyric transliteration modes render', async () => {
      for (const language of ['english', 'tamil', 'kannada', 'telugu', 'sanskrit']) {
        app.CMNTLocal.load(source(`Language: ${language}\nS: s r g m p d n s'\nL: Sa Ri Ga Ma Pa Dha Ni Sā`));
        assert(app.CMNTLocal.song, `${language} did not parse`);
        assert(doc.querySelector('#Workspace').textContent.trim().length > 0, `${language} rendered empty`);
        assert(doc.querySelector('#errorBanner').hidden, `${language} showed an error`);
      }
    });

    await test('Gamaka images and manual tala markers work', async () => {
      app.CMNTLocal.load(source(String.raw`S: s~ r^ g/ m\ p d n s'`));
      assert(doc.querySelectorAll('#Workspace img').length >= 4, 'Expected rendered gamaka images');
      app.CMNTLocal.load('Tala: Manual\nS: s r g | m p d ||\nL: Sa Ri Ga Ma Pa Dha');
      assert(app.CMNTLocal.song, 'Manual tala did not parse');
      assert(doc.querySelector('#Workspace').textContent.includes('|'), 'Manual bar markers missing');
    });

    await test('Standalone HTML embeds images and editable source', async () => {
      app.CMNTLocal.load(source('Heading: "Export test",bold,center,18\n' + String.raw`S: s~ r^ g/ m\ `));
      const html = app.CMNTLocal.exportHtml();
      assert(html.includes('data:image/png;base64,'), 'Images are not embedded');
      assert(!html.includes('vendor/cmnt/assets/'), 'Export retains external asset paths');
      assert(html.includes('Editable CMNT source'), 'Editable source missing');
      assert(html.includes('Export test'), 'Title missing');
    });

    await test('Rendered rich text cannot inject handlers or scripts', async () => {
      app.CMNTLocal.load(source('Heading: "<img src=x onerror=window.pwned=1><script>window.pwned=1</script>",bold,center,18\nS: s r g m'));
      assert(!doc.querySelector('#Workspace [onerror]'), 'Event handler survived sanitizing');
      assert(!doc.querySelector('#Workspace script'), 'Script survived sanitizing');
      assert(!app.pwned, 'Injected code executed');
    });

    await test('Linked audio accepts T and TL timing directives', async () => {
      app.CMNTLocal.load(source('Audio: recording.mp3\nS: s r g m p d n s\'\nL: Sa Ri Ga Ma Pa Dha Ni Sā\nT: 0.0 0.5 1.0 1.5 2.0 2.5 3.0 3.5\nTL: 0.0 0.5 1.0 1.5 2.0 2.5 3.0 3.5'));
      assert(!doc.querySelector('#audioPanel').hidden, 'Audio panel not shown');
      assert(doc.querySelectorAll('#Workspace .audio-seek').length >= 16, 'Timing markers were not attached');
    });

    await test('Align pads lyric columns without changing notation', async () => {
      const raw = 'Tala: Manual\nS: s r | m~ ( p d ) n ||\nL: Sa Ri Ma Pa Dha Ni\nT: 0 1 2 3 4 5';
      const aligned = app.CMNTLocal.align(raw);
      const rows = aligned.split('\n');
      assert(rows[0] === 'Tala: Manual', 'Align changed an unrelated directive');
      [['s', 'Sa'], ['r', 'Ri'], ['m~', 'Ma'], ['p', 'Pa'], ['d', 'Dha'], ['n', 'Ni']].forEach(([swara, lyric]) => {
        assert(rows[1].indexOf(swara) === rows[2].indexOf(lyric), `Misaligned ${swara} and ${lyric}`);
      });
      assert(JSON.stringify(rows[1].split(/\s+/)) === JSON.stringify(['S:', 's', 'r', '|', 'm~', '(', 'p', 'd', ')', 'n', '||']), 'Align changed structural tokens');
      assert(app.CMNTLocal.align(aligned) === aligned, 'Align is not idempotent');
      const extra = app.CMNTLocal.align('S: "1)" s r\nL: Sa Ri Extra');
      assert(extra.includes('Extra'), 'Align dropped an extra lyric token');
      assert(extra.split('\n')[0].includes('"1)"'), 'Align changed the sangati label');
      app.CMNTLocal.load(raw);
      doc.querySelector('#alignButton').click();
      assert(doc.querySelector('#rawContents').value === aligned, 'Align toolbar action did not update source');
    });

    await test('Assist replaces the directive at the saved editor selection', async () => {
      app.CMNTLocal.load(source('S: s r g m'));
      const input = doc.querySelector('#rawContents');
      input.focus();
      input.setSelectionRange(2, 2);
      doc.querySelector('#assistButton').click();
      doc.querySelector('#assistContent [data-assist-index="1"]').click();
      assert((input.value.match(/Tala:/g) || []).length === 1, 'Assist duplicated the directive');
      assert(!doc.querySelector('#assistDialog').open, 'Assist did not close');
    });

    await test('Draft is persisted in browser local storage', async () => {
      app.CMNTLocal.load(source('Heading: "Persistent draft",bold,center,18\nS: s r g m'), 'draft-test.cmnt.txt');
      const draft = JSON.parse(app.localStorage.getItem('cmnt.local.draft.v1'));
      assert(draft.source.includes('Persistent draft'), 'Source was not saved');
      assert(draft.file === 'draft-test.cmnt.txt', 'Filename was not saved');
    });

    await test('English and Kannada UI language switch updates chrome and status live', async () => {
      app.CMNTLocal.setUiLang('kn');
      assert(doc.documentElement.lang === 'kn', 'HTML lang did not switch to kn');
      assert(doc.querySelector('#brandTitle').textContent.includes('ಸ್ವರಲಿಪಿ'), 'Brand title did not switch to Kannada');
      assert(doc.querySelector('#renderStatus').textContent.includes('ಪುಟ'), 'Render status did not switch to Kannada');
      app.CMNTLocal.setUiLang('en');
      assert(doc.documentElement.lang === 'en', 'HTML lang did not switch back to en');
      assert(doc.querySelector('#brandTitle').textContent === 'Swaralipi', 'Brand title did not switch back to English');
      assert(doc.querySelector('#renderStatus').textContent.includes('page'), 'Render status did not switch back to English');
    });

    await test('Book, Grid, and Classic sheet styles all engrave cleanly', async () => {
      const kanukontini = app.SwaralipiI18N.TEMPLATES.find((t) => t.id === 'kanukontini-kn');
      const gajananayutam = app.SwaralipiI18N.TEMPLATES.find((t) => t.id === 'gajananayutam-kn');

      app.CMNTLocal.load(kanukontini.source, kanukontini.file, { raga: kanukontini.raga, style: 'book' });
      assert(doc.querySelector('#Workspace .engraved-page.style-book'), 'Book style page missing');
      assert(doc.querySelectorAll('#Workspace .swara-sub').length >= 6, 'Subscript swarasthanas missing in Arohana/Avarohana');
      assert(doc.querySelectorAll('#Workspace .en-scale-high .en-dot-up').length >= 2, 'CSS octave dots missing on scale headings');
      assert(doc.querySelectorAll('#Workspace .en-speed-group').length >= 4, 'Speed group underlines missing');

      app.CMNTLocal.load(gajananayutam.source, gajananayutam.file, { raga: gajananayutam.raga, style: 'grid' });
      assert(doc.querySelector('#Workspace .engraved-page.style-grid'), 'Grid style page missing');
      assert(doc.querySelectorAll('#Workspace .en-sec-bars').length >= 2, 'Grid style || section || bars missing');
      assert(doc.querySelectorAll('#Workspace .en-bar-double').length >= 4, 'Grid style double avartana bars missing');

      app.CMNTLocal.setSheetStyle('classic');
      assert(doc.querySelector('#Workspace table.song'), 'Classic CMNT table view missing');
      app.CMNTLocal.setSheetStyle('book');
    });

    await test('Easy Mode syncs cleanly with Text Mode without directive clutter', async () => {
      const kanukontini = app.SwaralipiI18N.TEMPLATES.find((t) => t.id === 'kanukontini-kn');
      app.CMNTLocal.setMode('easy');
      app.CMNTLocal.load(kanukontini.source, kanukontini.file, { style: 'book' });
      assert(doc.querySelector('#easyLanguage').value === 'kannada', 'Score script did not detect kannada');
      assert(doc.querySelectorAll('#easyCards .card-raw').length === 0, 'Language directive leaked as raw card');

      const titleInput = doc.querySelector('#easyTitle');
      titleInput.value = 'Edited Kriti Title';
      titleInput.dispatchEvent(new Event('input', { bubbles: true }));
      assert(doc.querySelector('#rawContents').value.includes('Heading: "Edited Kriti Title"'), 'Easy title edit did not update raw CMNT source');
    });

    await test('Score Focus Mode expands preview pane to full width', async () => {
      app.CMNTLocal.setMode('score');
      assert(doc.body.dataset.mode === 'score', 'Body mode attribute not set to score');
      assert(app.getComputedStyle(doc.querySelector('.editor-pane')).display === 'none', 'Editor pane not hidden in Score mode');
      assert(app.getComputedStyle(doc.querySelector('#splitter')).display === 'none', 'Splitter not hidden in Score mode');
      const cols = app.getComputedStyle(doc.querySelector('#workspaceGrid')).gridTemplateColumns.trim().split(/\s+/);
      assert(cols.length === 1, 'Workspace grid should collapse to a single full-width column in Score mode');
      app.CMNTLocal.setMode('easy');
    });

    await test('Raga scale synthesizer and beat counter compute accurate values', async () => {
      const { swaraFrequency, countSwaraBeats } = app.SwaralipiMusic;
      const rMmg = swaraFrequency('r', 0, false, false, 261.63, 'mayamalavagowla');
      const rBilahari = swaraFrequency('r', 0, false, false, 261.63, 'bilahari');
      assert(rBilahari > rMmg * 1.04, 'Bilahari R2 should be higher pitch than Mayamalavagowla R1');
      assert(countSwaraBeats("s r g m | p d n s' ||", 1).beats === 4, 'Medium speed 8 swaras should equal 4 beats');
      assert(countSwaraBeats("s r g m | p d n s' ||", 0).beats === 8, 'Slow speed 8 swaras should equal 8 beats');
    });

    await test('All built-in English and Kannada templates parse and render cleanly', async () => {
      for (const tpl of app.SwaralipiI18N.TEMPLATES) {
        app.CMNTLocal.load(tpl.source, tpl.file, { raga: tpl.raga, style: tpl.style || 'book' });
        assert(doc.querySelector('#errorBanner').hidden, `Template ${tpl.id} showed an error`);
        assert(doc.querySelectorAll('#Workspace .Page').length >= 1, `Template ${tpl.id} rendered no pages`);
        assert(app.CMNTLocal.events().length > 0, `Template ${tpl.id} produced no playable swara events`);
      }
    });

    await test('Live typing tolerance handles partial lyrics, extra lyrics, stray bars in L:, and empty S:', async () => {
      // Exact scenario from user screenshot: stray || in L: causing 9 tokens for 8 swaras
      app.CMNTLocal.load("Tala: Adi\nDefaultSpeed: 1\nS: s r g m | p d n s' ||\nL: Sa Ri Ga Ma Pa Dha Ni Sā | ||");
      assert(doc.querySelector('#errorBanner').hidden, 'Stray bars in L: should not trigger a fatal error');
      assert(doc.querySelectorAll('#Workspace .Page').length === 1, 'Score should still render with stray bars in L:');

      // Partial lyrics mid-typing (3 lyrics for 8 swaras)
      app.CMNTLocal.load("Tala: Adi\nDefaultSpeed: 1\nS: s r g m | p d n s' ||\nL: Sa Ri Ga");
      assert(doc.querySelector('#errorBanner').hidden, 'Partial lyrics should not trigger a fatal error');
      assert(doc.querySelectorAll('#Workspace .Page').length === 1, 'Score should render while user is halfway through typing lyrics');

      // Empty placeholder phrase (right after clicking + Phrase)
      app.CMNTLocal.load("Tala: Adi\nDefaultSpeed: 1\nS: s r g m | p d n s' ||\nL: Sa Ri Ga Ma Pa Dha Ni Sā\nS: ");
      assert(doc.querySelector('#errorBanner').hidden, 'Empty placeholder S: should not trigger a fatal error');
    });

    await test('Swara keypad targets the Swara input even when cursor is in Lyrics', async () => {
      app.CMNTLocal.setMode('easy');
      app.CMNTLocal.load("Tala: Adi\nDefaultSpeed: 1\nS: s r g m\nL: Sa Ri Ga Ma");
      const lyInput = doc.querySelector('#easyCards .lyric-input');
      const swInput = doc.querySelector('#easyCards .swara-input');
      lyInput.focus();
      const beforeLy = lyInput.value;
      const beforeSw = swInput.value;
      doc.querySelector('#swaraKeypad [data-insert="|| "]').click();
      assert(lyInput.value === beforeLy, 'Swara keypad wrongly inserted into Lyrics input');
      assert(swInput.value.includes('||') && swInput.value !== beforeSw, 'Swara keypad did not redirect to Swara input');
    });

    app.CMNTLocal.setUiLang('en');
    app.CMNTLocal.setMode('easy');
    app.CMNTLocal.setSheetStyle('book');
    app.CMNTLocal.load(original, 'sarali-varisai.cmnt.txt');
    renderResults();
    return results;
  };

  function renderResults() {
    const list = document.querySelector('#results');
    list.innerHTML = results.map((result) => `<li class="${result.pass ? 'pass' : 'fail'}"><strong>${result.pass ? 'PASS' : 'FAIL'}</strong> ${result.name}${result.error ? `<small>${result.error}</small>` : ''}</li>`).join('');
    document.querySelector('#summary').textContent = `${results.filter((r) => r.pass).length}/${results.length} checks passed`;
    document.querySelector('#run').disabled = false;
  }

  document.querySelector('#run').addEventListener('click', async () => {
    document.querySelector('#run').disabled = true;
    document.querySelector('#summary').textContent = 'Running…';
    await window.runCmntTests(document.querySelector('#app'));
  });
  document.querySelector('#app').addEventListener('load', (event) => {
    const check = () => {
      if (event.target.contentWindow.CMNTLocal) document.querySelector('#run').disabled = false;
      else setTimeout(check, 50);
    };
    check();
  });
})();
