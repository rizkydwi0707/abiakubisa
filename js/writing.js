/**
 * Modul Menulis (Tracing Kanvas Interaktif):
 * - Mendukung sentuhan layar HP dan mouse desktop via Pointer Events
 * - Menampilkan panduan urutan goresan (nomor titik awal + panah arah)
 * - Mendeteksi cakupan goresan untuk memberi apresiasi & ilustrasi benda
 */
(function (global) {
  let helpers = null;
  let mode = 'letters'; // 'letters' | 'numbers'
  let charIndex = 0;
  let brushColor = '#FF6B35';

  let guideCanvas = null;
  let drawCanvas = null;
  let guideCtx = null;
  let drawCtx = null;
  let isDrawing = false;
  let lastPoint = null;
  let canvasSize = 300;

  let guideSamples = []; // Titik-titik sepanjang path untuk cek cakupan
  let coveredSamples = new Set();

  function getItems() {
    return mode === 'letters' ? global.ABI_DATA.letters : global.ABI_DATA.numbers;
  }

  function getCurrentItem() {
    const items = getItems();
    return items[charIndex] || items[0];
  }

  function buildGuideSamples(strokes) {
    const samples = [];
    strokes.forEach((stroke) => {
      for (let i = 0; i < stroke.length - 1; i++) {
        const [x1, y1] = stroke[i];
        const [x2, y2] = stroke[i + 1];
        const dist = Math.hypot(x2 - x1, y2 - y1);
        const steps = Math.max(4, Math.ceil(dist / 5));
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          samples.push({
            x: x1 + (x2 - x1) * t,
            y: y1 + (y2 - y1) * t
          });
        }
      }
    });
    return samples;
  }

  function resizeCanvases() {
    const wrapper = document.getElementById('canvas-wrapper');
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const size = Math.max(200, Math.floor(Math.min(rect.width, rect.height || rect.width)));
    canvasSize = size;

    const dpr = Math.min(global.devicePixelRatio || 1, 2);
    [guideCanvas, drawCanvas].forEach((cvs) => {
      cvs.width = size * dpr;
      cvs.height = size * dpr;
      const ctx = cvs.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    });

    renderGuide();
  }

  function toPx(pt) {
    return {
      x: (pt[0] / 100) * canvasSize,
      y: (pt[1] / 100) * canvasSize
    };
  }

  function drawArrowhead(ctx, from, to, color) {
    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    const len = Math.max(8, canvasSize * 0.032);
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(to.x, to.y);
    ctx.lineTo(to.x - len * Math.cos(angle - Math.PI / 6), to.y - len * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(to.x - len * Math.cos(angle + Math.PI / 6), to.y - len * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function renderGuide() {
    if (!guideCtx) return;
    const item = getCurrentItem();
    const labelChar = mode === 'letters' ? item.char : item.digit;

    guideCtx.clearRect(0, 0, canvasSize, canvasSize);

    // 1. Garis bantu buku tulis anak
    guideCtx.save();
    guideCtx.strokeStyle = '#e2e8f0';
    guideCtx.lineWidth = 2;
    [0.14, 0.5, 0.86].forEach((ratio, idx) => {
      const y = canvasSize * ratio;
      guideCtx.beginPath();
      guideCtx.setLineDash(idx === 1 ? [8, 8] : []);
      guideCtx.moveTo(16, y);
      guideCtx.lineTo(canvasSize - 16, y);
      guideCtx.stroke();
    });
    guideCtx.restore();

    // 2. Siluet huruf/angka besar lembut di latar belakang
    guideCtx.save();
    guideCtx.fillStyle = 'rgba(148, 163, 184, 0.16)';
    guideCtx.font = `700 ${Math.floor(canvasSize * 0.72)}px Fredoka, Nunito, sans-serif`;
    guideCtx.textAlign = 'center';
    guideCtx.textBaseline = 'middle';
    guideCtx.fillText(labelChar, canvasSize / 2, canvasSize * 0.52);
    guideCtx.restore();

    // 3. Jalur garis putus-putus + urutan nomor + panah arah
    const strokeColors = ['#0284c7', '#16a34a', '#9333ea', '#e11d48'];
    item.strokes.forEach((stroke, sIdx) => {
      if (stroke.length < 2) return;
      const color = strokeColors[sIdx % strokeColors.length];

      guideCtx.save();
      guideCtx.strokeStyle = color;
      guideCtx.globalAlpha = 0.55;
      guideCtx.lineWidth = Math.max(5, canvasSize * 0.022);
      guideCtx.lineCap = 'round';
      guideCtx.lineJoin = 'round';
      guideCtx.setLineDash([8, 10]);

      guideCtx.beginPath();
      const first = toPx(stroke[0]);
      guideCtx.moveTo(first.x, first.y);
      for (let i = 1; i < stroke.length; i++) {
        const p = toPx(stroke[i]);
        guideCtx.lineTo(p.x, p.y);
      }
      guideCtx.stroke();
      guideCtx.restore();

      // Panah arah di segmen pertama
      const p0 = toPx(stroke[0]);
      const p1 = toPx(stroke[1]);
      const mid = {
        x: p0.x + (p1.x - p0.x) * 0.45,
        y: p0.y + (p1.y - p0.y) * 0.45
      };
      drawArrowhead(guideCtx, p0, mid, color);

      // Titik awal bernomor (1, 2, 3...)
      const badgeR = Math.max(11, canvasSize * 0.042);
      guideCtx.save();
      guideCtx.fillStyle = color;
      guideCtx.beginPath();
      guideCtx.arc(p0.x, p0.y, badgeR, 0, Math.PI * 2);
      guideCtx.fill();
      guideCtx.lineWidth = 2;
      guideCtx.strokeStyle = '#ffffff';
      guideCtx.stroke();

      guideCtx.fillStyle = '#ffffff';
      guideCtx.font = `800 ${Math.floor(badgeR * 1.15)}px Nunito, sans-serif`;
      guideCtx.textAlign = 'center';
      guideCtx.textBaseline = 'middle';
      guideCtx.fillText(String(sIdx + 1), p0.x, p0.y + 1);
      guideCtx.restore();
    });

    guideSamples = buildGuideSamples(item.strokes);
  }

  function clearDrawing() {
    if (drawCtx) {
      drawCtx.clearRect(0, 0, canvasSize, canvasSize);
    }
    coveredSamples.clear();
    const rewardCard = document.getElementById('writing-reward-card');
    rewardCard.classList.remove('celebrate');
  }

  function markCoverage(px, py) {
    const nx = (px / canvasSize) * 100;
    const ny = (py / canvasSize) * 100;
    const radius = 14;
    guideSamples.forEach((sample, idx) => {
      if (!coveredSamples.has(idx)) {
        const d = Math.hypot(nx - sample.x, ny - sample.y);
        if (d <= radius) {
          coveredSamples.add(idx);
        }
      }
    });
  }

  function getPointerPos(e) {
    const rect = drawCanvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  function drawLineSegment(from, to) {
    drawCtx.save();
    drawCtx.strokeStyle = brushColor;
    drawCtx.lineWidth = Math.max(14, canvasSize * 0.055);
    drawCtx.lineCap = 'round';
    drawCtx.lineJoin = 'round';
    drawCtx.beginPath();
    drawCtx.moveTo(from.x, from.y);
    drawCtx.lineTo(to.x, to.y);
    drawCtx.stroke();
    drawCtx.restore();
  }

  function renderUI(speakNow = false) {
    const items = getItems();
    const item = getCurrentItem();
    const charLabel = mode === 'letters' ? item.char : item.digit;

    document.getElementById('writing-progress').textContent = `${charIndex + 1} / ${items.length}`;
    document.getElementById('writing-guide-label').textContent = `Ikuti nomor 1 (${item.strokes.length} garis)`;

    const rewardCard = document.getElementById('writing-reward-card');
    rewardCard.classList.remove('celebrate');
    document.getElementById('writing-reward-emoji').textContent = item.emoji;

    if (mode === 'letters') {
      document.getElementById('writing-reward-title').textContent = `${item.char} untuk ${item.word}`;
    } else {
      document.getElementById('writing-reward-title').textContent = `Angka ${item.digit} (${item.word})`;
    }
    document.getElementById('writing-reward-desc').textContent = 'Tebalkan garis putus-putus pada kanvas lalu tekan Selesai!';

    // Strip pemilih karakter
    const strip = document.getElementById('writing-char-strip');
    strip.innerHTML = '';
    items.forEach((it, idx) => {
      const ch = mode === 'letters' ? it.char : it.digit;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'strip-btn' +
        (idx === charIndex ? ' active' : '') +
        (global.ABIStorage.isCompleted('writing', `write_${mode}_${ch}`) ? ' done' : '');
      btn.textContent = ch;
      btn.addEventListener('click', () => {
        global.ABIAudio.playClick();
        charIndex = idx;
        clearDrawing();
        renderGuide();
        renderUI(true);
      });
      strip.appendChild(btn);
    });

    clearDrawing();
    resizeCanvases();

    if (speakNow) {
      speakPrompt();
    }
  }

  function speakPrompt() {
    const item = getCurrentItem();
    if (mode === 'letters') {
      global.ABIAudio.speak(`Ayo tebalkan huruf ${item.ttsName}! Mulai dari titik nomor satu.`);
    } else {
      global.ABIAudio.speak(`Ayo tebalkan angka ${item.word}! Mulai dari titik nomor satu.`);
    }
  }

  function handleCheckTracing() {
    const ratio = guideSamples.length > 0 ? coveredSamples.size / guideSamples.length : 0;
    const item = getCurrentItem();
    const rewardCard = document.getElementById('writing-reward-card');
    const descEl = document.getElementById('writing-reward-desc');

    if (ratio < 0.28) {
      global.ABIAudio.playError();
      global.ABIAudio.speak('Ayo tebalkan garis putus-putusnya dulu ya!');
      descEl.textContent = 'Ayo tebalkan garis putus-putusnya lebih penuh dulu ya!';
      return;
    }

    global.ABIAudio.playSuccess();
    rewardCard.classList.add('celebrate');

    if (mode === 'letters') {
      descEl.textContent = `Hebat! Kamu berhasil menulis huruf ${item.char}, ${item.char} untuk ${item.word}!`;
      global.ABIAudio.speak(`Hebat! Kamu berhasil menulis huruf ${item.ttsName}. ${item.ttsName} untuk ${item.word}!`);
      helpers.awardStar('writing', `write_letters_${item.char}`, rewardCard, 1);
    } else {
      descEl.textContent = `Hebat! Kamu berhasil menulis angka ${item.digit} (${item.word})!`;
      global.ABIAudio.speak(`Hebat! Kamu berhasil menulis angka ${item.word}!`);
      helpers.awardStar('writing', `write_numbers_${item.digit}`, rewardCard, 1);
    }

    // Perbarui badge selesai di strip
    const ch = mode === 'letters' ? item.char : item.digit;
    const stripBtns = document.querySelectorAll('#writing-char-strip .strip-btn');
    if (stripBtns[charIndex]) {
      stripBtns[charIndex].classList.add('done');
    }
  }

  function switchMode(newMode, speakNow = true) {
    mode = newMode;
    charIndex = 0;
    global.ABIStorage.setSubMode('writing', newMode);

    document.querySelectorAll('#view-writing .tab-btn').forEach((btn) => {
      const active = btn.dataset.writingMode === newMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    renderUI(speakNow);
  }

  global.ABIWriting = {
    init(appHelpers) {
      helpers = appHelpers;
      guideCanvas = document.getElementById('tracing-guide-canvas');
      drawCanvas = document.getElementById('tracing-draw-canvas');
      guideCtx = guideCanvas.getContext('2d');
      drawCtx = drawCanvas.getContext('2d');

      // Pointer Events untuk mouse & layar sentuh
      drawCanvas.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        drawCanvas.setPointerCapture(e.pointerId);
        isDrawing = true;
        lastPoint = getPointerPos(e);
        drawLineSegment(lastPoint, { x: lastPoint.x + 0.1, y: lastPoint.y + 0.1 });
        markCoverage(lastPoint.x, lastPoint.y);
      });

      drawCanvas.addEventListener('pointermove', (e) => {
        if (!isDrawing) return;
        e.preventDefault();
        const pt = getPointerPos(e);
        drawLineSegment(lastPoint, pt);
        markCoverage(pt.x, pt.y);
        lastPoint = pt;
      });

      const stopDraw = () => {
        isDrawing = false;
        lastPoint = null;
      };
      drawCanvas.addEventListener('pointerup', stopDraw);
      drawCanvas.addEventListener('pointercancel', stopDraw);

      // Pilihan warna krayon
      document.querySelectorAll('#writing-colors .color-dot').forEach((dot) => {
        dot.addEventListener('click', () => {
          global.ABIAudio.playClick();
          brushColor = dot.dataset.color;
          document.querySelectorAll('#writing-colors .color-dot').forEach((d) => d.classList.remove('active'));
          dot.classList.add('active');
        });
      });

      document.querySelectorAll('#view-writing .tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          global.ABIAudio.playClick();
          switchMode(btn.dataset.writingMode, true);
        });
      });

      document.getElementById('btn-canvas-clear').addEventListener('click', () => {
        global.ABIAudio.playClick();
        clearDrawing();
      });
      document.getElementById('btn-canvas-check').addEventListener('click', handleCheckTracing);
      document.getElementById('btn-speak-writing').addEventListener('click', speakPrompt);

      document.getElementById('btn-writing-prev').addEventListener('click', () => {
        global.ABIAudio.playClick();
        const len = getItems().length;
        charIndex = (charIndex - 1 + len) % len;
        renderUI(true);
      });

      document.getElementById('btn-writing-next').addEventListener('click', () => {
        global.ABIAudio.playClick();
        const len = getItems().length;
        charIndex = (charIndex + 1) % len;
        renderUI(true);
      });

      global.addEventListener('resize', () => {
        if (document.getElementById('view-writing').classList.contains('active')) {
          resizeCanvases();
        }
      });
    },

    enter(subMode) {
      const target = subMode || global.ABIStorage.getState().lastSubMode.writing || 'letters';
      switchMode(target, true);
      requestAnimationFrame(resizeCanvases);
    },

    leave() {
      isDrawing = false;
    }
  };
})(window);
