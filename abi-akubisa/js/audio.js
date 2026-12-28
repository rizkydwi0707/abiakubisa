/**
 * Sistem Audio & Umpan Balik Suara Interaktif ABI.
 * - Menggunakan Web Speech API (id-ID) secara sinkron di user gesture.
 * - Otomatis memakai fallback audio Bahasa Indonesia alami (tts.php) bila
 *   browser/Windows belum memiliki suara id-ID atau Web Speech gagal/tergantung.
 * - Menyediakan efek suara Web Audio API tanpa file eksternal.
 */
(function (global) {
  let audioCtx = null;
  let idVoice = null;
  let unlocked = false;
  let activeUtterance = null;
  let speakWatchdog = null;
  let listeners = [];

  const ttsAudio = new Audio();
  ttsAudio.preload = 'auto';

  function isHttpOrigin() {
    return global.location && /^https?:$/i.test(global.location.protocol);
  }

  function ensureAudioContext() {
    if (!audioCtx) {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (Ctx) {
        audioCtx = new Ctx();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => { });
    }
    return audioCtx;
  }

  function clearWatchdog() {
    if (speakWatchdog) {
      clearTimeout(speakWatchdog);
      speakWatchdog = null;
    }
  }

  function stopCloudAudio() {
    try {
      ttsAudio.pause();
      ttsAudio.currentTime = 0;
    } catch (e) {}
  }

  function scoreIndonesianVoice(v) {
    const lang = (v.lang || '').toLowerCase();
    const name = (v.name || '').toLowerCase();

    if (!lang.startsWith('id')) return -1;

    let score = 50;
    if (lang === 'id-id' || lang === 'id_id') score += 20;
    if (name.includes('gadis')) score += 40;
    if (name.includes('google') && name.includes('indonesia')) score += 35;
    if (name.includes('natural')) score += 25;
    if (name.includes('online')) score += 10;
    if (name.includes('ardi')) score += 15;
    if (name.includes('damayanti')) score += 20;
    return score;
  }

  function getSortedVoices() {
    if (!('speechSynthesis' in global)) return [];
    const voices = global.speechSynthesis.getVoices() || [];
    return voices
      .slice()
      .sort((a, b) => scoreIndonesianVoice(b) - scoreIndonesianVoice(a));
  }

  function pickIndonesianVoice() {
    const voices = getSortedVoices();
    if (!voices.length) return null;

    const savedURI = global.ABIStorage && global.ABIStorage.getVoiceURI();
    if (savedURI && savedURI !== '__cloud_id__') {
      const chosen = voices.find((v) => v.voiceURI === savedURI);
      if (chosen) return chosen;
    }

    const bestId = voices.find((v) => scoreIndonesianVoice(v) > 0);
    return bestId || null;
  }

  function notifyListeners() {
    listeners.forEach((fn) => {
      try { fn(); } catch (e) { }
    });
  }

  if ('speechSynthesis' in global) {
    idVoice = pickIndonesianVoice();
    if (typeof global.speechSynthesis.onvoiceschanged !== 'undefined') {
      global.speechSynthesis.onvoiceschanged = () => {
        idVoice = pickIndonesianVoice();
        notifyListeners();
      };
    }
  }

  function scheduleTone(ctx, freq, duration, type, startOffset, gainLevel) {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playTone(freq, duration, type = 'sine', startOffset = 0, gainLevel = 0.16) {
    if (!global.ABIStorage.isSoundEnabled()) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume()
        .then(() => scheduleTone(ctx, freq, duration, type, startOffset, gainLevel))
        .catch(() => {});
    } else {
      scheduleTone(ctx, freq, duration, type, startOffset, gainLevel);
    }
  }

  function playCloudIndonesianTTS(text, options, onFailFallback) {
    if (!isHttpOrigin()) {
      if (typeof onFailFallback === 'function') onFailFallback();
      return;
    }

    stopCloudAudio();
    const src = `tts.php?q=${encodeURIComponent(text)}`;
    ttsAudio.onended = () => {
      if (typeof options.onend === 'function') options.onend();
    };
    ttsAudio.onerror = () => {
      if (typeof onFailFallback === 'function') onFailFallback();
    };
    ttsAudio.playbackRate = typeof options.rate === 'number' ? Math.max(0.85, Math.min(1.1, options.rate)) : 0.96;
    ttsAudio.src = src;

    const p = ttsAudio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (typeof onFailFallback === 'function') onFailFallback();
      });
    }
  }

  function speakViaWebSpeech(text, options, forceDefaultVoice) {
    if (!('speechSynthesis' in global)) return;
    const synth = global.speechSynthesis;
    const chosenVoice = forceDefaultVoice ? null : pickIndonesianVoice();

    try {
      if (synth.paused) synth.resume();
      if (synth.speaking || synth.pending) synth.cancel();

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'id-ID';
      if (chosenVoice) {
        utter.voice = chosenVoice;
      }
      utter.rate = typeof options.rate === 'number' ? options.rate : 0.96;
      utter.pitch = typeof options.pitch === 'number' ? options.pitch : 1.0;
      utter.volume = 1;

      let started = false;
      clearWatchdog();

      utter.onstart = () => {
        started = true;
        clearWatchdog();
      };

      utter.onend = () => {
        clearWatchdog();
        if (activeUtterance === utter) activeUtterance = null;
        if (typeof options.onend === 'function') options.onend();
      };

      utter.onerror = () => {
        clearWatchdog();
        if (activeUtterance === utter) activeUtterance = null;
        if (!forceDefaultVoice && isHttpOrigin()) {
          playCloudIndonesianTTS(text, options, () => speakViaWebSpeech(text, options, true));
        } else if (!forceDefaultVoice) {
          speakViaWebSpeech(text, options, true);
        }
      };

      // Watchdog jika Chromium menggantung tanpa onstart/onerror
      if (!forceDefaultVoice && isHttpOrigin()) {
        speakWatchdog = setTimeout(() => {
          if (!started && activeUtterance === utter) {
            try { synth.cancel(); } catch (e) {}
            activeUtterance = null;
            playCloudIndonesianTTS(text, options, () => speakViaWebSpeech(text, options, true));
          }
        }, 700);
      }

      activeUtterance = utter;
      synth.speak(utter);
      if (synth.paused) synth.resume();
    } catch (err) {
      if (!forceDefaultVoice && isHttpOrigin()) {
        playCloudIndonesianTTS(text, options);
      }
    }
  }

  global.ABIAudio = {
    unlock() {
      unlocked = true;
      ensureAudioContext();
      if ('speechSynthesis' in global) {
        try {
          if (global.speechSynthesis.paused) {
            global.speechSynthesis.resume();
          }
        } catch (e) {}
        idVoice = pickIndonesianVoice();
      }
      this.playClick();
    },

    speak(text, options = {}) {
      if (!text || !global.ABIStorage.isSoundEnabled()) return;
      ensureAudioContext();
      clearWatchdog();
      stopCloudAudio();

      const savedURI = global.ABIStorage && global.ABIStorage.getVoiceURI();
      const hasNativeId = this.hasIndonesianVoice();

      // Prioritaskan suara alami Bahasa Indonesia dari server lokal jika user memilihnya
      // atau jika browser/OS tidak punya suara id-ID (mis. hanya en-US David/Zira)
      if (isHttpOrigin() && (savedURI === '__cloud_id__' || (!savedURI && !hasNativeId))) {
        if ('speechSynthesis' in global) {
          try {
            if (global.speechSynthesis.speaking || global.speechSynthesis.pending) {
              global.speechSynthesis.cancel();
            }
          } catch (e) {}
        }
        playCloudIndonesianTTS(text, options, () => speakViaWebSpeech(text, options, false));
        return;
      }

      speakViaWebSpeech(text, options, false);
    },

    stopSpeaking() {
      clearWatchdog();
      stopCloudAudio();
      activeUtterance = null;
      if ('speechSynthesis' in global) {
        try {
          global.speechSynthesis.cancel();
        } catch (e) { }
      }
    },

    getAvailableVoices() {
      return getSortedVoices();
    },

    getActiveVoice() {
      if (!idVoice) idVoice = pickIndonesianVoice();
      return idVoice;
    },

    hasIndonesianVoice() {
      const voices = getSortedVoices();
      return voices.some((v) => scoreIndonesianVoice(v) > 0);
    },

    isUsingCloudIndonesian() {
      const savedURI = global.ABIStorage && global.ABIStorage.getVoiceURI();
      return isHttpOrigin() && (savedURI === '__cloud_id__' || (!savedURI && !this.hasIndonesianVoice()));
    },

    setPreferredVoice(voiceURI) {
      global.ABIStorage.setVoiceURI(voiceURI);
      idVoice = pickIndonesianVoice();
      notifyListeners();
    },

    onVoicesReady(cb) {
      if (typeof cb === 'function') listeners.push(cb);
    },

    playClick() {
      playTone(540, 0.08, 'sine', 0, 0.12);
    },

    playSuccess() {
      playTone(523.25, 0.12, 'triangle', 0, 0.18);
      playTone(659.25, 0.12, 'triangle', 0.1, 0.18);
      playTone(783.99, 0.16, 'triangle', 0.2, 0.2);
      playTone(1046.5, 0.28, 'triangle', 0.3, 0.2);
    },

    playError() {
      playTone(300, 0.14, 'sine', 0, 0.15);
      playTone(230, 0.22, 'sine', 0.12, 0.15);
    },

    playStar() {
      playTone(880, 0.12, 'sine', 0, 0.16);
      playTone(1174.66, 0.22, 'sine', 0.09, 0.16);
    },

    playCelebration() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        playTone(n, idx === notes.length - 1 ? 0.38 : 0.14, 'triangle', idx * 0.11, 0.18);
      });
    },

    isUnlocked() {
      return unlocked;
    }
  };
})(window);
