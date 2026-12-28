/**
 * Modul Berhitung & Kuis Visual:
 * 1. Kenal Angka & Hitung Benda (1–10) dengan animasi dan suara hitungan
 * 2. Kuis Tebak Angka mencocokkan jumlah benda (progres 1/10)
 * 3. Visualisasi Penjumlahan Sederhana (contoh 2 + 2 = 4)
 */
(function (global) {
  let helpers = null;
  let currentMode = 'count';
  let countIndex = 0;
  let countTimers = [];

  let quizQuestions = [];
  let quizIndex = 0;
  let quizSolved = false;
  let quizCorrectCount = 0;

  let addIndex = 0;
  let addSolved = false;
  let addCorrectCount = 0;

  const NUMBER_WORDS = ['Nol', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh'];

  function clearCountTimers() {
    countTimers.forEach((t) => clearTimeout(t));
    countTimers = [];
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // ===== 1. HITUNG BENDA (1-10) =====
  function renderCountView(autoAnimate = false) {
    clearCountTimers();
    const list = global.ABI_DATA.countingItems;
    const item = list[countIndex];

    document.getElementById('count-progress').textContent = `Angka ${item.count}`;
    document.getElementById('count-digit').textContent = String(item.count);
    document.getElementById('count-word').textContent = item.word;

    const grid = document.getElementById('count-items-grid');
    grid.innerHTML = '';

    for (let i = 1; i <= item.count; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'count-item-btn';
      btn.style.animationDelay = `${(i - 1) * 0.06}s`;
      btn.innerHTML = `<span>${item.emoji}</span>`;
      btn.setAttribute('aria-label', `${item.name} ke ${i}`);
      btn.addEventListener('click', () => {
        markItemCounted(btn, i);
        global.ABIAudio.playClick();
        global.ABIAudio.speak(NUMBER_WORDS[i]);
      });
      grid.appendChild(btn);
    }

    const strip = document.getElementById('count-number-strip');
    strip.innerHTML = '';
    list.forEach((it, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'strip-btn' +
        (idx === countIndex ? ' active' : '') +
        (global.ABIStorage.isCompleted('math', `count_${it.count}`) ? ' done' : '');
      btn.textContent = String(it.count);
      btn.addEventListener('click', () => {
        global.ABIAudio.playClick();
        countIndex = idx;
        renderCountView(true);
      });
      strip.appendChild(btn);
    });

    if (autoAnimate) {
      playCountAnimation();
    }
  }

  function markItemCounted(btn, num) {
    btn.classList.add('counted');
    if (!btn.querySelector('.count-item-num')) {
      const badge = document.createElement('span');
      badge.className = 'count-item-num';
      badge.textContent = String(num);
      btn.appendChild(badge);
    }
  }

  function playCountAnimation() {
    clearCountTimers();
    const item = global.ABI_DATA.countingItems[countIndex];
    const buttons = Array.from(document.querySelectorAll('#count-items-grid .count-item-btn'));
    buttons.forEach((b) => {
      b.classList.remove('counted');
      const oldBadge = b.querySelector('.count-item-num');
      if (oldBadge) oldBadge.remove();
    });

    buttons.forEach((btn, idx) => {
      const t = setTimeout(() => {
        markItemCounted(btn, idx + 1);
        global.ABIAudio.playClick();
        global.ABIAudio.speak(NUMBER_WORDS[idx + 1], { rate: 0.95 });

        if (idx === buttons.length - 1) {
          const doneTimer = setTimeout(() => {
            global.ABIAudio.speak(`Ada ${item.word} ${item.name}!`);
            const id = `count_${item.count}`;
            if (!global.ABIStorage.isCompleted('math', id)) {
              helpers.awardStar('math', id, document.getElementById('count-number-badge'), 1);
              const stripBtns = document.querySelectorAll('#count-number-strip .strip-btn');
              if (stripBtns[countIndex]) stripBtns[countIndex].classList.add('done');
            }
          }, 750);
          countTimers.push(doneTimer);
        }
      }, idx * 650);
      countTimers.push(t);
    });
  }

  // ===== 2. KUIS TEBAK ANGKA =====
  function buildQuizSet() {
    quizQuestions = shuffleArray(global.ABI_DATA.countingItems).slice(0, 10);
    quizIndex = 0;
    quizCorrectCount = 0;
  }

  function makeNumberOptions(answer) {
    const set = new Set([answer]);
    while (set.size < 4) {
      const candidate = Math.max(1, Math.min(10, answer + (Math.floor(Math.random() * 5) - 2)));
      set.add(candidate);
    }
    return Array.from(set).sort((a, b) => a - b);
  }

  function renderQuizQuestion(speakNow = false) {
    const item = quizQuestions[quizIndex];
    quizSolved = false;

    document.getElementById('quiz-progress').textContent = `${quizIndex + 1} / ${quizQuestions.length}`;
    document.getElementById('quiz-question').textContent = `Ada berapa ${item.name} di bawah ini?`;

    const feedback = document.getElementById('quiz-feedback');
    feedback.textContent = '';
    feedback.className = 'feedback-banner';
    document.getElementById('btn-quiz-next').classList.add('hidden');

    const objEl = document.getElementById('quiz-objects');
    objEl.innerHTML = '';
    for (let i = 0; i < item.count; i++) {
      const sp = document.createElement('span');
      sp.className = 'quiz-obj';
      sp.style.animationDelay = `${i * 0.05}s`;
      sp.textContent = item.emoji;
      objEl.appendChild(sp);
    }

    const optsEl = document.getElementById('quiz-options');
    optsEl.innerHTML = '';
    makeNumberOptions(item.count).forEach((num) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.textContent = String(num);
      btn.addEventListener('click', () => handleQuizAnswer(btn, num, item));
      optsEl.appendChild(btn);
    });

    if (speakNow) {
      global.ABIAudio.speak(`Ada berapa ${item.name}? Ayo hitung!`);
    }
  }

  function handleQuizAnswer(btn, chosen, item) {
    if (quizSolved) return;
    const feedback = document.getElementById('quiz-feedback');

    if (chosen === item.count) {
      quizSolved = true;
      quizCorrectCount += 1;
      btn.classList.add('correct');
      feedback.textContent = `Hebat! Ada ${item.count} ${item.name}! 🌟`;
      feedback.className = 'feedback-banner success';
      global.ABIAudio.playSuccess();
      global.ABIAudio.speak(`Hebat! Ada ${item.word} ${item.name}!`);

      helpers.awardStar('math', `quiz_${item.count}`, btn, 1);

      const nextBtn = document.getElementById('btn-quiz-next');
      const isLast = quizIndex === quizQuestions.length - 1;
      nextBtn.textContent = isLast ? 'Lihat Hadiah 🏆' : 'Soal Berikutnya ▶';
      nextBtn.classList.remove('hidden');
    } else {
      btn.classList.add('wrong');
      setTimeout(() => btn.classList.remove('wrong'), 450);
      feedback.textContent = 'Oops, coba hitung lagi ya!';
      feedback.className = 'feedback-banner error';
      global.ABIAudio.playError();
      global.ABIAudio.speak('Oops, coba lagi!');
    }
  }

  // ===== 3. VISUALISASI PENJUMLAHAN =====
  function renderAdditionQuestion(speakNow = false) {
    const list = global.ABI_DATA.additionQuestions;
    const q = list[addIndex];
    addSolved = false;

    document.getElementById('add-progress').textContent = `${addIndex + 1} / ${list.length}`;
    document.getElementById('addition-equation').textContent = `${q.a} + ${q.b} = ?`;
    document.getElementById('add-result-box').textContent = '?';

    const feedback = document.getElementById('add-feedback');
    feedback.textContent = '';
    feedback.className = 'feedback-banner';
    document.getElementById('btn-add-next').classList.add('hidden');

    const groupA = document.getElementById('add-group-a');
    const groupB = document.getElementById('add-group-b');
    groupA.innerHTML = '';
    groupB.innerHTML = '';

    for (let i = 0; i < q.a; i++) {
      const sp = document.createElement('span');
      sp.className = 'add-item';
      sp.style.animationDelay = `${i * 0.12}s`;
      sp.textContent = q.emoji;
      groupA.appendChild(sp);
    }

    for (let j = 0; j < q.b; j++) {
      const sp = document.createElement('span');
      sp.className = 'add-item';
      sp.style.animationDelay = `${(q.a + j) * 0.12 + 0.2}s`;
      sp.textContent = q.emoji;
      groupB.appendChild(sp);
    }

    const optsEl = document.getElementById('add-options');
    optsEl.innerHTML = '';
    q.options.forEach((num) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.textContent = String(num);
      btn.addEventListener('click', () => handleAdditionAnswer(btn, num, q));
      optsEl.appendChild(btn);
    });

    if (speakNow) {
      global.ABIAudio.speak(`${NUMBER_WORDS[q.a]} ditambah ${NUMBER_WORDS[q.b]} sama dengan berapa?`);
    }
  }

  function handleAdditionAnswer(btn, chosen, q) {
    if (addSolved) return;
    const feedback = document.getElementById('add-feedback');

    if (chosen === q.answer) {
      addSolved = true;
      addCorrectCount += 1;
      btn.classList.add('correct');
      document.getElementById('add-result-box').textContent = String(q.answer);
      document.getElementById('addition-equation').textContent = `${q.a} + ${q.b} = ${q.answer}`;

      feedback.textContent = `Hebat! ${q.a} + ${q.b} = ${q.answer}! 🌟`;
      feedback.className = 'feedback-banner success';
      global.ABIAudio.playSuccess();
      global.ABIAudio.speak(`Hebat! ${NUMBER_WORDS[q.a]} ditambah ${NUMBER_WORDS[q.b]} sama dengan ${NUMBER_WORDS[q.answer]}!`);

      helpers.awardStar('math', `add_${q.a}_${q.b}`, btn, 1);

      const nextBtn = document.getElementById('btn-add-next');
      const isLast = addIndex === global.ABI_DATA.additionQuestions.length - 1;
      nextBtn.textContent = isLast ? 'Lihat Hadiah 🏆' : 'Soal Berikutnya ▶';
      nextBtn.classList.remove('hidden');
    } else {
      btn.classList.add('wrong');
      setTimeout(() => btn.classList.remove('wrong'), 450);
      feedback.textContent = 'Oops, coba hitung lagi semua bendanya ya!';
      feedback.className = 'feedback-banner error';
      global.ABIAudio.playError();
      global.ABIAudio.speak('Oops, coba lagi!');
    }
  }

  function switchSubMode(mode, speakNow = true) {
    currentMode = mode;
    clearCountTimers();
    global.ABIStorage.setSubMode('math', mode);

    document.querySelectorAll('#view-math .tab-btn').forEach((btn) => {
      const active = btn.dataset.mathMode === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    document.getElementById('math-count').classList.toggle('active', mode === 'count');
    document.getElementById('math-quiz').classList.toggle('active', mode === 'quiz');
    document.getElementById('math-addition').classList.toggle('active', mode === 'addition');

    if (mode === 'count') {
      renderCountView(speakNow);
    } else if (mode === 'quiz') {
      buildQuizSet();
      renderQuizQuestion(speakNow);
    } else if (mode === 'addition') {
      addIndex = 0;
      addCorrectCount = 0;
      renderAdditionQuestion(speakNow);
    }
  }

  global.ABIMath = {
    init(appHelpers) {
      helpers = appHelpers;

      document.querySelectorAll('#view-math .tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          global.ABIAudio.playClick();
          switchSubMode(btn.dataset.mathMode, true);
        });
      });

      // Hitung benda
      document.getElementById('btn-count-animate').addEventListener('click', playCountAnimation);
      document.getElementById('btn-count-prev').addEventListener('click', () => {
        global.ABIAudio.playClick();
        const len = global.ABI_DATA.countingItems.length;
        countIndex = (countIndex - 1 + len) % len;
        renderCountView(true);
      });
      document.getElementById('btn-count-next').addEventListener('click', () => {
        global.ABIAudio.playClick();
        const len = global.ABI_DATA.countingItems.length;
        countIndex = (countIndex + 1) % len;
        renderCountView(true);
      });

      // Kuis tebak angka
      document.getElementById('btn-speak-quiz').addEventListener('click', () => {
        const item = quizQuestions[quizIndex];
        global.ABIAudio.speak(`Ada berapa ${item.name}? Ayo hitung!`);
      });
      document.getElementById('btn-quiz-next').addEventListener('click', () => {
        global.ABIAudio.playClick();
        if (quizIndex < quizQuestions.length - 1) {
          quizIndex++;
          renderQuizQuestion(true);
        } else {
          const earned = Math.max(1, Math.min(3, Math.ceil(quizCorrectCount / 3)));
          helpers.showReward(
            'math',
            earned,
            `Kamu menjawab ${quizQuestions.length} soal tebak angka dengan hebat!`,
            () => helpers.openModule('math', 'quiz')
          );
        }
      });

      // Penjumlahan
      document.getElementById('btn-speak-add').addEventListener('click', () => {
        const q = global.ABI_DATA.additionQuestions[addIndex];
        global.ABIAudio.speak(`${NUMBER_WORDS[q.a]} ditambah ${NUMBER_WORDS[q.b]} sama dengan berapa?`);
      });
      document.getElementById('btn-add-next').addEventListener('click', () => {
        global.ABIAudio.playClick();
        if (addIndex < global.ABI_DATA.additionQuestions.length - 1) {
          addIndex++;
          renderAdditionQuestion(true);
        } else {
          const earned = Math.max(1, Math.min(3, Math.ceil(addCorrectCount / 3)));
          helpers.showReward(
            'math',
            earned,
            `Kamu menyelesaikan ${global.ABI_DATA.additionQuestions.length} soal penjumlahan!`,
            () => helpers.openModule('math', 'addition')
          );
        }
      });
    },

    enter(subMode) {
      const target = subMode || global.ABIStorage.getState().lastSubMode.math || 'count';
      switchSubMode(target, true);
    },

    leave() {
      clearCountTimers();
    }
  };
})(window);
