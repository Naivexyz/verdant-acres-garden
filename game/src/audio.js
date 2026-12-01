// Verdant Acres — synthesized sound effects.
// One clear job: every sound is built with WebAudio oscillators and filtered
// noise. No audio files, no network, nothing to load.

(function () {
  'use strict';

  var ctx = null;
  var muted = false;

  function ensureCtx() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    var c = ensureCtx();
    if (!c) return;
    var t = c.currentTime;
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol || 0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur, vol, filterFreq) {
    if (muted) return;
    var c = ensureCtx();
    if (!c) return;
    var t = c.currentTime;
    var len = Math.max(1, Math.floor(c.sampleRate * dur));
    var buf = c.createBuffer(1, len, c.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    var src = c.createBufferSource();
    src.buffer = buf;
    var filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq || 1200;
    var gain = c.createGain();
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(t);
  }

  var Sfx = {
    unlock: function () {
      var c = ensureCtx();
      if (c && c.state === 'suspended') c.resume();
    },
    toggleMute: function () {
      muted = !muted;
      return muted;
    },
    isMuted: function () { return muted; },
    dig: function () { noise(0.12, 0.2, 300); tone(90, 0.12, 'triangle', 0.18, 55); },
    plant: function () { tone(520, 0.09, 'sine', 0.14, 760); tone(780, 0.12, 'sine', 0.10, 990); },
    water: function () { noise(0.35, 0.10, 2400); tone(300, 0.3, 'sine', 0.05, 180); },
    harvest: function () {
      var notes = [523, 659, 784];
      for (var i = 0; i < notes.length; i++) {
        (function (f, delay) {
          setTimeout(function () { tone(f, 0.14, 'triangle', 0.16); }, delay);
        })(notes[i], i * 70);
      }
    },
    coin: function () { tone(988, 0.08, 'square', 0.07); tone(1319, 0.16, 'square', 0.07); },
    spray: function () { noise(0.25, 0.14, 4200); },
    error: function () { tone(160, 0.18, 'sawtooth', 0.10, 110); },
    dayEnd: function () {
      var notes = [392, 523, 659];
      for (var i = 0; i < notes.length; i++) {
        (function (f, delay) {
          setTimeout(function () { tone(f, 0.22, 'sine', 0.13); }, delay);
        })(notes[i], i * 110);
      }
    },
    buy: function () { tone(660, 0.1, 'triangle', 0.14); tone(880, 0.18, 'triangle', 0.14); },
    wither: function () { tone(220, 0.3, 'sawtooth', 0.08, 90); },
    click: function () { tone(700, 0.05, 'square', 0.06); }
  };

  window.VerdantSfx = Sfx;
})();
