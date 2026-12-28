/**
 * Controller Utama SPA ABI (Aku Bisa) – Calistung Interaktif.
 * Mengelola navigasi 6 halaman, status suara global, animasi bintang,
 * halaman apresiasi, dan modal panduan orang tua/guru.
 */
(function (global) {
  let currentView = 'view-home';
  let currentModule = null;
  let lastReplayFn = null;

  function updateStarUI() {
    const state = global.ABIStorage.getState();
    document.getElementById('global-star-count').textContent = String(global.ABIStorage.getTotalStars());
    document.getElementById('stars-reading').textContent = String(state.progress.reading.stars || 0);
    document.getElementById('stars-writing').textContent = String(state.progress.writing.stars || 0);
    document.getElementById('stars-math').textContent = String(state.progress.math.stars || 0);
  }

  function updateSoundUI() {
    const enabled = global.ABIStorage.isSoundEnabled();
    const btn = document.getElementById('btn-global-sound');
    const icon = document.getElementById('sound-icon');
    icon.textContent = enabled ? '🔊' : '🔇';
    btn.classList.toggle('muted', !enabled);
    btn.setAttribute('aria-label', enabled ? 'Suara Aktif' : 'Suara Mati');
    btn.title = enabled ? 'Matikan Suara' : 'Aktifkan Suara';
  }

  function spawnFloatingStar(sourceEl) {
    const layer = document.getElementById('floating-stars-layer');
    const star = document.createElement('div');
    star.className = 'float-star';
    star.textContent = '⭐';

    let x = global.innerWidth / 2;
    let y = global.innerHeight / 2;
    if (sourceEl && typeof sourceEl.getBoundingClientRect === 'function') {
      const rect = sourceEl.getBoundingClientRect();
      if (rect.width > 0) {
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 3;
      }
    }
    star.style.left = `${x}px`;
    star.style.top = `${y}px`;
    layer.appendChild(star);
    setTimeout(() => star.remove(), 1150);
  }

  function leaveActiveModule() {
    global.ABIAudio.stopSpeaking();
    if (currentModule === 'reading') global.ABIReading.leave();
    if (currentModule === 'writing') global.ABIWriting.leave();
    if (currentModule === 'math') global.ABIMath.leave();
  }

  function showView(viewId) {
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const target = document.getElementById(viewId);
    if (target) target.classList.add('active');
    currentView = viewId;

    const backBtn = document.getElementById('btn-global-back');
    const homeBtn = document.getElementById('btn-global-home');

    const isHome = viewId === 'view-home';
    backBtn.classList.toggle('hidden', isHome);
    homeBtn.classList.toggle('hidden', isHome || viewId === 'view-modules');
  }

  function openModulesMenu(speakNow = true) {
    leaveActiveModule();
    currentModule = null;
    updateStarUI();
    showView('view-modules');
    if (speakNow) {
      global.ABIAudio.speak('Ayo pilih pelajaran! Mau belajar membaca, menulis, atau berhitung?');
    }
  }

  function openModule(mod, subMode) {
    leaveActiveModule();
    currentModule = mod;
    global.ABIStorage.setLastModule(mod);

    if (mod === 'reading') {
      showView('view-reading');
      global.ABIReading.enter(subMode);
    } else if (mod === 'writing') {
      showView('view-writing');
      global.ABIWriting.enter(subMode);
    } else if (mod === 'math') {
      showView('view-math');
      global.ABIMath.enter(subMode);
    }
  }

  function renderConfetti() {
    const layer = document.getElementById('confetti-layer');
    layer.innerHTML = '';
    const colors = ['#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#8b5cf6'];
    for (let i = 0; i < 24; i++) {
      const dot = document.createElement('span');
      dot.className = 'confetti-dot';
      dot.style.left = `${Math.random() * 100}%`;
      dot.style.backgroundColor = colors[i % colors.length];
      dot.style.animationDelay = `${Math.random() * 1.6}s`;
      dot.style.animationDuration = `${1.8 + Math.random() * 1.2}s`;
      layer.appendChild(dot);
    }
  }

  function showReward(mod, starsCount, subtitle, replayCallback) {
    leaveActiveModule();
    lastReplayFn = replayCallback;
    showView('view-reward');

    document.getElementById('reward-subtitle').textContent = subtitle || 'Kamu sudah menyelesaikan latihan dengan sangat baik!';
    document.getElementById('reward-score-pill').textContent = `+${starsCount} Bintang Bonus!`;

    const starsRow = document.getElementById('earned-stars-row');
    starsRow.innerHTML = '';
    for (let i = 0; i < starsCount; i++) {
      const sp = document.createElement('span');
      sp.className = 'big-star';
      sp.textContent = '⭐';
      starsRow.appendChild(sp);
    }

    global.ABIStorage.addStar(mod, null, starsCount);
    updateStarUI();
    renderConfetti();

    global.ABIAudio.playCelebration();
    global.ABIAudio.speak('Luar biasa! Kamu hebat sekali! Bintangmu bertambah!');
  }

  const appHelpers = {
    awardStar(mod, itemId, sourceEl, amount = 1) {
      global.ABIStorage.addStar(mod, itemId, amount);
      updateStarUI();
      global.ABIAudio.playStar();
      spawnFloatingStar(sourceEl);
    },
    openModule,
    showReward
  };

  function bindGlobalEvents() {
    // Tombol Mulai di Beranda (membuka izin audio browser)
    document.getElementById('btn-start-play').addEventListener('click', () => {
      global.ABIAudio.unlock();
      openModulesMenu(true);
    });

    // Kartu Pilihan Modul
    document.querySelectorAll('.module-card').forEach((card) => {
      card.addEventListener('click', () => {
        global.ABIAudio.unlock();
        openModule(card.dataset.module);
      });
    });

    document.getElementById('btn-speak-modules').addEventListener('click', () => {
      global.ABIAudio.unlock();
      global.ABIAudio.speak('Ayo pilih pelajaran! Mau belajar membaca, menulis, atau berhitung?');
    });

    // Navigasi Kembali & Beranda
    document.getElementById('btn-global-back').addEventListener('click', () => {
      global.ABIAudio.playClick();
      if (currentView === 'view-modules') {
        leaveActiveModule();
        showView('view-home');
      } else {
        openModulesMenu(true);
      }
    });

    document.getElementById('btn-global-home').addEventListener('click', () => {
      global.ABIAudio.playClick();
      leaveActiveModule();
      currentModule = null;
      showView('view-home');
    });

    // Pengaturan Suara / Mute Global
    document.getElementById('btn-global-sound').addEventListener('click', () => {
      const next = !global.ABIStorage.isSoundEnabled();
      global.ABIStorage.setSoundEnabled(next);
      updateSoundUI();
      if (next) {
        global.ABIAudio.unlock();
        global.ABIAudio.speak('Suara aktif!');
      } else {
        global.ABIAudio.stopSpeaking();
      }
    });

    // Modal Info & Pengaturan Suara
    const infoModal = document.getElementById('info-modal');
    const closeInfo = () => infoModal.classList.add('hidden');

    function populateVoiceSettings() {
      const select = document.getElementById('voice-select');
      const status = document.getElementById('voice-status');
      const voices = global.ABIAudio.getAvailableVoices();
      const active = global.ABIAudio.getActiveVoice();
      const savedURI = global.ABIStorage.getVoiceURI();

      select.innerHTML = '';
      const autoOpt = document.createElement('option');
      autoOpt.value = '';
      autoOpt.textContent = 'Otomatis (Terbaik Bahasa Indonesia)';
      select.appendChild(autoOpt);

      if (/^https?:$/i.test(global.location.protocol)) {
        const cloudOpt = document.createElement('option');
        cloudOpt.value = '__cloud_id__';
        cloudOpt.textContent = 'Suara Alami Indonesia (Online Jernih)';
        if (savedURI === '__cloud_id__') {
          cloudOpt.selected = true;
        }
        select.appendChild(cloudOpt);
      }

      voices.forEach((v) => {
        const opt = document.createElement('option');
        opt.value = v.voiceURI;
        opt.textContent = `${v.name} (${v.lang})`;
        if (savedURI && v.voiceURI === savedURI) {
          opt.selected = true;
        }
        select.appendChild(opt);
      });

      if (global.ABIAudio.isUsingCloudIndonesian()) {
        status.textContent = 'Suara aktif: Suara Alami Indonesia (Online Jernih id-ID)';
        status.className = 'voice-status';
      } else if (global.ABIAudio.hasIndonesianVoice() && active) {
        status.textContent = `Suara aktif: ${active.name} (${active.lang})`;
        status.className = 'voice-status';
      } else {
        status.textContent = 'Browser ini belum memiliki suara Bahasa Indonesia (id-ID). Jalankan lewat http://localhost/abi-akubisa/ atau gunakan Chrome/Edge online agar suara Bahasa Indonesia terdengar alami.';
        status.className = 'voice-status warn';
      }
    }

    document.getElementById('voice-select').addEventListener('change', (e) => {
      global.ABIAudio.setPreferredVoice(e.target.value);
      populateVoiceSettings();
    });

    document.getElementById('btn-test-voice').addEventListener('click', () => {
      global.ABIAudio.unlock();
      global.ABIAudio.speak('Halo! Aku Abi. Ayo kita belajar membaca, menulis, dan berhitung bersama!');
    });

    global.ABIAudio.onVoicesReady(populateVoiceSettings);

    document.getElementById('btn-global-info').addEventListener('click', () => {
      global.ABIAudio.playClick();
      populateVoiceSettings();
      infoModal.classList.remove('hidden');
    });
    document.getElementById('btn-close-info').addEventListener('click', closeInfo);
    document.getElementById('btn-ok-info').addEventListener('click', closeInfo);
    infoModal.addEventListener('click', (e) => {
      if (e.target === infoModal) closeInfo();
    });

    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      global.ABIStorage.resetAll();
      updateStarUI();
      updateSoundUI();
      closeInfo();
      global.ABIAudio.playClick();
      if (currentModule) {
        openModule(currentModule);
      }
    });

    // Halaman Apresiasi
    document.getElementById('btn-reward-replay').addEventListener('click', () => {
      global.ABIAudio.playClick();
      if (typeof lastReplayFn === 'function') {
        lastReplayFn();
      } else {
        openModulesMenu(true);
      }
    });
    document.getElementById('btn-reward-modules').addEventListener('click', () => {
      global.ABIAudio.playClick();
      openModulesMenu(true);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    updateStarUI();
    updateSoundUI();
    global.ABIReading.init(appHelpers);
    global.ABIWriting.init(appHelpers);
    global.ABIMath.init(appHelpers);
    bindGlobalEvents();
    showView('view-home');
  });
})(window);
