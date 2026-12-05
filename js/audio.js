(function (global) {
  'use strict';

  var XmasCard = (global.XmasCard = global.XmasCard || {});

  var NOTE_FREQ = {
    Bb2: 116.54,
    C3: 130.81,
    D3: 146.83,
    E3: 164.81,
    F3: 174.61,
    G3: 196.00,
    A3: 220.00,
    Bb3: 233.08,
    C4: 261.63,
    D4: 293.66,
    E4: 329.63,
    F4: 349.23,
    G4: 392.00,
    A4: 440.00,
    Bb4: 466.16,
    C5: 523.25,
    D5: 587.33,
    E5: 659.25,
    F5: 698.46,
    G5: 783.99,
    A5: 880.00,
    C6: 1046.50,
    F6: 1396.91
  };

  // Beat duration in seconds (~124 BPM, 3/4 waltz feel)
  var BEAT = 0.485;

  // "We Wish You a Merry Christmas" in F Major (melody + warm bass accompaniment)
  // Each entry: [beatOffset, note, durationBeats, velocity, isBass]
  var SCORE = [
    // Pickup bar: "We"
    [0.0, 'C4', 1.0, 0.55, false],

    // Bar 1: "wish you a Merry"
    [1.0, 'F3', 2.8, 0.34, true],
    [1.0, 'F4', 1.0, 0.72, false],
    [2.0, 'C4', 1.8, 0.22, true],
    [2.0, 'F4', 0.5, 0.62, false],
    [2.5, 'G4', 0.5, 0.64, false],
    [3.0, 'F4', 0.5, 0.62, false],
    [3.5, 'E4', 0.5, 0.58, false],

    // Bar 2: "Christmas, We"
    [4.0, 'Bb2', 2.8, 0.34, true],
    [4.0, 'D4', 1.0, 0.70, false],
    [5.0, 'F3', 1.8, 0.22, true],
    [5.0, 'D4', 1.0, 0.62, false],
    [6.0, 'D4', 1.0, 0.60, false],

    // Bar 3: "wish you a Merry"
    [7.0, 'G3', 2.8, 0.34, true],
    [7.0, 'G4', 1.0, 0.74, false],
    [8.0, 'D4', 1.6, 0.22, true],
    [8.0, 'G4', 0.5, 0.64, false],
    [8.5, 'A4', 0.5, 0.68, false],
    [9.0, 'G4', 0.5, 0.64, false],
    [9.5, 'F4', 0.5, 0.60, false],

    // Bar 4: "Christmas, We"
    [10.0, 'C3', 2.8, 0.34, true],
    [10.0, 'E4', 1.0, 0.70, false],
    [11.0, 'G3', 1.6, 0.22, true],
    [11.0, 'C4', 1.0, 0.58, false],
    [12.0, 'C4', 1.0, 0.56, false],

    // Bar 5: "wish you a Merry"
    [13.0, 'A3', 2.8, 0.32, true],
    [13.0, 'A4', 1.0, 0.78, false],
    [14.0, 'E4', 1.6, 0.20, true],
    [14.0, 'A4', 0.5, 0.68, false],
    [14.5, 'Bb4', 0.5, 0.72, false],
    [15.0, 'A4', 0.5, 0.68, false],
    [15.5, 'G4', 0.5, 0.64, false],

    // Bar 6: "Christmas and a"
    [16.0, 'D3', 2.8, 0.34, true],
    [16.0, 'F4', 1.0, 0.72, false],
    [17.0, 'A3', 1.6, 0.20, true],
    [17.0, 'D4', 1.0, 0.64, false],
    [18.0, 'C4', 0.5, 0.56, false],
    [18.5, 'C4', 0.5, 0.58, false],

    // Bar 7: "Happy New"
    [19.0, 'G3', 1.8, 0.30, true],
    [19.0, 'D4', 1.0, 0.68, false],
    [20.0, 'G4', 1.0, 0.74, false],
    [21.0, 'C3', 1.4, 0.32, true],
    [21.0, 'E4', 1.0, 0.70, false],

    // Bar 8: "Year! Good"
    [22.0, 'F3', 2.8, 0.36, true],
    [22.0, 'C4', 2.0, 0.22, true],
    [22.0, 'F4', 2.0, 0.78, false],
    [24.0, 'C4', 1.0, 0.56, false],

    // Bar 9: "tidings we"
    [25.0, 'F3', 2.8, 0.34, true],
    [25.0, 'F4', 1.0, 0.72, false],
    [26.0, 'C4', 1.6, 0.20, true],
    [26.0, 'F4', 1.0, 0.66, false],
    [27.0, 'F4', 1.0, 0.68, false],

    // Bar 10: "bring to"
    [28.0, 'C3', 2.8, 0.34, true],
    [28.0, 'E4', 2.0, 0.72, false],
    [29.0, 'G3', 1.6, 0.20, true],
    [30.0, 'E4', 1.0, 0.62, false],

    // Bar 11: "you and your"
    [31.0, 'Bb2', 2.8, 0.34, true],
    [31.0, 'F4', 1.0, 0.70, false],
    [32.0, 'E4', 1.0, 0.66, false],
    [33.0, 'D4', 1.0, 0.64, false],

    // Bar 12: "kin, Good"
    [34.0, 'C3', 2.8, 0.34, true],
    [34.0, 'C4', 2.0, 0.72, false],
    [35.0, 'G3', 1.5, 0.20, true],
    [36.0, 'G4', 1.0, 0.68, false],

    // Bar 13: "tidings for"
    [37.0, 'F3', 2.8, 0.34, true],
    [37.0, 'A4', 1.0, 0.78, false],
    [38.0, 'G4', 1.0, 0.72, false],
    [39.0, 'F4', 1.0, 0.68, false],

    // Bar 14: "Christmas and a"
    [40.0, 'A3', 2.8, 0.32, true],
    [40.0, 'C5', 1.0, 0.82, false],
    [41.0, 'C4', 1.0, 0.62, false],
    [42.0, 'C4', 0.5, 0.56, false],
    [42.5, 'C4', 0.5, 0.58, false],

    // Bar 15: "Happy New"
    [43.0, 'Bb2', 1.8, 0.34, true],
    [43.0, 'D4', 1.0, 0.68, false],
    [44.0, 'G4', 1.0, 0.74, false],
    [45.0, 'C3', 1.4, 0.34, true],
    [45.0, 'E4', 1.0, 0.70, false],

    // Bar 16: "Year!"
    [46.0, 'F3', 3.4, 0.38, true],
    [46.0, 'C4', 2.8, 0.24, true],
    [46.0, 'F4', 2.8, 0.80, false],
    [46.0, 'A4', 2.6, 0.32, false]
  ];

  var LOOP_BEATS = 50.0;
  var SPARKLE_SCALE = ['F5', 'G5', 'A5', 'C6', 'D5', 'F6'];

  function MusicBoxEngine() {
    this.ctx = null;
    this.master = null;
    this.dryGain = null;
    this.wetBus = null;
    this.isMuted = false;
    this.isPlaying = false;
    this.schedulerId = null;
    this.loopStartTime = 0;
    this.nextNoteIndex = 0;
    this.loopCount = 0;
    this.beatEnergy = 0;
    this.lastUpdateMs = performance.now();
    this.lastSparkleMs = 0;
  }

  MusicBoxEngine.prototype.ensureContext = function () {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    }

    var AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return null;

    var ctx = new AudioCtx();
    var compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.22;

    var masterFilter = ctx.createBiquadFilter();
    masterFilter.type = 'lowpass';
    masterFilter.frequency.value = 4800;
    masterFilter.Q.value = 0.7;

    var masterGain = ctx.createGain();
    masterGain.gain.value = this.isMuted ? 0 : 0.72;

    masterFilter.connect(compressor);
    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Warm shimmer delay echo
    var delayL = ctx.createDelay(1.0);
    var delayR = ctx.createDelay(1.0);
    delayL.delayTime.value = 0.27;
    delayR.delayTime.value = 0.41;

    var feedbackL = ctx.createGain();
    var feedbackR = ctx.createGain();
    feedbackL.gain.value = 0.24;
    feedbackR.gain.value = 0.20;

    var wetFilter = ctx.createBiquadFilter();
    wetFilter.type = 'lowpass';
    wetFilter.frequency.value = 2100;

    var wetGain = ctx.createGain();
    wetGain.gain.value = 0.26;

    delayL.connect(feedbackL);
    feedbackL.connect(delayR);
    delayR.connect(feedbackR);
    feedbackR.connect(delayL);

    delayL.connect(wetFilter);
    delayR.connect(wetFilter);
    wetFilter.connect(wetGain);
    wetGain.connect(masterFilter);

    this.ctx = ctx;
    this.master = masterGain;
    this.dryBus = masterFilter;
    this.wetBus = delayL;

    // Silent prime buffer for iOS Safari / WeChat WebView
    try {
      var buffer = ctx.createBuffer(1, 1, 22050);
      var source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    } catch (e) {}

    return ctx;
  };

  MusicBoxEngine.prototype.unlock = function () {
    var ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
  };

  MusicBoxEngine.prototype.playMusicBoxNote = function (freq, startTime, durationSec, velocity, isBass) {
    if (!this.ctx || !freq) return;
    var ctx = this.ctx;
    var t0 = Math.max(startTime, ctx.currentTime + 0.005);
    var decay = isBass ? Math.max(1.1, durationSec * 1.15) : Math.max(1.05, durationSec * 1.45);
    var peak = (isBass ? 0.13 : 0.16) * velocity;

    var oscMain = ctx.createOscillator();
    var gainMain = ctx.createGain();
    oscMain.type = 'sine';
    oscMain.frequency.setValueAtTime(freq, t0);

    gainMain.gain.setValueAtTime(0.0001, t0);
    gainMain.gain.linearRampToValueAtTime(peak, t0 + 0.008);
    gainMain.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);

    oscMain.connect(gainMain);
    gainMain.connect(this.dryBus);
    if (!isBass) {
      gainMain.connect(this.wetBus);
    }

    oscMain.start(t0);
    oscMain.stop(t0 + decay + 0.04);

    // Music-box metallic crystal overtone (2x & subtle 3x bell tine)
    if (!isBass) {
      var oscOver = ctx.createOscillator();
      var gainOver = ctx.createGain();
      oscOver.type = 'triangle';
      oscOver.frequency.setValueAtTime(freq * 2.0, t0);
      oscOver.detune.setValueAtTime((Math.random() - 0.5) * 4, t0);

      gainOver.gain.setValueAtTime(0.0001, t0);
      gainOver.gain.linearRampToValueAtTime(peak * 0.24, t0 + 0.004);
      gainOver.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.34);

      oscOver.connect(gainOver);
      gainOver.connect(this.dryBus);
      gainOver.connect(this.wetBus);

      oscOver.start(t0);
      oscOver.stop(t0 + 0.38);
    }
  };

  MusicBoxEngine.prototype.scheduleAhead = function () {
    if (!this.isPlaying || !this.ctx || this.isMuted) return;
    var lookAhead = 0.28;
    var now = this.ctx.currentTime;

    while (true) {
      if (this.nextNoteIndex >= SCORE.length) {
        this.loopCount += 1;
        this.loopStartTime += LOOP_BEATS * BEAT;
        this.nextNoteIndex = 0;
      }

      var item = SCORE[this.nextNoteIndex];
      var noteTime = this.loopStartTime + item[0] * BEAT;
      if (noteTime > now + lookAhead) {
        break;
      }

      if (noteTime >= now - 0.08) {
        var freq = NOTE_FREQ[item[1]];
        this.playMusicBoxNote(freq, noteTime, item[2] * BEAT, item[3], item[4]);
        if (!item[4]) {
          this.beatEnergy = Math.min(1.0, this.beatEnergy + item[3] * 0.65);
        }
      }
      this.nextNoteIndex += 1;
    }
  };

  MusicBoxEngine.prototype.startMusic = function () {
    this.unlock();
    if (!this.ctx) return;
    if (this.isPlaying) return;

    this.isPlaying = true;
    this.loopCount = 0;
    this.nextNoteIndex = 0;
    this.loopStartTime = this.ctx.currentTime + 0.16;

    var self = this;
    this.schedulerId = global.setInterval(function () {
      self.scheduleAhead();
    }, 80);
    this.scheduleAhead();
  };

  MusicBoxEngine.prototype.setMuted = function (muted) {
    this.isMuted = !!muted;
    if (this.master && this.ctx) {
      var now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(this.isMuted ? 0.0 : 0.72, now, 0.05);
    }
    if (!this.isMuted && this.isPlaying && this.ctx) {
      // Resync loop anchor cleanly after unmute
      this.loopStartTime = this.ctx.currentTime + 0.1;
      this.nextNoteIndex = 0;
    }
  };

  MusicBoxEngine.prototype.toggleMute = function () {
    this.unlock();
    this.setMuted(!this.isMuted);
    if (!this.isMuted && !this.isPlaying) {
      this.startMusic();
    }
    return this.isMuted;
  };

  MusicBoxEngine.prototype.getBeatEnergy = function () {
    var now = performance.now();
    var dt = Math.min(0.1, (now - this.lastUpdateMs) / 1000);
    this.lastUpdateMs = now;
    this.beatEnergy *= Math.exp(-dt * 4.5);
    return this.isMuted ? 0 : this.beatEnergy;
  };

  // Interactive SFX
  MusicBoxEngine.prototype.playRevealChime = function () {
    this.unlock();
    if (!this.ctx || this.isMuted) return;
    var arp = ['F4', 'A4', 'C5', 'F5', 'A5', 'C6'];
    var base = this.ctx.currentTime + 0.02;
    for (var i = 0; i < arp.length; i++) {
      this.playMusicBoxNote(NOTE_FREQ[arp[i]], base + i * 0.11, 1.4, 0.72, false);
    }
    this.beatEnergy = 1.0;
  };

  MusicBoxEngine.prototype.playWishLaunch = function () {
    this.unlock();
    if (!this.ctx || this.isMuted) return;
    var arp = ['C5', 'D5', 'F5', 'G5', 'A5', 'C6', 'F6'];
    var base = this.ctx.currentTime + 0.01;
    for (var i = 0; i < arp.length; i++) {
      this.playMusicBoxNote(NOTE_FREQ[arp[i]], base + i * 0.075, 1.2, 0.68, false);
    }
    this.beatEnergy = Math.min(1.0, this.beatEnergy + 0.75);
  };

  MusicBoxEngine.prototype.playFireworkBurst = function () {
    this.unlock();
    if (!this.ctx || this.isMuted) return;
    var ctx = this.ctx;
    var now = ctx.currentTime;

    // Soft filtered warm burst puff
    var len = Math.floor(ctx.sampleRate * 0.34);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.075));
    }

    var noise = ctx.createBufferSource();
    noise.buffer = buf;

    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1250, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + 0.32);
    filter.Q.value = 1.2;

    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.dryBus);
    gain.connect(this.wetBus);
    noise.start(now);

    // High sparkling bell droplets
    var notes = ['C6', 'F6', 'A5'];
    for (var j = 0; j < notes.length; j++) {
      var pick = notes[Math.floor(Math.random() * notes.length)];
      this.playMusicBoxNote(NOTE_FREQ[pick], now + 0.04 + j * 0.06, 0.7, 0.42, false);
    }
    this.beatEnergy = Math.min(1.0, this.beatEnergy + 0.55);
  };

  MusicBoxEngine.prototype.playStardustSparkle = function (heightRatio) {
    if (!this.ctx || this.isMuted) return;
    var nowMs = performance.now();
    if (nowMs - this.lastSparkleMs < 95) return;
    this.lastSparkleMs = nowMs;

    var clamped = Math.max(0, Math.min(0.999, heightRatio || 0.5));
    var idx = Math.floor((1 - clamped) * SPARKLE_SCALE.length);
    var note = SPARKLE_SCALE[Math.max(0, Math.min(SPARKLE_SCALE.length - 1, idx))];
    this.playMusicBoxNote(NOTE_FREQ[note], this.ctx.currentTime + 0.01, 0.55, 0.30, false);
  };

  XmasCard.audio = new MusicBoxEngine();
})(window);
