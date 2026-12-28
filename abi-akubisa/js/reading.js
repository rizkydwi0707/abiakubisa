/**
 * Modul Membaca:
 * 1. Pengenalan Huruf A–Z dalam kartu awan
 * 2. Latihan Suku Kata & Kata di papan tulis cokelat
 * 3. Mini-game Susun Kata dari huruf acak + gambar
 */
(function (global) {
  let helpers = null;
  let currentMode = 'letters';
  let letterIndex = 0;
  let syllableIndex = 0;
  let scrambleIndex = 0;
  let scrambleSessionStars = 0;

  let scrambleLetters = [];
  let scrambleSlots = [];
  let scrambleSolved = false;
  let syllableTimer = null;

  function clearSyllableTimer() {
    if (syllableTimer) {
      clearTimeout(syllableTimer);
      syllableTimer = null;
    }
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // ===== 1. HURUF A-Z =====
  function renderLetter(speakNow = false) {
    const letters = global.ABI_DATA.letters;
    const item = letters[letterIndex];
    document.getElementById('letter-progress').textContent = `${letterIndex + 1} / ${letters.length}`;
    document.getElementById('letter-upper').textContent = item.char;
    document.getElementById('letter-lower').textContent = item.lower;
    document.getElementById('letter-emoji').textContent = item.emoji;
    document.getElementById('letter-word').textContent = item.word;

    const strip = document.getElementById('letter-alpha-strip');
    strip.innerHTML = '';
    letters.forEach((lt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'strip-btn' +
        (idx === letterIndex ? ' active' : '') +
        (global.ABIStorage.isCompleted('reading', `letter_${lt.char}`) ? ' done' : '');
      btn.textContent = lt.char;
      btn.addEventListener('click', () => {
        global.ABIAudio.playClick();
        letterIndex = idx;
        renderLetter(true);
      });
      strip.appendChild(btn);
    });

    if (speakNow) {
      speakCurrentLetter();
    }
  }

  function speakCurrentLetter() {
    const item = global.ABI_DATA.letters[letterIndex];
    const text = `Huruf ${item.ttsName}, ${item.ttsName} untuk ${item.word}`;
    global.ABIAudio.speak(text);

    const id = `letter_${item.char}`;
    if (!global.ABIStorage.isCompleted('reading', id)) {
      const card = document.getElementById('letter-cloud-card');
      helpers.awardStar('reading', id, card, 1);
      renderLetter(false);
    }
  }

  // ===== 2. SUKU KATA & PAPAN TULIS =====
  function renderSyllable(speakNow = false) {
    clearSyllableTimer();
    const list = global.ABI_DATA.syllables;
    const item = list[syllableIndex];
    document.getElementById('syllable-progress').textContent = `${syllableIndex + 1} / ${list.length}`;
    document.getElementById('syllable-emoji').textContent = item.emoji;
    document.getElementById('chalk-full-word').textContent = item.word;
    document.getElementById('syllable-hint').textContent = item.hint;

    const chipsEl = document.getElementById('syllable-chips');
    chipsEl.innerHTML = '';
    item.parts.forEach((part, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'syllable-chip';
      btn.textContent = part;
      btn.addEventListener('click', () => {
        global.ABIAudio.playClick();
        btn.classList.add('speaking');
        setTimeout(() => btn.classList.remove('speaking'), 450);
        global.ABIAudio.speak(item.ttsParts[idx], { rate: 0.92 });
      });
      chipsEl.appendChild(btn);
    });

    if (speakNow) {
      speakCurrentSyllable();
    }
  }

  function speakCurrentSyllable() {
    clearSyllableTimer();
    const item = global.ABI_DATA.syllables[syllableIndex];
    const chips = Array.from(document.querySelectorAll('#syllable-chips .syllable-chip'));
    let step = 0;

    function nextStep() {
      chips.forEach((c) => c.classList.remove('speaking'));
      if (step < item.ttsParts.length) {
        if (chips[step]) chips[step].classList.add('speaking');
        global.ABIAudio.speak(item.ttsParts[step], { rate: 0.92 });
        step++;
        syllableTimer = setTimeout(nextStep, 850);
      } else {
        global.ABIAudio.speak(item.ttsWord, { rate: 0.95 });
        const id = `syl_${item.word}`;
        if (!global.ABIStorage.isCompleted('reading', id)) {
          const board = document.querySelector('#reading-syllables .chalkboard');
          helpers.awardStar('reading', id, board, 1);
        }
      }
    }
    nextStep();
  }

  function renderQuickSyllables() {
    const container = document.getElementById('quick-syllable-buttons');
    container.innerHTML = '';
    global.ABI_DATA.quickSyllables.forEach((q) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quick-chip-btn';
      btn.textContent = q.text;
      btn.addEventListener('click', () => {
        global.ABIAudio.playClick();
        global.ABIAudio.speak(q.tts, { rate: 0.92 });
      });
      container.appendChild(btn);
    });
  }

  // ===== 3. SUSUN KATA MINI-GAME =====
  function loadScrambleQuestion(speakNow = false) {
    const list = global.ABI_DATA.scrambleWords;
    const item = list[scrambleIndex];
    scrambleSolved = false;

    document.getElementById('scramble-progress').textContent = `${scrambleIndex + 1} / ${list.length}`;
    document.getElementById('scramble-emoji').textContent = item.emoji;
    document.getElementById('scramble-clue').textContent = item.clue;

    const feedback = document.getElementById('scramble-feedback');
    feedback.textContent = '';
    feedback.className = 'feedback-banner';
    document.getElementById('btn-scramble-next').classList.add('hidden');

    const chars = item.word.split('');
    scrambleSlots = new Array(chars.length).fill(null);

    // Pastikan urutan acak berbeda dari kata aslinya jika panjang > 1
    let indexed = chars.map((ch, i) => ({ id: i, ch, used: false }));
    do {
      indexed = shuffleArray(indexed);
    } while (chars.length > 1 && indexed.map((x) => x.ch).join('') === item.word);
    scrambleLetters = indexed;

    renderScrambleBoard();

    if (speakNow) {
      global.ABIAudio.speak(`Susun huruf menjadi kata! Petunjuk: ${item.clue}.`);
    }
  }

  function renderScrambleBoard() {
    const slotsEl = document.getElementById('scramble-slots');
    const poolEl = document.getElementById('scramble-pool');
    slotsEl.innerHTML = '';
    poolEl.innerHTML = '';

    scrambleSlots.forEach((tile, slotIdx) => {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'letter-slot' + (tile ? ' filled' : '') + (scrambleSolved ? ' correct' : '');
      slot.textContent = tile ? tile.ch : '';
      slot.setAttribute('aria-label', tile ? `Huruf ${tile.ch}` : 'Kotak kosong');
      slot.addEventListener('click', () => {
        if (scrambleSolved || !tile) return;
        global.ABIAudio.playClick();
        tile.used = false;
        scrambleSlots[slotIdx] = null;
        document.getElementById('scramble-feedback').textContent = '';
        document.getElementById('scramble-feedback').className = 'feedback-banner';
        renderScrambleBoard();
      });
      slotsEl.appendChild(slot);
    });

    scrambleLetters.forEach((tile) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pool-tile' + (tile.used ? ' used' : '');
      btn.textContent = tile.ch;
      btn.addEventListener('click', () => {
        if (scrambleSolved || tile.used) return;
        const emptyIdx = scrambleSlots.indexOf(null);
        if (emptyIdx === -1) return;
        global.ABIAudio.playClick();
        tile.used = true;
        scrambleSlots[emptyIdx] = tile;
        renderScrambleBoard();

        if (!scrambleSlots.includes(null)) {
          checkScrambleAnswer();
        }
      });
      poolEl.appendChild(btn);
    });
  }

  function checkScrambleAnswer() {
    const item = global.ABI_DATA.scrambleWords[scrambleIndex];
    const guess = scrambleSlots.map((t) => t.ch).join('');
    const feedback = document.getElementById('scramble-feedback');

    if (guess === item.word) {
      scrambleSolved = true;
      renderScrambleBoard();
      feedback.textContent = `Hebat! Benar sekali: ${item.word}! 🌟`;
      feedback.className = 'feedback-banner success';
      global.ABIAudio.playSuccess();
      global.ABIAudio.speak(`Hebat! Ini kata ${item.tts}!`);

      scrambleSessionStars += 1;
      const slotsEl = document.getElementById('scramble-slots');
      helpers.awardStar('reading', `scramble_${item.word}`, slotsEl, 1);

      const nextBtn = document.getElementById('btn-scramble-next');
      const isLast = scrambleIndex === global.ABI_DATA.scrambleWords.length - 1;
      nextBtn.textContent = isLast ? 'Lihat Hadiah 🏆' : 'Lanjut ▶';
      nextBtn.classList.remove('hidden');
    } else {
      feedback.textContent = 'Oops, coba lagi ya! Ketuk huruf untuk mengubah.';
      feedback.className = 'feedback-banner error';
      global.ABIAudio.playError();
      global.ABIAudio.speak('Oops, coba lagi!');
    }
  }

  // ===== SWITCH SUBMODE =====
  function switchSubMode(mode, speakNow = true) {
    currentMode = mode;
    global.ABIStorage.setSubMode('reading', mode);
    clearSyllableTimer();

    document.querySelectorAll('#view-reading .tab-btn').forEach((btn) => {
      const active = btn.dataset.readingMode === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    document.getElementById('reading-letters').classList.toggle('active', mode === 'letters');
    document.getElementById('reading-syllables').classList.toggle('active', mode === 'syllables');
    document.getElementById('reading-scramble').classList.toggle('active', mode === 'scramble');

    if (mode === 'letters') {
      renderLetter(speakNow);
    } else if (mode === 'syllables') {
      renderSyllable(speakNow);
    } else if (mode === 'scramble') {
      loadScrambleQuestion(speakNow);
    }
  }

  global.ABIReading = {
    init(appHelpers) {
      helpers = appHelpers;
      renderQuickSyllables();

      document.querySelectorAll('#view-reading .tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          global.ABIAudio.playClick();
          switchSubMode(btn.dataset.readingMode, true);
        });
      });

      // Huruf A-Z controls
      const cloudCard = document.getElementById('letter-cloud-card');
      cloudCard.addEventListener('click', () => {
        global.ABIAudio.playClick();
        speakCurrentLetter();
      });
      cloudCard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          speakCurrentLetter();
        }
      });
      document.getElementById('btn-speak-letter').addEventListener('click', speakCurrentLetter);
      document.getElementById('btn-letter-prev').addEventListener('click', () => {
        global.ABIAudio.playClick();
        const len = global.ABI_DATA.letters.length;
        letterIndex = (letterIndex - 1 + len) % len;
        renderLetter(true);
      });
      document.getElementById('btn-letter-next').addEventListener('click', () => {
        global.ABIAudio.playClick();
        const len = global.ABI_DATA.letters.length;
        letterIndex = (letterIndex + 1) % len;
        renderLetter(true);
      });

      // Suku kata controls
      document.getElementById('chalk-full-word').addEventListener('click', () => {
        const item = global.ABI_DATA.syllables[syllableIndex];
        global.ABIAudio.playClick();
        global.ABIAudio.speak(item.ttsWord, { rate: 0.85 });
      });
      document.getElementById('btn-speak-syllable').addEventListener('click', speakCurrentSyllable);
      document.getElementById('btn-syllable-prev').addEventListener('click', () => {
        global.ABIAudio.playClick();
        const len = global.ABI_DATA.syllables.length;
        syllableIndex = (syllableIndex - 1 + len) % len;
        renderSyllable(true);
      });
      document.getElementById('btn-syllable-next').addEventListener('click', () => {
        global.ABIAudio.playClick();
        const len = global.ABI_DATA.syllables.length;
        syllableIndex = (syllableIndex + 1) % len;
        renderSyllable(true);
      });

      // Susun kata controls
      document.getElementById('btn-speak-scramble').addEventListener('click', () => {
        const item = global.ABI_DATA.scrambleWords[scrambleIndex];
        global.ABIAudio.speak(`Susun huruf menjadi kata! Petunjuk: ${item.clue}.`);
      });
      document.getElementById('btn-scramble-clear').addEventListener('click', () => {
        if (scrambleSolved) return;
        global.ABIAudio.playClick();
        scrambleLetters.forEach((t) => { t.used = false; });
        scrambleSlots.fill(null);
        document.getElementById('scramble-feedback').textContent = '';
        document.getElementById('scramble-feedback').className = 'feedback-banner';
        renderScrambleBoard();
      });
      document.getElementById('btn-scramble-next').addEventListener('click', () => {
        global.ABIAudio.playClick();
        if (scrambleIndex < global.ABI_DATA.scrambleWords.length - 1) {
          scrambleIndex++;
          loadScrambleQuestion(true);
        } else {
          const earned = Math.max(1, Math.min(3, Math.ceil(scrambleSessionStars / 3)));
          helpers.showReward(
            'reading',
            earned,
            `Kamu berhasil menyusun ${global.ABI_DATA.scrambleWords.length} kata dengan hebat!`,
            () => {
              scrambleIndex = 0;
              scrambleSessionStars = 0;
              helpers.openModule('reading', 'scramble');
            }
          );
        }
      });
    },

    enter(subMode) {
      const target = subMode || global.ABIStorage.getState().lastSubMode.reading || 'letters';
      if (target === 'scramble') {
        scrambleSessionStars = 0;
      }
      switchSubMode(target, true);
    },

    leave() {
      clearSyllableTimer();
    }
  };
})(window);
