/**
 * Pengelola LocalStorage untuk ABI – Calistung Interaktif.
 * Menyimpan preferensi suara, modul terakhir, dan bintang di tiap modul.
 */
(function (global) {
  const STORAGE_KEY = 'abi_calistung_state_v1';

  const DEFAULT_STATE = {
    soundEnabled: true,
    voiceURI: '',
    lastModule: 'reading',
    lastSubMode: {
      reading: 'letters',
      writing: 'letters',
      math: 'count'
    },
    progress: {
      reading: { stars: 0, completed: [] },
      writing: { stars: 0, completed: [] },
      math: { stars: 0, completed: [] }
    }
  };

  function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefault();
      const parsed = JSON.parse(raw);
      const base = cloneDefault();
      return {
        soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : base.soundEnabled,
        voiceURI: typeof parsed.voiceURI === 'string' ? parsed.voiceURI : base.voiceURI,
        lastModule: parsed.lastModule || base.lastModule,
        lastSubMode: Object.assign({}, base.lastSubMode, parsed.lastSubMode || {}),
        progress: {
          reading: Object.assign({}, base.progress.reading, parsed.progress && parsed.progress.reading ? parsed.progress.reading : {}),
          writing: Object.assign({}, base.progress.writing, parsed.progress && parsed.progress.writing ? parsed.progress.writing : {}),
          math: Object.assign({}, base.progress.math, parsed.progress && parsed.progress.math ? parsed.progress.math : {})
        }
      };
    } catch (err) {
      return cloneDefault();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Abaikan jika LocalStorage dibatasi di mode privat
    }
  }

  let currentState = loadState();

  global.ABIStorage = {
    getState() {
      return currentState;
    },
    isSoundEnabled() {
      return currentState.soundEnabled;
    },
    setSoundEnabled(enabled) {
      currentState.soundEnabled = Boolean(enabled);
      saveState(currentState);
    },
    getVoiceURI() {
      return currentState.voiceURI || '';
    },
    setVoiceURI(uri) {
      currentState.voiceURI = uri || '';
      saveState(currentState);
    },
    setLastModule(mod) {
      currentState.lastModule = mod;
      saveState(currentState);
    },
    setSubMode(mod, subMode) {
      currentState.lastSubMode[mod] = subMode;
      saveState(currentState);
    },
    addStar(mod, itemId, amount = 1) {
      const modProg = currentState.progress[mod];
      if (!modProg) return 0;
      if (itemId && !modProg.completed.includes(itemId)) {
        modProg.completed.push(itemId);
      }
      modProg.stars += amount;
      saveState(currentState);
      return modProg.stars;
    },
    isCompleted(mod, itemId) {
      const modProg = currentState.progress[mod];
      return Boolean(modProg && modProg.completed.includes(itemId));
    },
    getTotalStars() {
      const p = currentState.progress;
      return (p.reading.stars || 0) + (p.writing.stars || 0) + (p.math.stars || 0);
    },
    resetAll() {
      currentState = cloneDefault();
      saveState(currentState);
      return currentState;
    }
  };
})(window);
