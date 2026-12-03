(() => {
  'use strict';

  const I18N = {
    en: {
      appName: 'Swaralipi',
      appSub: 'Carnatic Notation',
      brandGlyph: 'Sā',
      localBadge: 'Offline · Local',
      modeEasy: 'Easy',
      modeText: 'Text',
      modeScore: 'Score',
      songs: 'Songs',
      newSong: 'New',
      open: 'Open',
      save: 'Save',
      export: 'Export',
      print: 'Print',
      assist: 'Guide',
      about: 'About',
      themeToggle: 'Switch light or dark theme',
      play: 'Play',
      stop: 'Stop',
      practiceSettings: 'Audio & Practice',
      tempo: 'Tempo',
      bpm: 'BPM',
      shruti: 'Shruti',
      raga: 'Raga',
      tambura: 'Tambura drone',
      metronome: 'Tala click',
      playPhrase: 'Play this phrase',
      scoreScript: 'Score script',
      sheetStyle: 'Style',
      styleBook: 'Book',
      styleGrid: 'Grid',
      styleClassic: 'Classic',
      styleBookTip: 'Traditional book engraving (crimson headings, navy swaras, underlines)',
      styleGridTip: 'Boxed beat grid with double vermilion bars',
      styleClassicTip: 'Original CMNT v1.4 table layout',
      arohanaBtn: '+ Arohana',
      scriptNames: {
        english: 'English',
        kannada: 'ಕನ್ನಡ (Kannada)',
        tamil: 'தமிழ் (Tamil)',
        telugu: 'తెలుగు (Telugu)',
        sanskrit: 'संस्कृतम् (Sanskrit)'
      },
      titlePlaceholder: 'Song title',
      tala: 'Tala',
      speed: 'Speed',
      moreSettings: 'Page & Style',
      lessSettings: 'Hide Style',
      layout: 'Layout',
      layoutOptions: { kriti: 'Kriti', varnam: 'Varnam', gitam: 'Gitam' },
      width: 'Width',
      widthOptions: { compact: 'Compact', fullwidth: 'Full width' },
      orientation: 'Page',
      orientationOptions: { portrait: 'Portrait', landscape: 'Landscape' },
      speedMarks: 'Speed lines',
      speedMarksOptions: { Above: 'Above', Below: 'Below' },
      speedOptions: { 0: '1 · Slow', 1: '2 · Medium', 2: '3 · Fast' },
      addPhrase: '+ Phrase',
      addSection: '+ Section',
      addLyricRow: '+ Lyric row',
      align: 'Align',
      typeset: 'Typeset',
      copySource: 'Copy',
      livePreview: 'Live preview',
      keypad: 'Swara pad',
      swaraLabel: 'Swaras',
      lyricLabel: 'Lyrics',
      sectionLabel: 'Section',
      marginLabelPlaceholder: '# / 1',
      swaraPlaceholder: "e.g. s r g m | p d n s' ||",
      lyricPlaceholder: 'One syllable per swara (use _ for blank)',
      lyricPlaceholderKn: 'Type Kannada (ಸ ರಿ ಗ ಮ) or phonetic (sa ri ga ma)',
      sectionPlaceholder: 'e.g. Pallavi, Anupallavi, Charanam',
      advancedDirective: 'Directive',
      moveUp: 'Move up',
      moveDown: 'Move down',
      duplicate: 'Duplicate',
      delete: 'Delete',
      undo: 'Undo',
      redo: 'Redo',
      beatsOk: '{n}/{t} beats',
      beatsCount: '{n} beats',
      beatsMismatch: '{n}/{t} beats',
      beatsMatchTip: 'Matches {t}-beat {tala} cycle',
      beatsDiffTip: '{tala} cycle is {t} beats (currently {n})',
      pairPreview: 'Note alignment',
      unmatchedLyrics: '+{n} extra lyrics',
      missingLyrics: '{n} notes without lyrics',
      statusReady: 'Ready',
      statusEmpty: 'Empty',
      statusEditing: 'Updating…',
      statusPending: 'Update pending',
      statusError: 'Needs fix',
      statusPages: '{n} {unit}',
      pageSingular: 'page',
      pagePlural: 'pages',
      savedLocally: 'Saved locally',
      saving: 'Saving…',
      sessionOnly: 'Session only',
      errorTitle: 'Could not typeset yet',
      goToLine: 'Go to line',
      dismiss: 'Dismiss',
      linePrefix: 'Line {n}',
      emptyScoreHint: 'Add a phrase on the left to see your engraved Carnatic score here.',
      clickToPlayHint: 'Click any swara to play from that note',
      zoomFit: 'Fit',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      exportSourceTitle: 'Notation source (.cmnt.txt)',
      exportSourceDesc: 'Editable plain text compatible with CMNT v1.4',
      exportHtmlTitle: 'Standalone HTML',
      exportHtmlDesc: 'Self-contained offline page with embedded marks',
      exportPrintTitle: 'Print / Save PDF',
      exportPrintDesc: 'Clean print layout with score pages only',
      linkedRecording: 'Linked recording',
      useLocalAudio: 'Use local audio',
      libraryTitle: 'Songs & Templates',
      libraryKicker: 'LOCAL LIBRARY',
      mySongsTab: 'My Songs',
      templatesTab: 'Templates',
      newBlank: 'New blank notation',
      openFile: 'Open file…',
      noSavedSongs: 'No saved songs yet. Your active notation is saved automatically.',
      saveToLibrary: 'Save copy to My Songs',
      currentBadge: 'Active',
      openTemplate: 'Open',
      deleteSongConfirm: 'Delete "{name}" from My Songs?',
      newDialogKicker: 'START FRESH',
      newDialogTitle: 'New notation',
      newTitleLabel: 'Song title',
      newTitleDefault: 'Untitled notation',
      newTitleSize: 'Title size',
      newLyricLang: 'Score script',
      newIncludeExample: 'Include a starter phrase',
      cancel: 'Cancel',
      createNotation: 'Create notation',
      assistKicker: 'NOTATION GUIDE',
      assistTitle: 'Quick Reference',
      assistSearchPlaceholder: 'Search directives, swaras, gamakas, or examples…',
      assistTabDirectives: 'Directives',
      assistTabSwaras: 'Swaras & Marks',
      assistTabExamples: 'Examples',
      assistTabKannada: 'Kannada Typing',
      assistFooter: 'Click any item to insert it. Press Tab in Text mode for completions.',
      assistEmpty: 'No matching help items found.',
      aboutKicker: 'ABOUT',
      aboutTitle: 'Swaralipi · CMNT Local',
      aboutLead: 'A calm, offline Carnatic music notation studio built on Arun K’s classic Carnatic Music Notation Typesetter v1.4 engine.',
      aboutPoints: [
        'Works 100% locally in your browser — no account, server, or internet needed.',
        'Full bilingual English and Kannada interface, with bundled offline Kannada fonts.',
        'Visual Easy editor synced live with full CMNT v1.4 raw notation text.',
        'Raga-aware melody playback, local Tambura shruti drone, and tala beat counter.'
      ],
      aboutLicense: 'Original notation engine copyright © 2007 Arun K. Distributed under GNU GPL v3 or later.',
      dropHint: 'Drop a .cmnt.txt or legacy .xml file to open',
      keypadOctaveUp: 'High',
      keypadOctaveDown: 'Low',
      keypadDouble: '2× Long',
      keypadGroup: 'Fast ( )',
      keypadPause1: 'Pause ,',
      keypadPause2: 'Hold ;',
      keypadKampitam: 'Kampitam ~',
      keypadNokku: 'Nokku ^',
      keypadUp: 'Jaaru ↑ /',
      keypadDown: 'Jaaru ↓ \\',
      keypadEnd: 'End -',
      keypadBar: 'Bar |',
      keypadEndBar: 'End ||',
      keypadSpace: 'Space',
      sectionPresets: ['Pallavi', 'Anupallavi', 'Charanam', 'Chittaswaram'],
      toasts: {
        draftRestored: 'Draft restored locally',
        savedFile: 'Saved {name}',
        openedFile: 'Opened {name}',
        fileTooBig: 'Choose a notation file smaller than 2 MB.',
        openFailed: 'Could not open that file.',
        created: 'New notation created',
        exported: 'Exported {name}',
        copied: 'Notation copied to clipboard',
        aligned: 'Aligned {n} {unit}',
        alreadyAligned: 'Columns are already aligned',
        nothingToAlign: 'Add a swara row with lyrics first.',
        addSwarasFirst: 'Add some swaras before playing.',
        noWebAudio: 'Web Audio is not supported in this browser.',
        playbackFailed: 'Could not start melody playback.',
        localAudioLinked: 'Local audio linked for this session',
        pressPlayAudio: 'Press play on the audio bar to listen.',
        savedToLibrary: 'Saved "{name}" to My Songs',
        loadedSong: 'Loaded "{name}"',
        deletedSong: 'Deleted "{name}"',
        tamburaOn: 'Tambura drone on ({shruti})',
        tamburaOff: 'Tambura drone off',
        undone: 'Undid last change',
        redone: 'Redid change',
        langSwitched: 'Interface switched to English'
      },
      groupSingular: 'phrase',
      groupPlural: 'phrases',
      linesUnit: '{n} lines',
      cursorFmt: 'Ln {l}, Col {c}',
      kannadaGuide: [
        { code: 'ಸ ರಿ ಗ ಮ ಪ ದ ನಿ ಸಾ', description: 'You can type or paste Unicode Kannada directly in headings and lyrics — it renders cleanly as-is.' },
        { code: 's r g m p d n s\'', description: "Swara rows always use s r g m p d n. When Score script is Kannada, they automatically typeset as ಸ ರಿ ಗ ಮ ಪ ದ ನಿ ಸ'." },
        { code: 'sa ri ga ma pa da ni sA', description: 'Phonetic typing is case-sensitive: lowercase s = ಸ, capital S = ಶ, lowercase a = ಅ, capital A = ಆ.' },
        { code: 'srI gaNa nAtha', description: 'Retroflex letters use capitals: T=ಟ, D=ಡ, N=ಣ, L=ಳ. Dental letters are lowercase: t=ತ, d=ದ, n=ನ, l=ಲ.' },
        { code: 'laM bO da ra', description: 'Capital M adds anuswara (ಂ). Long vowels use capitals: A=ಆ, I=ಈ, U=ಊ, E=ಏ, O=ಓ.' },
        { code: 'ka kha ga gha | ca cha ja jha', description: 'Aspirated consonants add h: kha=ಖ, gha=ಘ, dha=ಧ, bha=ಭ, pha=ಫ.' }
      ],
      assistDirectives: [
        { code: 'Tala: Adi', description: 'Sets the tala cycle. Supports Adi, Adi2Kalai, Roopaka, RoopakaCapu, MisraCapu, KhandaCapu, Triputa, Dhruva, Matya, Ata, Jhampa, Eka, and Manual.' },
        { code: 'DefaultSpeed: 1', description: 'Initial speed: 0 (1st speed / slow), 1 (2nd speed / medium), or 2 (3rd speed / fast).' },
        { code: 'Heading: "Pallavi",bold,left,14', description: 'Section or title heading with bold/italic, left/center/right alignment, and font size.' },
        { code: 'Language: kannada', description: 'Script for following notation: english, kannada, tamil, telugu, or sanskrit.' },
        { code: 'S: s r g m | p d n s\' ||', description: 'Swara row. Add an optional quoted margin label first, e.g. S: "1)" s r g m.' },
        { code: 'L: Sa Ri Ga Ma Pa Dha Ni Sā', description: 'Lyric row — one token per counted swara. Use _ for a blank beat. Add multiple L: rows if needed.' },
        { code: 'Layout: Kriti,Compact', description: 'Layout style (Kriti, Varnam, Gitam) and spacing (Compact or FullWidth). Place before Tala.' },
        { code: 'SpeedMarks: Above', description: 'Place speed bars Above or Below the swaras.' },
        { code: 'Orientation: Portrait', description: 'Portrait or Landscape page layout. Place before content.' },
        { code: 'PhraseEnds: Show', description: 'Phrase-ending marks: Show, Hide, Handle, or HandleThick.' },
        { code: 'Gati: Tisra', description: 'Switch gati (nadai): Catusra, Tisra, Khanda, Misra, or Sankirna.' },
        { code: 'SwaraPrefs: 12,rgb(0.0.0)', description: 'Change swara font size and color for following lines.' },
        { code: 'LyricPrefs: 11,rgb(0.0.128)', description: 'Change lyric font size and color for following lines.' },
        { code: 'SongBreak', description: 'Adds vertical spacing between sections.' },
        { code: 'Audio: recording.mp3', description: 'Link an audio file and sync notation with T: and TL: timestamp rows.' },
        { code: 'T: 0.0 0.5 1.0 1.5', description: 'Timestamps in seconds for swaras in the preceding S: row.' },
        { code: 'TL: 0.0 0.5 1.0 1.5', description: 'Timestamps in seconds for lyrics in the preceding L: row.' }
      ],
      assistSwaras: [
        { code: 's r g m p d n', description: 'Short swaras (1 unit). Use sa ri ga ma pa da ni for double-length (2 units).', token: true },
        { code: "s' s`", description: "Upper octave (tara sthayi) with apostrophe ', lower octave (mandra sthayi) with backtick `.", token: true },
        { code: 'r* g* m* d* n*', description: 'Anya swara / alternate variant mark.', token: true },
        { code: 's~ r^ g/ m\\', description: 'Gamakas: ~ kampitam, ^ nokku, / ascending jaaru, \\ descending jaaru.', token: true },
        { code: 's~~ r// m\\\\', description: 'Long kampitam, slow ascending jaaru, slow descending jaaru.', token: true },
        { code: 's(kampitam)', description: 'Custom text gamaka shown above the swara.', token: true },
        { code: '( s r g m )', description: 'Speed group — plays notes inside one speed faster.', token: true },
        { code: ', ;', description: 'Pauses / karvai: comma (1 unit), semicolon (2 units).', token: true },
        { code: '= _ __', description: 'Continuation dots (=), 1-unit empty (_), 2-unit empty (__).', token: true },
        { code: 's- r- g-', description: 'Phrase-ending marker (shown per PhraseEnds setting).', token: true },
        { code: '| ||', description: 'Barlines for Manual tala (automatic talas insert bars for you).', token: true }
      ],
      assistExamples: [
        {
          code: `Tala: Adi\nDefaultSpeed: 1\nHeading: "Sarali Varisai",bold,center,20\nLanguage: english\nS: s r g m | p d n s' ||\nL: Sa Ri Ga Ma Pa Dha Ni Sā`,
          description: 'Minimal Adi tala notation with English lyrics.',
          example: true
        },
        {
          code: `Tala: Adi\nDefaultSpeed: 1\nHeading: "ಸರಳಿ ವರಿಸೆ",bold,center,20\nLanguage: kannada\nS: s r g m | p d n s' ||\nL: ಸ ರಿ ಗ ಮ ಪ ದ ನಿ ಸಾ`,
          description: 'Kannada script notation with Unicode Kannada lyrics.',
          example: true
        },
        {
          code: `Tala: Adi\nDefaultSpeed: 1\nHeading: "Octaves & Gamakas",bold,center,18\nS: s\` s s' s~ r^ g/ m\\\nL: Sa Sa Sa Sa Ri Ga Ma`,
          description: 'Lower/upper octaves and predefined gamaka marks.',
          example: true
        },
        {
          code: `Tala: Manual\nHeading: "Free Notation",bold,center,18\nS: s r g | m p d ||\nL: Sa Ri Ga Ma Pa Dha`,
          description: 'Manual tala with explicit barlines.',
          example: true
        },
        {
          code: `Tala: Adi\nHeading: "Audio-linked notation",bold,center,18\nAudio: recording.mp3\nS: s r g m p d n s'\nL: Sa Ri Ga Ma Pa Dha Ni Sā\nT: 0.0 0.5 1.0 1.5 2.0 2.5 3.0 3.5\nTL: 0.0 0.5 1.0 1.5 2.0 2.5 3.0 3.5`,
          description: 'Synchronized audio timestamps (click “Use local audio” to load an MP3/WAV).',
          example: true
        }
      ],
      talas: {
        Adi: 'Adi (8)',
        Adi2Kalai: 'Adi · 2 Kalai (16)',
        Roopaka: 'Rupaka (6)',
        RoopakaCapu: 'Rupaka Chapu (3)',
        MisraCapu: 'Misra Chapu (7)',
        KhandaCapu: 'Khanda Chapu (5)',
        Triputa: 'Triputa (7)',
        Dhruva: 'Dhruva (14)',
        Matya: 'Matya (10)',
        Ata: 'Ata (14)',
        Jhampa: 'Jhampa (10)',
        Eka: 'Eka (4)',
        Manual: 'Manual (Free)'
      },
      ragas: {
        mayamalavagowla: 'Mayamalavagowla (15)',
        bilahari: 'Bilahari',
        jayantasri: 'Jayantasri',
        chakravaka: 'Chakravaka (16)',
        shankarabharanam: 'Shankarabharanam (29)',
        kalyani: 'Kalyani (65)',
        mohanam: 'Mohanam',
        malahari: 'Malahari',
        kharaharapriya: 'Kharaharapriya (22)',
        harikambhoji: 'Harikambhoji (28)',
        hamsadhwani: 'Hamsadhwani',
        kamboji: 'Kamboji',
        saveri: 'Saveri',
        shuddhasaveri: 'Shuddha Saveri',
        abhogi: 'Abhogi',
        bhairavi: 'Bhairavi',
        natabhairavi: 'Natabhairavi (20)'
      },
      shrutis: {
        '220': 'A3 · 6 Kattai',
        '233.08': 'A♯3 · 6½',
        '246.94': 'B3 · 7 Kattai',
        '261.63': 'C4 · 1 Kattai',
        '277.18': 'C♯4 · 1½',
        '293.66': 'D4 · 2 Kattai',
        '311.13': 'D♯4 · 2½',
        '329.63': 'E4 · 3 Kattai',
        '349.23': 'F4 · 4 Kattai',
        '392.00': 'G4 · 5 Kattai'
      }
    },

    kn: {
      appName: 'ಸ್ವರಲಿಪಿ',
      appSub: 'ಕರ್ನಾಟಕ ಸಂಗೀತ',
      brandGlyph: 'ಸ',
      localBadge: 'ಆಫ್‌ಲೈನ್ · ಸ್ಥಳೀಯ',
      modeEasy: 'ಸುಲಭ',
      modeText: 'ಪಠ್ಯ',
      modeScore: 'ಸ್ವರಲಿಪಿ',
      songs: 'ಕೃತಿಗಳು',
      newSong: 'ಹೊಸದು',
      open: 'ತೆರೆ',
      save: 'ಉಳಿಸು',
      export: 'ರಫ್ತು',
      print: 'ಮುದ್ರಿಸು',
      assist: 'ಮಾರ್ಗದರ್ಶಿ',
      about: 'ಮಾಹಿತಿ',
      themeToggle: 'ಬೆಳಕು ಅಥವಾ ಕತ್ತಲೆ ಥೀಮ್ ಬದಲಿಸಿ',
      play: 'ಕೇಳಿ',
      stop: 'ನಿಲ್ಲಿಸಿ',
      practiceSettings: 'ನಾದ ಮತ್ತು ಅಭ್ಯಾಸ',
      tempo: 'ಲಯ',
      bpm: 'BPM',
      shruti: 'ಶ್ರುತಿ',
      raga: 'ರಾಗ',
      tambura: 'ತಂಬೂರ ಶ್ರುತಿ',
      metronome: 'ತಾಳ ನಾದ',
      playPhrase: 'ಈ ಪಂಕ್ತಿ ಕೇಳಿ',
      scoreScript: 'ಲಿಪಿ',
      sheetStyle: 'ಶೈಲಿ',
      styleBook: 'ಪುಸ್ತಕ',
      styleGrid: 'ಚೌಕ',
      styleClassic: 'ಮೂಲ',
      styleBookTip: 'ಶಾಸ್ತ್ರೀಯ ಪುಸ್ತಕ ಶೈಲಿ (ಕೆಂಪು ಶೀರ್ಷಿಕೆ, ನೀಲಿ ಸ್ವರಗಳು, ಕಾಲ ಗೆರೆಗಳು)',
      styleGridTip: 'ತಾಳ ಚೌಕ ಶೈಲಿ (ಜೋಡಿ ಕೆಂಪು ಗೆರೆಗಳ ಚೌಕ ವಿನ್ಯಾಸ)',
      styleClassicTip: 'ಮೂಲ CMNT v1.4 ವಿನ್ಯಾಸ',
      arohanaBtn: '+ ಆರೋಹಣ',
      scriptNames: {
        english: 'English (ಇಂಗ್ಲಿಷ್)',
        kannada: 'ಕನ್ನಡ',
        tamil: 'தமிழ் (ತಮಿಳು)',
        telugu: 'తెలుగు (ತೆಲುಗು)',
        sanskrit: 'संस्कृतम् (ಸಂಸ್ಕೃತ)'
      },
      titlePlaceholder: 'ಕೃತಿಯ ಶೀರ್ಷಿಕೆ',
      tala: 'ತಾಳ',
      speed: 'ಕಾಲ',
      moreSettings: 'ಪುಟ ಮತ್ತು ವಿನ್ಯಾಸ',
      lessSettings: 'ವಿನ್ಯಾಸ ಮುಚ್ಚಿ',
      layout: 'ವಿನ್ಯಾಸ',
      layoutOptions: { kriti: 'ಕೃತಿ', varnam: 'ವರ್ಣಂ', gitam: 'ಗೀತಂ' },
      width: 'ಅಗಲ',
      widthOptions: { compact: 'ಸಾಂದ್ರ', fullwidth: 'ಪೂರ್ಣ ಅಗಲ' },
      orientation: 'ಪುಟ',
      orientationOptions: { portrait: 'ಲಂಬ', landscape: 'ಅಡ್ಡ' },
      speedMarks: 'ಕಾಲ ಗೆರೆ',
      speedMarksOptions: { Above: 'ಮೇಲೆ', Below: 'ಕೆಳಗೆ' },
      speedOptions: { 0: '೧ · ವಿಳಂಬ', 1: '೨ · ಮಧ್ಯಮ', 2: '೩ · ದ್ರುತ' },
      addPhrase: '+ ಪಂಕ್ತಿ',
      addSection: '+ ವಿಭಾಗ',
      addLyricRow: '+ ಸಾಹಿತ್ಯ ಸಾಲು',
      align: 'ಜೋಡಿಸು',
      typeset: 'ರಚಿಸು',
      copySource: 'ನಕಲಿಸು',
      livePreview: 'ತಕ್ಷಣದ ನೋಟ',
      keypad: 'ಸ್ವರ ಫಲಕ',
      swaraLabel: 'ಸ್ವರ',
      lyricLabel: 'ಸಾಹಿತ್ಯ',
      sectionLabel: 'ವಿಭಾಗ',
      marginLabelPlaceholder: 'ಸಂ. / 1',
      swaraPlaceholder: "ಉದಾ. s r g m | p d n s' ||",
      lyricPlaceholder: 'ಪ್ರತಿ ಸ್ವರಕ್ಕೆ ಒಂದು ಅಕ್ಷರ (ಖಾಲಿಗೆ _)',
      lyricPlaceholderKn: 'ಕನ್ನಡದಲ್ಲಿ ಬರೆಯಿರಿ (ಸ ರಿ ಗ ಮ) ಅಥವಾ ಫೋನೆಟಿಕ್ (sa ri ga ma)',
      sectionPlaceholder: 'ಉದಾ. ಪಲ್ಲವಿ, ಅನುಪಲ್ಲವಿ, ಚರಣಂ',
      advancedDirective: 'ಆದೇಶ',
      moveUp: 'ಮೇಲೆ ಸರಿಸಿ',
      moveDown: 'ಕೆಳಗೆ ಸರಿಸಿ',
      duplicate: 'ನಕಲು ಮಾಡಿ',
      delete: 'ಅಳಿಸಿ',
      undo: 'ಹಿಂದಕ್ಕೆ',
      redo: 'ಮುಂದಕ್ಕೆ',
      beatsOk: '{n}/{t} ಅಕ್ಷರ',
      beatsCount: '{n} ಅಕ್ಷರ',
      beatsMismatch: '{n}/{t} ಅಕ್ಷರ',
      beatsMatchTip: '{tala} ತಾಳದ {t} ಅಕ್ಷರಗಳಿಗೆ ಸರಿಹೊಂದಿದೆ',
      beatsDiffTip: '{tala} ತಾಳಕ್ಕೆ {t} ಅಕ್ಷರ (ಈಗ {n})',
      pairPreview: 'ಸ್ವರ-ಸಾಹಿತ್ಯ ಜೋಡಣೆ',
      unmatchedLyrics: '+{n} ಹೆಚ್ಚುವರಿ ಸಾಹಿತ್ಯ',
      missingLyrics: '{n} ಸ್ವರಗಳಿಗೆ ಸಾಹಿತ್ಯವಿಲ್ಲ',
      statusReady: 'ಸಿದ್ಧ',
      statusEmpty: 'ಖಾಲಿ',
      statusEditing: 'ನವೀಕರಿಸುತ್ತಿದೆ…',
      statusPending: 'ನವೀಕರಣ ಬಾಕಿ',
      statusError: 'ಸರಿಪಡಿಸಿ',
      statusPages: '{n} {unit}',
      pageSingular: 'ಪುಟ',
      pagePlural: 'ಪುಟಗಳು',
      savedLocally: 'ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ',
      saving: 'ಉಳಿಸುತ್ತಿದೆ…',
      sessionOnly: 'ಈ ಅವಧಿಗೆ ಮಾತ್ರ',
      errorTitle: 'ಸ್ವರಲಿಪಿ ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ',
      goToLine: 'ಸಾಲಿಗೆ ಹೋಗಿ',
      dismiss: 'ಮುಚ್ಚಿ',
      linePrefix: 'ಸಾಲು {n}',
      emptyScoreHint: 'ಎಡಭಾಗದಲ್ಲಿ ಸ್ವರ ಪಂಕ್ತಿ ಸೇರಿಸಿ — ನಿಮ್ಮ ಮುದ್ರಣ ಸಿದ್ಧ ಸ್ವರಲಿಪಿ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.',
      clickToPlayHint: 'ಯಾವುದೇ ಸ್ವರದ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ ಅಲ್ಲಿಂದ ಕೇಳಿ',
      zoomFit: 'ಹೊಂದಿಸಿ',
      zoomIn: 'ದೊಡ್ಡದಾಗಿಸಿ',
      zoomOut: 'ಚಿಕ್ಕದಾಗಿಸಿ',
      exportSourceTitle: 'ಸ್ವರಲಿಪಿ ಪಠ್ಯ (.cmnt.txt)',
      exportSourceDesc: 'CMNT v1.4 ಜೊತೆ ಹೊಂದಿಕೊಳ್ಳುವ ಪಠ್ಯ ಕಡತ',
      exportHtmlTitle: 'ಸ್ವತಂತ್ರ HTML ಪುಟ',
      exportHtmlDesc: 'ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ತೆರೆಯಬಹುದಾದ ಸಂಪೂರ್ಣ ಸ್ವರಲಿಪಿ',
      exportPrintTitle: 'ಮುದ್ರಿಸು / PDF ಉಳಿಸು',
      exportPrintDesc: 'ಸ್ವರಲಿಪಿ ಪುಟಗಳನ್ನು ಮಾತ್ರ ಸ್ವಚ್ಛವಾಗಿ ಮುದ್ರಿಸಿ',
      linkedRecording: 'ಜೋಡಿಸಿದ ಧ್ವನಿಮುದ್ರಣ',
      useLocalAudio: 'ಸ್ಥಳೀಯ ಆಡಿಯೋ ಆಯ್ಕೆ',
      libraryTitle: 'ಕೃತಿಗಳು ಮತ್ತು ಮಾದರಿಗಳು',
      libraryKicker: 'ಸ್ಥಳೀಯ ಸಂಗ್ರಹ',
      mySongsTab: 'ನನ್ನ ಕೃತಿಗಳು',
      templatesTab: 'ಮಾದರಿಗಳು',
      newBlank: 'ಹೊಸ ಖಾಲಿ ಸ್ವರಲಿಪಿ',
      openFile: 'ಕಡತ ತೆರೆಯಿರಿ…',
      noSavedSongs: 'ಇನ್ನೂ ಉಳಿಸಿದ ಕೃತಿಗಳಿಲ್ಲ. ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಕೃತಿ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಉಳಿಯುತ್ತದೆ.',
      saveToLibrary: 'ನನ್ನ ಕೃತಿಗಳಲ್ಲಿ ಉಳಿಸು',
      currentBadge: 'ಪ್ರಸ್ತುತ',
      openTemplate: 'ತೆರೆ',
      deleteSongConfirm: '"{name}" ಕೃತಿಯನ್ನು ಅಳಿಸಬೇಕೆ?',
      newDialogKicker: 'ಹೊಸ ಆರಂಭ',
      newDialogTitle: 'ಹೊಸ ಸ್ವರಲಿಪಿ',
      newTitleLabel: 'ಕೃತಿಯ ಶೀರ್ಷಿಕೆ',
      newTitleDefault: 'ಹೊಸ ಸ್ವರಲಿಪಿ',
      newTitleSize: 'ಶೀರ್ಷಿಕೆ ಗಾತ್ರ',
      newLyricLang: 'ಸ್ವರಲಿಪಿ ಲಿಪಿ',
      newIncludeExample: 'ಆರಂಭಿಕ ಸ್ವರ ಪಂಕ್ತಿ ಸೇರಿಸಿ',
      cancel: 'ರದ್ದು',
      createNotation: 'ರಚಿಸಿ',
      assistKicker: 'ಸ್ವರಲಿಪಿ ಮಾರ್ಗದರ್ಶಿ',
      assistTitle: 'ತ್ವರಿತ ಸಹಾಯ',
      assistSearchPlaceholder: 'ಆದೇಶ, ಸ್ವರ, ಗಮಕ ಅಥವಾ ಉದಾಹರಣೆ ಹುಡುಕಿ…',
      assistTabDirectives: 'ಆದೇಶಗಳು',
      assistTabSwaras: 'ಸ್ವರ ಮತ್ತು ಚಿಹ್ನೆಗಳು',
      assistTabExamples: 'ಉದಾಹರಣೆಗಳು',
      assistTabKannada: 'ಕನ್ನಡ ಬರವಣಿಗೆ',
      assistFooter: 'ಸೇರಿಸಲು ಯಾವುದಾದರೂ ಅಂಶವನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ. ಪಠ್ಯ ಮೋಡ್‌ನಲ್ಲಿ Tab ಒತ್ತಿ.',
      assistEmpty: 'ಯಾವುದೇ ಹೊಂದಾಣಿಕೆ ಕಂಡುಬಂದಿಲ್ಲ.',
      aboutKicker: 'ಮಾಹಿತಿ',
      aboutTitle: 'ಸ್ವರಲಿಪಿ · CMNT Local',
      aboutLead: 'ಅರುಣ್ ಕೆ ಅವರ Carnatic Music Notation Typesetter v1.4 ಎಂಜಿನ್ ಆಧಾರಿತ, ಸಂಪೂರ್ಣ ಆಫ್‌ಲೈನ್ ಕರ್ನಾಟಕ ಸಂಗೀತ ಸ್ವರಲಿಪಿ ಸಾಧನ.',
      aboutPoints: [
        'ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ೧೦೦% ಸ್ಥಳೀಯವಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ — ಖಾತೆ ಅಥವಾ ಇಂಟರ್ನೆಟ್ ಬೇಡ.',
        'ಸಂಪೂರ್ಣ ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಇಂಟರ್‌ಫೇಸ್, ಆಫ್‌ಲೈನ್ ಕನ್ನಡ ಫಾಂಟ್‌ಗಳೊಂದಿಗೆ.',
        'ಸುಲಭ ದೃಶ್ಯ ಸಂಪಾದಕ ಮತ್ತು ಪೂರ್ಣ CMNT v1.4 ಪಠ್ಯ ಮೋಡ್.',
        'ರಾಗಕ್ಕೆ ಅನುಗುಣವಾದ ನಾದ, ಸ್ಥಳೀಯ ತಂಬೂರ ಶ್ರುತಿ ಮತ್ತು ತಾಳ ಅಕ್ಷರ ಗಣಕ.'
      ],
      aboutLicense: 'ಮೂಲ ಎಂಜಿನ್ ಹಕ್ಕುಸ್ವಾಮ್ಯ © 2007 ಅರುಣ್ ಕೆ. GNU GPL v3 ಅಥವಾ ನಂತರದ ಪರವಾನಗಿ.',
      dropHint: 'ತೆರೆಯಲು .cmnt.txt ಅಥವಾ .xml ಕಡತವನ್ನು ಇಲ್ಲಿ ಬಿಡಿ',
      keypadOctaveUp: 'ತಾರ',
      keypadOctaveDown: 'ಮಂದ್ರ',
      keypadDouble: 'ದೀರ್ಘ 2×',
      keypadGroup: 'ವೇಗ ( )',
      keypadPause1: 'ವಿರಾಮ ,',
      keypadPause2: 'ದೀರ್ಘ ;',
      keypadKampitam: 'ಕಂಪಿತಂ ~',
      keypadNokku: 'ನೊಕ್ಕು ^',
      keypadUp: 'ಜಾರು ↑ /',
      keypadDown: 'ಜಾರು ↓ \\',
      keypadEnd: 'ಅಂತ್ಯ -',
      keypadBar: 'ಗೆರೆ |',
      keypadEndBar: 'ಪೂರ್ಣ ||',
      keypadSpace: 'ಖಾಲಿ',
      sectionPresets: ['ಪಲ್ಲವಿ', 'ಅನುಪಲ್ಲವಿ', 'ಚರಣಂ', 'ಚಿಟ್ಟೆಸ್ವರ'],
      toasts: {
        draftRestored: 'ಹಿಂದಿನ ಕರಡು ಮರುಸ್ಥಾಪಿಸಲಾಗಿದೆ',
        savedFile: '{name} ಉಳಿಸಲಾಗಿದೆ',
        openedFile: '{name} ತೆರೆಯಲಾಗಿದೆ',
        fileTooBig: '2 MB ಗಿಂತ ಚಿಕ್ಕ ಕಡತವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
        openFailed: 'ಈ ಕಡತವನ್ನು ತೆರೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
        created: 'ಹೊಸ ಸ್ವರಲಿಪಿ ರಚಿಸಲಾಗಿದೆ',
        exported: '{name} ರಫ್ತು ಮಾಡಲಾಗಿದೆ',
        copied: 'ಸ್ವರಲಿಪಿ ಪಠ್ಯ ನಕಲಿಸಲಾಗಿದೆ',
        aligned: '{n} {unit} ಜೋಡಿಸಲಾಗಿದೆ',
        alreadyAligned: 'ಸಾಲುಗಳು ಈಗಾಗಲೇ ಜೋಡಣೆಯಾಗಿವೆ',
        nothingToAlign: 'ಮೊದಲು ಸ್ವರ ಮತ್ತು ಸಾಹಿತ್ಯ ಸಾಲುಗಳನ್ನು ಸೇರಿಸಿ.',
        addSwarasFirst: 'ಕೇಳುವ ಮೊದಲು ಕೆಲವು ಸ್ವರಗಳನ್ನು ಸೇರಿಸಿ.',
        noWebAudio: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಆಡಿಯೋ ಬೆಂಬಲವಿಲ್ಲ.',
        playbackFailed: 'ನಾದ ಪ್ರಾರಂಭಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
        localAudioLinked: 'ಸ್ಥಳೀಯ ಆಡಿಯೋ ಜೋಡಿಸಲಾಗಿದೆ',
        pressPlayAudio: 'ಕೇಳಲು ಆಡಿಯೋ ಪಟ್ಟಿಯಲ್ಲಿ ಪ್ಲೇ ಒತ್ತಿ.',
        savedToLibrary: '"{name}" ನನ್ನ ಕೃತಿಗಳಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ',
        loadedSong: '"{name}" ತೆರೆಯಲಾಗಿದೆ',
        deletedSong: '"{name}" ಅಳಿಸಲಾಗಿದೆ',
        tamburaOn: 'ತಂಬೂರ ಶ್ರುತಿ ಚಾಲೂ ({shruti})',
        tamburaOff: 'ತಂಬೂರ ಶ್ರುತಿ ನಿಲ್ಲಿಸಲಾಗಿದೆ',
        undone: 'ಕೊನೆಯ ಬದಲಾವಣೆ ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ',
        redone: 'ಬದಲಾವಣೆ ಮರುಸ್ಥಾಪಿಸಲಾಗಿದೆ',
        langSwitched: 'ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಿಸಲಾಗಿದೆ'
      },
      groupSingular: 'ಪಂಕ್ತಿ',
      groupPlural: 'ಪಂಕ್ತಿಗಳು',
      linesUnit: '{n} ಸಾಲುಗಳು',
      cursorFmt: 'ಸಾಲು {l}, ಕಂಬ {c}',
      kannadaGuide: [
        { code: 'ಸ ರಿ ಗ ಮ ಪ ದ ನಿ ಸಾ', description: 'ಶೀರ್ಷಿಕೆ ಮತ್ತು ಸಾಹಿತ್ಯದಲ್ಲಿ ನೇರವಾಗಿ ಯುನಿಕೋಡ್ ಕನ್ನಡ ಬರೆಯಬಹುದು ಅಥವಾ ಪೇಸ್ಟ್ ಮಾಡಬಹುದು.' },
        { code: 's r g m p d n s\'', description: "ಸ್ವರ ಸಾಲಿನಲ್ಲಿ ಯಾವಾಗಲೂ s r g m p d n ಬಳಸಿ. ಲಿಪಿ \"ಕನ್ನಡ\" ಇದ್ದಾಗ ಅವು ತಾನಾಗಿಯೇ ಸ ರಿ ಗ ಮ ಪ ದ ನಿ ಸ' ಆಗುತ್ತವೆ." },
        { code: 'sa ri ga ma pa da ni sA', description: 'ಇಂಗ್ಲಿಷ್ ಅಕ್ಷರಗಳಿಂದ ಕನ್ನಡ ಟೈಪ್ ಮಾಡುವಾಗ: ಸಣ್ಣ s = ಸ, ದೊಡ್ಡ S = ಶ, ಸಣ್ಣ a = ಅ, ದೊಡ್ಡ A = ಆ.' },
        { code: 'srI gaNa nAtha', description: 'ಮೂರ್ಧನ್ಯ ಅಕ್ಷರಗಳಿಗೆ ದೊಡ್ಡ ಅಕ್ಷರ: T=ಟ, D=ಡ, N=ಣ, L=ಳ. ದಂತ್ಯಕ್ಕೆ ಸಣ್ಣ ಅಕ್ಷರ: t=ತ, d=ದ, n=ನ, l=ಲ.' },
        { code: 'laM bO da ra', description: 'ದೊಡ್ಡ M ಅನುಸ್ವಾರ (ಂ) ನೀಡುತ್ತದೆ. ದೀರ್ಘ ಸ್ವರಗಳು: A=ಆ, I=ಈ, U=ಊ, E=ಏ, O=ಓ.' },
        { code: 'ka kha ga gha | ca cha ja jha', description: 'ಮಹಾಪ್ರಾಣಕ್ಕೆ h ಸೇರಿಸಿ: kha=ಖ, gha=ಘ, dha=ಧ, bha=ಭ, pha=ಫ.' }
      ],
      assistDirectives: [
        { code: 'Tala: Adi', description: 'ತಾಳವನ್ನು ನಿಗದಿಪಡಿಸುತ್ತದೆ (Adi, Adi2Kalai, Roopaka, MisraCapu, KhandaCapu, Triputa, Dhruva, Matya, Ata, Jhampa, Eka, Manual).' },
        { code: 'DefaultSpeed: 1', description: 'ಆರಂಭಿಕ ಕಾಲ: 0 (ವಿಳಂಬ), 1 (ಮಧ್ಯಮ), ಅಥವಾ 2 (ದ್ರುತ).' },
        { code: 'Heading: "ಪಲ್ಲವಿ",bold,left,14', description: 'ಶೀರ್ಷಿಕೆ ಅಥವಾ ವಿಭಾಗದ ಹೆಸರು (bold/italic, left/center/right, ಗಾತ್ರ).' },
        { code: 'Language: kannada', description: 'ಮುಂದಿನ ಸಾಲುಗಳ ಲಿಪಿ: kannada, english, tamil, telugu, ಅಥವಾ sanskrit.' },
        { code: 'S: s r g m | p d n s\' ||', description: 'ಸ್ವರ ಸಾಲು. ಮೊದಲು ಉದ್ಧರಣದಲ್ಲಿ ಗುರುತು ಸೇರಿಸಬಹುದು, ಉದಾ. S: "೧)" s r g m.' },
        { code: 'L: ಸ ರಿ ಗ ಮ ಪ ದ ನಿ ಸಾ', description: 'ಸಾಹಿತ್ಯ ಸಾಲು — ಪ್ರತಿ ಸ್ವರಕ್ಕೆ ಒಂದು ಪದ. ಖಾಲಿಗೆ _ ಬಳಸಿ.' },
        { code: 'Layout: Kriti,Compact', description: 'ವಿನ್ಯಾಸ (Kriti, Varnam, Gitam) ಮತ್ತು ಅಗಲ (Compact / FullWidth). Tala ಗಿಂತ ಮೊದಲು ಇರಲಿ.' },
        { code: 'SpeedMarks: Above', description: 'ಕಾಲದ ಗೆರೆಗಳನ್ನು ಸ್ವರಗಳ ಮೇಲೆ (Above) ಅಥವಾ ಕೆಳಗೆ (Below) ತೋರಿಸಿ.' },
        { code: 'Orientation: Portrait', description: 'ಪುಟದ ದಿಕ್ಕು: Portrait (ಲಂಬ) ಅಥವಾ Landscape (ಅಡ್ಡ).' },
        { code: 'PhraseEnds: Show', description: 'ಪದ ಅಂತ್ಯದ ಗುರುತು: Show, Hide, Handle, ಅಥವಾ HandleThick.' },
        { code: 'Gati: Tisra', description: 'ಗತಿ (ನಡೆ) ಬದಲಿಸಿ: Catusra, Tisra, Khanda, Misra, ಅಥವಾ Sankirna.' },
        { code: 'SwaraPrefs: 12,rgb(0.0.0)', description: 'ಸ್ವರಗಳ ಫಾಂಟ್ ಗಾತ್ರ ಮತ್ತು ಬಣ್ಣ ಬದಲಿಸಿ.' },
        { code: 'LyricPrefs: 11,rgb(0.0.128)', description: 'ಸಾಹಿತ್ಯದ ಫಾಂಟ್ ಗಾತ್ರ ಮತ್ತು ಬಣ್ಣ ಬದಲಿಸಿ.' },
        { code: 'SongBreak', description: 'ವಿಭಾಗಗಳ ನಡುವೆ ಖಾಲಿ ಜಾಗ ಸೇರಿಸುತ್ತದೆ.' },
        { code: 'Audio: recording.mp3', description: 'ಧ್ವನಿಮುದ್ರಣ ಜೋಡಿಸಿ ಮತ್ತು T:/TL: ಸಮಯ ಗುರುತು ಬಳಸಿ.' },
        { code: 'T: 0.0 0.5 1.0 1.5', description: 'ಸ್ವರಗಳ ಸಮಯ ಗುರುತು (ಸೆಕೆಂಡುಗಳಲ್ಲಿ).' },
        { code: 'TL: 0.0 0.5 1.0 1.5', description: 'ಸಾಹಿತ್ಯದ ಸಮಯ ಗುರುತು (ಸೆಕೆಂಡುಗಳಲ್ಲಿ).' }
      ],
      assistSwaras: [
        { code: 's r g m p d n', description: 'ಹ್ರಸ್ವ ಸ್ವರಗಳು (೧ ಮಾತ್ರೆ). ದೀರ್ಘಕ್ಕೆ sa ri ga ma pa da ni (೨ ಮಾತ್ರೆ).', token: true },
        { code: "s' s`", description: "ತಾರಸ್ಥಾಯಿಗೆ ' (ಮೇಲಿನ ಚುಕ್ಕೆ), ಮಂದ್ರಸ್ಥಾಯಿಗೆ ` (ಕೆಳಗಿನ ಚುಕ್ಕೆ).", token: true },
        { code: 'r* g* m* d* n*', description: 'ಅನ್ಯ ಸ್ವರ / ಭಿನ್ನ ಸ್ವರ ಚಿಹ್ನೆ.', token: true },
        { code: 's~ r^ g/ m\\', description: 'ಗಮಕಗಳು: ~ ಕಂಪಿತಂ, ^ ನೊಕ್ಕು, / ಆರೋಹಣ ಜಾರು, \\ ಅವರೋಹಣ ಜಾರು.', token: true },
        { code: 's~~ r// m\\\\', description: 'ದೀರ್ಘ ಕಂಪಿತಂ, ನಿಧಾನ ಆರೋಹಣ ಜಾರು, ನಿಧಾನ ಅವರೋಹಣ ಜಾರು.', token: true },
        { code: 's(kampitam)', description: 'ಸ್ವರದ ಮೇಲೆ ಪಠ್ಯ ಗಮಕ ಸೂಚನೆ.', token: true },
        { code: '( s r g m )', description: 'ವೇಗ ಗುಂಪು — ಒಳಗಿನ ಸ್ವರಗಳು ದ್ವಿಗುಣ ವೇಗದಲ್ಲಿ.', token: true },
        { code: ', ;', description: 'ವಿರಾಮ / ಕಾರ್ವೈ: ಕಾಮಾ (೧ ಮಾತ್ರೆ), ಸೆಮಿಕೋಲನ್ (೨ ಮಾತ್ರೆ).', token: true },
        { code: '= _ __', description: 'ಮುಂದುವರಿಕೆ (=), ೧ ಮಾತ್ರೆ ಖಾಲಿ (_), ೨ ಮಾತ್ರೆ ಖಾಲಿ (__).', token: true },
        { code: 's- r- g-', description: 'ಪದ ಅಂತ್ಯದ ಗುರುತು.', token: true },
        { code: '| ||', description: 'Manual ತಾಳಕ್ಕೆ ಬಾರ್ ಗೆರೆಗಳು.', token: true }
      ],
      assistExamples: [
        {
          code: `Tala: Adi\nDefaultSpeed: 1\nHeading: "ಸರಳಿ ವರಿಸೆ",bold,center,20\nLanguage: kannada\nS: s r g m | p d n s' ||\nL: ಸ ರಿ ಗ ಮ ಪ ದ ನಿ ಸಾ`,
          description: 'ಆದಿ ತಾಳದಲ್ಲಿ ಸರಳ ಕನ್ನಡ ಸ್ವರಲಿಪಿ.',
          example: true
        },
        {
          code: `Tala: Adi\nDefaultSpeed: 1\nHeading: "Sarali Varisai",bold,center,20\nLanguage: english\nS: s r g m | p d n s' ||\nL: Sa Ri Ga Ma Pa Dha Ni Sā`,
          description: 'ಇಂಗ್ಲಿಷ್ ಲಿಪಿಯಲ್ಲಿ ಆದಿ ತಾಳದ ಉದಾಹರಣೆ.',
          example: true
        },
        {
          code: `Tala: Adi\nDefaultSpeed: 1\nHeading: "ಸ್ಥಾಯಿ ಮತ್ತು ಗಮಕಗಳು",bold,center,18\nLanguage: kannada\nS: s\` s s' s~ r^ g/ m\\\nL: ಸ ಸ ಸ ಸ ರಿ ಗ ಮ`,
          description: 'ಮಂದ್ರ/ತಾರ ಸ್ಥಾಯಿ ಮತ್ತು ಗಮಕ ಚಿಹ್ನೆಗಳು.',
          example: true
        },
        {
          code: `Tala: Manual\nHeading: "ಮುಕ್ತ ಸ್ವರಲಿಪಿ",bold,center,18\nLanguage: kannada\nS: s r g | m p d ||\nL: ಸ ರಿ ಗ ಮ ಪ ದ`,
          description: 'ಸ್ವಂತ ಬಾರ್ ಗೆರೆಗಳೊಂದಿಗೆ ಮುಕ್ತ ತಾಳ.',
          example: true
        }
      ],
      talas: {
        Adi: 'ಆದಿ (೮)',
        Adi2Kalai: 'ಆದಿ · ೨ ಕಳೆ (೧೬)',
        Roopaka: 'ರೂಪಕ (೬)',
        RoopakaCapu: 'ರೂಪಕ ಚಾಪು (೩)',
        MisraCapu: 'ಮಿಶ್ರ ಚಾಪು (೭)',
        KhandaCapu: 'ಖಂಡ ಚಾಪು (೫)',
        Triputa: 'ತ್ರಿಪುಟ (೭)',
        Dhruva: 'ಧ್ರುವ (೧೪)',
        Matya: 'ಮಠ್ಯ (೧೦)',
        Ata: 'ಅಟ (೧೪)',
        Jhampa: 'ಝಂಪ (೧೦)',
        Eka: 'ಏಕ (೪)',
        Manual: 'ಮುಕ್ತ ತಾಳ'
      },
      ragas: {
        mayamalavagowla: 'ಮಾಯಾಮಾಳವಗೌಳ (೧೫)',
        bilahari: 'ಬಿಲಹರಿ',
        jayantasri: 'ಜಯಂತಶ್ರೀ',
        chakravaka: 'ಚಕ್ರವಾಕ (೧೬)',
        shankarabharanam: 'ಶಂಕರಾಭರಣಂ (೨೯)',
        kalyani: 'ಕಲ್ಯಾಣಿ (೬೫)',
        mohanam: 'ಮೋಹನಂ',
        malahari: 'ಮಲಹರಿ',
        kharaharapriya: 'ಖರಹರಪ್ರಿಯ (೨೨)',
        harikambhoji: 'ಹರಿಕಾಂಭೋಜಿ (೨೮)',
        hamsadhwani: 'ಹಂಸಧ್ವನಿ',
        kamboji: 'ಕಾಂಭೋಜಿ',
        saveri: 'ಸಾವೇರಿ',
        shuddhasaveri: 'ಶುದ್ಧ ಸಾವೇರಿ',
        abhogi: 'ಆಭೋಗಿ',
        bhairavi: 'ಭೈರವಿ',
        natabhairavi: 'ನಟಭೈರವಿ (೨೦)'
      },
      shrutis: {
        '220': 'A3 · ೬ ಕಟ್ಟೆ',
        '233.08': 'A♯3 · ೬½',
        '246.94': 'B3 · ೭ ಕಟ್ಟೆ',
        '261.63': 'C4 · ೧ ಕಟ್ಟೆ',
        '277.18': 'C♯4 · ೧½',
        '293.66': 'D4 · ೨ ಕಟ್ಟೆ',
        '311.13': 'D♯4 · ೨½',
        '329.63': 'E4 · ೩ ಕಟ್ಟೆ',
        '349.23': 'F4 · ೪ ಕಟ್ಟೆ',
        '392.00': 'G4 · ೫ ಕಟ್ಟೆ'
      }
    }
  };

  const TEMPLATES = [
    {
      id: 'kanukontini-kn',
      lang: 'kn',
      style: 'book',
      raga: 'bilahari',
      file: 'kanukontini-bilahari.cmnt.txt',
      title: { en: 'Kanukontini (Tyagaraja · Kannada)', kn: 'ಕನುಕೊಂಟಿನಿ — ತ್ಯಾಗರಾಜರ ಕೃತಿ' },
      meta: { en: 'Bilahari · Adi Tala · Book Style', kn: 'ಬಿಲಹರಿ · ಆದಿತಾಳ · ಪುಸ್ತಕ ಶೈಲಿ' },
      source: `Tala: Adi
DefaultSpeed: 0
SpeedMarks: Below
Heading: "ಕನುಕೊಂಟಿನಿ - ತ್ಯಾಗರಾಜರ ಕೃತಿ",bold,center,20
Heading: "ಬಿಲಹರಿ - ಆದಿತಾಳ",center,13
Heading: "ಆರೋಹಣ: ಸ ರಿ2 ಗ3 ಪ ದ2 ಸ'",left,11
Heading: "ಅವರೋಹಣ: ಸ' ನಿ3 ದ2 ಪ ಮ1 ಗ3 ರಿ2 ಸ",left,11
Language: kannada
Heading: "ಪಲ್ಲವಿ",bold,center,15
S: "1" , , , g pa da r' s' , s' , , ( s' n ) ( d p ) d ,
L: _ _ _ ಕ ನು ಕೊಂ ಟಿ ನಿ _ ಶ್ರೀ _ _ ರಾ _ _ _ ಮು _
S: "2" ( pa , m g r ) g pa da r' s' , ( s' r' ) ( g' r' ) ( s' n ) ( d p ) d , ,
L: ನಿ ನೇ _ ಡು _ ಕ ನು ಕೊಂ ಟಿ ನಿ _ ಶ್ರೀ _ _ _ ರಾ _ _ _ ಮು _ _
Heading: "ಅನುಪಲ್ಲವಿ",bold,center,15
S: "1" , , , m g pa d ( s' , ) ( s' , ) s' s' sa' s' , , ,
L: _ _ _ ಇ ನ ಕು ಲ ಮಂ ದು _ _ ಇ ಮ್ಮು ಗಾ ನು _ _ _
S: "2" ( d pa da , ) m g pa d ( s' , ) ( s' , ) ( s' r' ) ( g' r' ) sa' n , ,
L: ಬು ಟ್ಟಿ ನ _ ಇ ನ ಕು ಲ ಮಂ ದು _ _ ಇ _ ಮ್ಮು _ ಗಾ ನು _ _`
    },
    {
      id: 'marugelara-kn',
      lang: 'kn',
      style: 'book',
      raga: 'jayantasri',
      file: 'marugelara-jayantasri.cmnt.txt',
      title: { en: 'Marugelara (Tyagaraja · Kannada)', kn: 'ಮರುಗೇಲ — ತ್ಯಾಗರಾಜರ ಕೃತಿ' },
      meta: { en: 'Jayantasri · Adi Tala · Book Style', kn: 'ಜಯಂತಶ್ರೀ · ಆದಿತಾಳ · ಪುಸ್ತಕ ಶೈಲಿ' },
      source: `Tala: Adi
DefaultSpeed: 0
SpeedMarks: Below
Heading: "ಮರುಗೇಲ - ತ್ಯಾಗರಾಜರ ಕೃತಿ",bold,center,20
Heading: "ಜಯಂತಶ್ರೀ - ಆದಿತಾಳ",center,13
Heading: "ಆರೋಹಣ: ಸ ಗ2 ಮ1 ದ1 ನಿ2 ಸ'",left,11
Heading: "ಅವರೋಹಣ: ಸ' ನಿ2 ದ1 ಮ1 ಪ ಮ1 ಗ2 ಸ",left,11
Language: kannada
Heading: "ಪಲ್ಲವಿ",bold,center,15
S: "1" , , , d m pa m g sa n\` s ga m
L: _ _ _ ಮ ರು ಗೇ ಲ ರಾ _ ಓ _ ರಾ ಘ
S: "2" da , d m pa ( m p ) ( m g sa ) , n\` s ga m
L: ವ _ ಮ ರು ಗೇ ಲ _ ರಾ _ _ _ ಓ _ ರಾ ಘ
Heading: "ಅನುಪಲ್ಲವಿ",bold,center,15
S: , , , d d da d ( d ma ) ( da , ) d n s' n
L: _ _ _ ಮ ರು ಗೇ ಲ ಚ ರಾ _ _ ಚ ರ ರೂ _
S: s' , ( da n g' s' ) ( da , da ) ( d ma ) ( da , ) d n s' n
L: ಪ _ ಮ ರು _ _ ಗೇ _ ಲ ಚ ರಾ _ _ ಚ ರ ರೂ ಪ`
    },
    {
      id: 'gajananayutam-kn',
      lang: 'kn',
      style: 'grid',
      raga: 'chakravaka',
      file: 'gajananayutam-chakravaka.cmnt.txt',
      title: { en: 'Gajananayutam (Dikshitar · Grid Style)', kn: 'ಗಜಾನನಯುತಂ — ಚಕ್ರವಾಕ (ಚೌಕ ಶೈಲಿ)' },
      meta: { en: 'Chakravaka · Adi Tala · Grid Style', kn: 'ಚಕ್ರವಾಕ · ಆದಿತಾಳ · ಚೌಕ ಶೈಲಿ' },
      source: `Tala: Adi
DefaultSpeed: 2
Heading: "gajānanayutaṁ - cakravāka",bold,center,18
Heading: "Composer: Muttuswami Dikshitar",left,11
Heading: "Rāgam: chakravāka · Tāḷam: ādi",left,11
Heading: "Ārōhaṇam: ಸ ರಿ1 ಗ3 ಮ1 ಪ ದ2 ನಿ2 ಸ'",left,11
Heading: "Avarōhaṇam: ಸ' ನಿ2 ದ2 ಪ ಮ1 ಗ3 ರಿ1 ಸ",left,11
Language: kannada
Heading: "ಪಲ್ಲವಿ",bold,center,14
S: m , m g r , s , r , g m p , , , p m n , , , d , p , , , , , , ,
L: ಗ _ ಜಾ _ _ _ ನ _ ನ _ ಯು _ ತಂ _ _ _ ಗ _ ಣೇ _ _ _ ಶ್ವ _ ರಂ _ _ _ _ _ _ _
S: m p m g r , s , r , g m p , , , p m n , , , d , p , , , n d d p
L: ಗ _ ಜಾ _ _ _ ನ _ ನ _ ಯು _ ತಂ _ _ _ ಗ _ ಣೇ _ _ _ ಶ್ವ _ ರಂ _ _ _ _ _ _ _
S: m p d n s' , s' , s' n n d p , , , n d p , , , m , m g p m g r s r
L: ಭ _ ಜಾ _ _ _ ಮಿ _ ಸ _ ತ _ ತಂ _ _ _ ಸು _ ರೇ _ _ _ ಶ್ವ _ ರಂ _ _ _ _ _ _ _
Heading: "ಸಮಷ್ಟಿ ಚರಣಂ",bold,center,14
S: p , d n s' , s' , s' n n d p , p m p , d n s' , , , , , r' , s' , , ,
L: ಅ _ ಜೇಂ _ _ _ ದ್ರ _ ಪೂ _ _ _ ಜಿ _ ತಂ _ _ _ ವಿ _ ಘ್ನೇ _ _ _ _ _ ಶ್ವ _ ರಂ _ _ _`
    },
    {
      id: 'sarali-en',
      lang: 'en',
      raga: 'mayamalavagowla',
      file: 'sarali-varisai.cmnt.txt',
      title: { en: 'Sarali Varisai 1–2', kn: 'ಸರಳಿ ವರಿಸೆ ೧–೨ (English)' },
      meta: { en: 'Mayamalavagowla · Adi Tala', kn: 'ಮಾಯಾಮಾಳವಗೌಳ · ಆದಿ ತಾಳ' },
      source: `Tala: Adi
DefaultSpeed: 1
Heading: "Sarali Varisai",bold,center,20
Language: english
Heading: "Arohana & Avarohana",bold,left,14
S: s r g m | p d n s' ||
L: Sa Ri Ga Ma Pa Dha Ni Sā
S: s' n d p | m g r s ||
L: Sā Ni Dha Pa Ma Ga Ri Sa`
    },
    {
      id: 'sarali-kn',
      lang: 'kn',
      raga: 'mayamalavagowla',
      file: 'sarali-varisai-kn.cmnt.txt',
      title: { en: 'Sarali Varisai (Kannada)', kn: 'ಸರಳಿ ವರಿಸೆ ೧–೨' },
      meta: { en: 'Mayamalavagowla · Adi · Kannada', kn: 'ಮಾಯಾಮಾಳವಗೌಳ · ಆದಿ ತಾಳ · ಕನ್ನಡ' },
      source: `Tala: Adi
DefaultSpeed: 1
Heading: "ಸರಳಿ ವರಿಸೆ",bold,center,20
Language: kannada
Heading: "೧. ಆರೋಹಣ ಮತ್ತು ಅವರೋಹಣ",bold,left,14
S: s r g m | p d n s' ||
L: ಸ ರಿ ಗ ಮ ಪ ದ ನಿ ಸಾ
S: s' n d p | m g r s ||
L: ಸಾ ನಿ ದ ಪ ಮ ಗ ರಿ ಸ
Heading: "೨. ಎರಡನೇ ವರಿಸೆ",bold,left,14
S: s r s r | s r g m ||
L: ಸ ರಿ ಸ ರಿ ಸ ರಿ ಗ ಮ
S: s r g m | p d n s' ||
L: ಸ ರಿ ಗ ಮ ಪ ದ ನಿ ಸಾ
S: s' n s' n | s' n d p ||
L: ಸಾ ನಿ ಸಾ ನಿ ಸಾ ನಿ ದ ಪ
S: s' n d p | m g r s ||
L: ಸಾ ನಿ ದ ಪ ಮ ಗ ರಿ ಸ`
    },
    {
      id: 'sri-gananatha-kn',
      lang: 'kn',
      raga: 'malahari',
      file: 'sri-gananatha.cmnt.txt',
      title: { en: 'Sri Gananatha (Geetham · Kannada)', kn: 'ಶ್ರೀ ಗಣನಾಥ (ಪಿಳ್ಳಾರಿ ಗೀತಂ)' },
      meta: { en: 'Malahari · Rupaka · Purandara Dasa', kn: 'ಮಲಹರಿ · ರೂಪಕ ತಾಳ · ಪುರಂದರ ದಾಸರು' },
      source: `Layout: Gitam,Compact
Tala: Roopaka
DefaultSpeed: 0
Heading: "ಶ್ರೀ ಗಣನಾಥ",bold,center,20
Heading: "ರಾಗ: ಮಲಹರಿ · ತಾಳ: ರೂಪಕ · ರಚನೆ: ಪುರಂದರ ದಾಸರು",italic,center,11
Language: kannada
Heading: "ಪಲ್ಲವಿ",bold,left,13
S: m p d s' s' r'
L: ಶ್ರೀ ಗ ಣ ನಾ ಥ ಸಿಂ
S: r' s' d p m p
L: ಧೂ ರ ವ ರ್ಣ ಕ ರು
S: d m p d p m
L: ಣಾ ಸಾ ಗ ರ ಕ ರಿ
S: g r s r , ,
L: ವ ದ ನ _ _ _
Heading: "ಲಂಬೋದರ",bold,left,13
S: r m p d p m
L: ಲಂ ಬೋ ದ ರ ಲ ಕು
S: g r s r m p
L: ಮಿ ಕ ರಾ ಅಂ ಬಾ ಸು
S: d p m g r s
L: ತ ಅ ಮ ರ ವಿ ನು
S: s r m g r s
L: ತ ಲಂ ಬೋ ದ ರ _`
    },
    {
      id: 'vara-veena-en',
      lang: 'en',
      raga: 'mohanam',
      file: 'vara-veena-mohanam.cmnt.txt',
      title: { en: 'Vara Veena Mrudupani (Geetham)', kn: 'ವರವೀಣಾ ಮೃದುಪಾಣಿ (English)' },
      meta: { en: 'Mohanam · Rupaka Tala', kn: 'ಮೋಹನಂ · ರೂಪಕ ತಾಳ' },
      source: `Layout: Gitam,Compact
Tala: Roopaka
DefaultSpeed: 0
Heading: "Vara Veena Mrudupani",bold,center,20
Heading: "Raga: Mohanam · Tala: Rupaka",italic,center,11
Language: english
Heading: "Geetham",bold,left,13
S: g g p , p ,
L: Va Ra Vee _ Naa _
S: d p s' , s' ,
L: Mru Du Paa _ Ni _
S: r' s' d d p ,
L: Va Na Ru Ha Lo _
S: d p g g r ,
L: Cha Na Raa _ Ni _
S: g p d s' d ,
L: Su Ru Chi Ra Bam _
S: d p g g r ,
L: Bha Ra Ve _ Ni _
S: g d p g r ,
L: Su Ra Nu Ta Kal _
S: s r g g s ,
L: Yaa _ _ _ Ni _`
    },
    {
      id: 'vara-veena-kn',
      lang: 'kn',
      raga: 'mohanam',
      file: 'vara-veena-kn.cmnt.txt',
      title: { en: 'Vara Veena (Kannada)', kn: 'ವರವೀಣಾ ಮೃದುಪಾಣಿ (ಗೀತಂ)' },
      meta: { en: 'Mohanam · Rupaka · Kannada', kn: 'ಮೋಹನಂ · ರೂಪಕ ತಾಳ · ಕನ್ನಡ' },
      source: `Layout: Gitam,Compact
Tala: Roopaka
DefaultSpeed: 0
Heading: "ವರವೀಣಾ ಮೃದುಪಾಣಿ",bold,center,20
Heading: "ರಾಗ: ಮೋಹನಂ · ತಾಳ: ರೂಪಕ",italic,center,11
Language: kannada
Heading: "ಗೀತಂ",bold,left,13
S: g g p , p ,
L: ವ ರ ವೀ _ ಣಾ _
S: d p s' , s' ,
L: ಮೃ ದು ಪಾ _ ಣಿ _
S: r' s' d d p ,
L: ವ ನ ರು ಹ ಲೋ _
S: d p g g r ,
L: ಚ ನ ರಾ _ ಣಿ _
S: g p d s' d ,
L: ಸು ರು ಚಿ ರ ಬಂ _
S: d p g g r ,
L: ಭ ರ ವೇ _ ಣಿ _
S: g d p g r ,
L: ಸು ರ ನು ತ ಕ _
S: s r g g s ,
L: ಲ್ಯಾ _ _ _ ಣಿ _`
    },
    {
      id: 'gamaka-showcase',
      lang: 'en',
      raga: 'shankarabharanam',
      file: 'gamaka-phrases.cmnt.txt',
      title: { en: 'Gamakas, Octaves & Speed Groups', kn: 'ಗಮಕ, ಸ್ಥಾಯಿ ಮತ್ತು ವೇಗ ಗುಂಪುಗಳು' },
      meta: { en: 'Shankarabharanam · Adi Tala', kn: 'ಶಂಕರಾಭರಣಂ · ಆದಿ ತಾಳ' },
      source: `Layout: Kriti,Compact
Tala: Adi
DefaultSpeed: 1
Heading: "Gamakas & Speed Groups",bold,center,20
Language: english
Heading: "Pallavi",bold,left,14
S: "1)" s~ r^ g/ m\\ ( p d n s' ) s' ,
L: Sā Ri Ga Ma Pa Dha Ni Sā Sā _
S: "2)" s'~ n\\ d^ p/ ( m g r s ) s\` s
L: Sā Ni Dha Pa Ma Ga Ri Sa Sa Sa`
    }
  ];

  window.SwaralipiI18N = Object.freeze({ I18N, TEMPLATES });
})();
