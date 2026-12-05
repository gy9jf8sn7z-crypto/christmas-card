(function (global) {
  'use strict';

  var XmasCard = (global.XmasCard = global.XmasCard || {});

  function $(id) {
    return document.getElementById(id);
  }

  function init() {
    var i18n = XmasCard.i18n;
    var codec = XmasCard.codec;
    var audio = XmasCard.audio;

    var canvas = $('scene-canvas');
    var scene = new XmasCard.ParticleScene(canvas);

    var urlResult = codec.readCardFromUrl();
    var isShared = urlResult.isShared;

    var state = {
      isShared: isShared,
      card: urlResult.card || {
        to: i18n.t('defaultTo', 'bi'),
        msg: i18n.t('defaultMsg', 'bi'),
        from: i18n.t('defaultFrom', 'bi'),
        lang: 'bi',
        wish: '',
        wishFrom: ''
      },
      cardCollapsed: false,
      dirtyFields: { to: false, from: false, msg: false },
      activeWishForShare: null,
      projectedWishes: [],
      pinElements: {},
      gyroActive: false,
      gyroBaseline: null,
      hintFaded: false
    };

    // Ensure shared card always has non-empty defaults
    if (!state.card.to) state.card.to = i18n.t('defaultTo', state.card.lang);
    if (!state.card.from) state.card.from = i18n.t('defaultFrom', state.card.lang);
    if (!state.card.msg) state.card.msg = i18n.t('defaultMsg', state.card.lang);

    // DOM refs
    var body = document.body;
    var btnAudio = $('btn-audio');
    var btnCreateMini = $('btn-create-mini');
    var btnLightUp = $('btn-light-up');
    var btnWish = $('btn-wish');
    var btnToggleCard = $('btn-toggle-card');
    var greetingCard = $('greeting-card');
    var gestureHint = $('gesture-hint');
    var wishMarkersEl = $('wish-markers');

    var wishModal = $('wish-modal');
    var wishForm = $('wish-form');
    var wishAuthorInput = $('wish-author-input');
    var wishTextInput = $('wish-text-input');
    var wishReplyBox = $('wish-reply-box');
    var btnCloseWish = $('btn-close-wish');
    var btnCopyReplyLink = $('btn-copy-reply-link');
    var btnReplyWish = $('btn-reply-wish');

    var wishReader = $('wish-reader');
    var wishReaderAuthor = $('wish-reader-author');
    var wishReaderText = $('wish-reader-text');
    var btnCloseReader = $('btn-close-reader');
    var btnShareThisWish = $('btn-share-this-wish');

    var customizerDrawer = $('customizer-drawer');
    var btnCloseCustomizer = $('btn-close-customizer');
    var langSegmented = $('lang-segmented');
    var inputTo = $('input-to');
    var inputFrom = $('input-from');
    var inputMsg = $('input-msg');
    var presetChips = $('preset-chips');
    var btnPreviewOpening = $('btn-preview-opening');
    var btnCopyLink = $('btn-copy-link');
    var btnCopyWechat = $('btn-copy-wechat');
    var shareUrlPreview = $('share-url-preview');
    var shareUrlOutput = $('share-url-output');
    var localFileNotice = $('local-file-notice');
    var inputHostedBase = $('input-hosted-base');
    var toastEl = $('toast');

    var toastTimer = null;
    function showToast(text) {
      toastEl.textContent = text;
      toastEl.classList.add('visible');
      if (toastTimer) global.clearTimeout(toastTimer);
      toastTimer = global.setTimeout(function () {
        toastEl.classList.remove('visible');
      }, 2800);
    }

    function copyText(text, fallbackInput) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).then(function () {
          return true;
        }).catch(function () {
          return legacyCopy(text, fallbackInput);
        });
      }
      return Promise.resolve(legacyCopy(text, fallbackInput));
    }

    function legacyCopy(text, fallbackInput) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ta.setSelectionRange(0, text.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) return true;
      } catch (e) {}

      if (fallbackInput) {
        fallbackInput.focus();
        fallbackInput.select();
      }
      return false;
    }

    function fadeHint() {
      if (state.hintFaded) return;
      state.hintFaded = true;
      gestureHint.classList.add('faded');
    }

    function applyCardToDom() {
      var card = state.card;
      var lang = card.lang || 'bi';

      btnCreateMini.textContent = i18n.t('makeCardMini', lang);
      $('opening-kicker').textContent = i18n.t('openingKicker', lang);
      $('opening-title').textContent = i18n.t('openingTitlePrefix', lang) + (card.to || i18n.t('defaultTo', lang));
      var openingSubEl = $('opening-sub');
      var subLines = i18n.t('openingSub', lang).split('\n');
      openingSubEl.textContent = '';
      for (var sIdx = 0; sIdx < subLines.length; sIdx++) {
        if (sIdx > 0) openingSubEl.appendChild(document.createElement('br'));
        openingSubEl.appendChild(document.createTextNode(subLines[sIdx]));
      }
      $('btn-light-up-label').textContent = i18n.t('lightUpBtn', lang);
      $('opening-hint').textContent = i18n.t('openingHint', lang);
      $('gesture-hint-text').textContent = i18n.t('gestureHint', lang);
      $('btn-wish-label').textContent = i18n.t('wishBtn', lang);
      $('btn-toggle-card-label').textContent = state.cardCollapsed
        ? i18n.t('showCard', lang)
        : i18n.t('hideCard', lang);
      btnReplyWish.textContent = i18n.t('replyWishBtn', lang);

      $('card-to-name').textContent = card.to || i18n.t('defaultTo', lang);
      $('card-message').textContent = card.msg || i18n.t('defaultMsg', lang);
      $('card-from-name').textContent = card.from || i18n.t('defaultFrom', lang);

      $('wish-modal-title').textContent = i18n.t('wishModalTitle', lang);
      $('wish-modal-desc').textContent = i18n.t('wishModalDesc', lang);
      $('wish-author-label').textContent = i18n.t('wishAuthorLabel', lang);
      wishAuthorInput.placeholder = i18n.t('wishAuthorPlaceholder', lang);
      $('wish-text-label').textContent = i18n.t('wishTextLabel', lang);
      wishTextInput.placeholder = i18n.t('wishTextPlaceholder', lang);
      $('btn-launch-wish').textContent = i18n.t('launchWishBtn', lang);
      $('wish-reply-note').textContent = i18n.t('wishReplyNote', lang);
      btnCopyReplyLink.textContent = i18n.t('copyReplyLinkBtn', lang);
      btnShareThisWish.textContent = i18n.t('shareThisWishBtn', lang);

      var banner = $('received-wish-banner');
      if (card.wish) {
        banner.classList.remove('hidden');
        $('received-wish-title').textContent =
          (card.wishFrom ? card.wishFrom + ' · ' : '') + i18n.t('receivedWishTitle', lang);
        $('received-wish-text').textContent = card.wish;
      } else {
        banner.classList.add('hidden');
      }
    }

    function renderPresetChips() {
      var lang = state.card.lang || 'bi';
      var presets = i18n.getPresets(lang);
      presetChips.innerHTML = '';
      for (var i = 0; i < presets.length; i++) {
        (function (preset) {
          var chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'preset-chip';
          chip.textContent = preset.label;
          chip.addEventListener('click', function () {
            inputMsg.value = preset.text;
            state.card.msg = preset.text;
            state.dirtyFields.msg = true;
            applyCardToDom();
          });
          presetChips.appendChild(chip);
        })(presets[i]);
      }
    }

    function syncCustomizerInputs() {
      inputTo.value = state.card.to || '';
      inputFrom.value = state.card.from || '';
      inputMsg.value = state.card.msg || '';
      if (codec.isLocalFileProtocol()) {
        localFileNotice.classList.remove('hidden');
        inputHostedBase.value = codec.getHostedBaseUrl();
      } else {
        localFileNotice.classList.add('hidden');
      }
      var buttons = langSegmented.querySelectorAll('.seg-btn');
      for (var i = 0; i < buttons.length; i++) {
        var b = buttons[i];
        b.classList.toggle('active', b.getAttribute('data-lang') === state.card.lang);
      }
      renderPresetChips();
    }

    function hydrateWishes() {
      scene.clearWishStars();
      wishMarkersEl.innerHTML = '';
      state.pinElements = {};

      if (state.card.wish) {
        scene.addWishStar(
          {
            id: 'reply_wish',
            text: state.card.wish,
            author: state.card.wishFrom || state.card.from || i18n.t('anonWishAuthor', state.card.lang),
            isReply: true
          },
          false
        );
      }

      var saved = codec.loadLocalWishes(state.card);
      for (var i = 0; i < saved.length; i++) {
        scene.addWishStar(saved[i], false);
      }

      if (saved.length > 0) {
        state.activeWishForShare = saved[saved.length - 1];
        btnReplyWish.classList.remove('hidden');
      }
    }

    function updateAudioUi() {
      btnAudio.classList.toggle('muted', audio.isMuted);
    }

    // Screen-projected Wish Star Marker sync
    scene.onWishPositions = function (items) {
      state.projectedWishes = items;
      var activeIds = {};

      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var ws = item.star;
        activeIds[ws.id] = true;

        var pin = state.pinElements[ws.id];
        if (!pin) {
          pin = document.createElement('button');
          pin.type = 'button';
          pin.className = 'wish-star-pin';
          pin.innerHTML = '<span class="pin-dot">★</span><span class="pin-label"></span>';
          (function (boundStar) {
            pin.addEventListener('click', function (ev) {
              ev.stopPropagation();
              openWishReader(boundStar);
            });
          })(ws);
          wishMarkersEl.appendChild(pin);
          state.pinElements[ws.id] = pin;
        }

        pin.querySelector('.pin-label').textContent =
          ws.author || i18n.t('wishStarLabel', state.card.lang);
        pin.style.left = item.x.toFixed(1) + 'px';
        pin.style.top = (item.y - 22).toFixed(1) + 'px';
      }

      for (var id in state.pinElements) {
        if (Object.prototype.hasOwnProperty.call(state.pinElements, id) && !activeIds[id]) {
          wishMarkersEl.removeChild(state.pinElements[id]);
          delete state.pinElements[id];
        }
      }
    };

    function openWishReader(star) {
      state.activeWishForShare = { text: star.text, author: star.author };
      wishReaderAuthor.textContent = star.author || i18n.t('anonWishAuthor', state.card.lang);
      wishReaderText.textContent = star.text;
      wishReader.classList.remove('hidden');
    }

    function closeWishReader() {
      wishReader.classList.add('hidden');
    }

    // Gyroscope & Parallax Setup
    function attachGyroListener() {
      if (state.gyroActive) return;
      state.gyroActive = true;
      global.addEventListener(
        'deviceorientation',
        function (ev) {
          if (ev.beta === null || ev.gamma === null) return;
          if (!state.gyroBaseline) {
            state.gyroBaseline = { beta: ev.beta, gamma: ev.gamma };
          }
          var dGamma = ev.gamma - state.gyroBaseline.gamma;
          var dBeta = ev.beta - state.gyroBaseline.beta;
          var nx = Math.max(-1, Math.min(1, dGamma / 26));
          var ny = Math.max(-1, Math.min(1, -dBeta / 26));
          scene.setParallaxTarget(nx, ny);
        },
        true
      );
    }

    function requestGyroPermissionSync() {
      if (
        typeof global.DeviceOrientationEvent !== 'undefined' &&
        typeof global.DeviceOrientationEvent.requestPermission === 'function'
      ) {
        global.DeviceOrientationEvent.requestPermission()
          .then(function (res) {
            if (res === 'granted') {
              attachGyroListener();
            }
          })
          .catch(function () {});
      } else if ('DeviceOrientationEvent' in global) {
        attachGyroListener();
      }
    }

    // Opening Ritual Button
    btnLightUp.addEventListener('click', function () {
      // Must execute synchronously inside user gesture for iOS Safari / WeChat
      requestGyroPermissionSync();
      audio.unlock();
      audio.setMuted(false);
      audio.playRevealChime();
      audio.startMusic();
      updateAudioUi();

      body.classList.remove('state-opening');
      body.classList.add('state-ready');
      $('tree-hud').setAttribute('aria-hidden', 'false');
      scene.setMorphTarget(1, false);

      global.setTimeout(function () {
        var w = global.innerWidth || 400;
        var h = global.innerHeight || 700;
        scene.spawnFirework(w * 0.28, h * 0.24);
        scene.spawnFirework(w * 0.72, h * 0.28);
      }, 950);

      global.setTimeout(fadeHint, 7500);
    });

    // Audio Toggle
    btnAudio.addEventListener('click', function () {
      var muted = audio.toggleMute();
      updateAudioUi();
      showToast(i18n.t(muted ? 'toastAudioOff' : 'toastAudioOn', state.card.lang));
    });

    // Collapse / Expand Card
    btnToggleCard.addEventListener('click', function () {
      state.cardCollapsed = !state.cardCollapsed;
      greetingCard.classList.toggle('collapsed', state.cardCollapsed);
      btnToggleCard.setAttribute('aria-expanded', String(!state.cardCollapsed));
      scene.setCardCollapsed(state.cardCollapsed);
      $('btn-toggle-card-label').textContent = state.cardCollapsed
        ? i18n.t('showCard', state.card.lang)
        : i18n.t('hideCard', state.card.lang);
    });

    // Customizer Drawer Open/Close
    function openCustomizer() {
      syncCustomizerInputs();
      customizerDrawer.classList.remove('hidden');
      body.classList.add('customizer-open');
      scene.setCustomizerOpen(true);
      closeWishReader();
    }

    function closeCustomizer() {
      customizerDrawer.classList.add('hidden');
      body.classList.remove('customizer-open');
      scene.setCustomizerOpen(false);
    }

    btnCreateMini.addEventListener('click', openCustomizer);
    btnCloseCustomizer.addEventListener('click', closeCustomizer);

    // Customizer Live Editing
    inputTo.addEventListener('input', function () {
      state.dirtyFields.to = true;
      state.card.to = inputTo.value;
      applyCardToDom();
    });

    inputFrom.addEventListener('input', function () {
      state.dirtyFields.from = true;
      state.card.from = inputFrom.value;
      applyCardToDom();
    });

    inputMsg.addEventListener('input', function () {
      state.dirtyFields.msg = true;
      state.card.msg = inputMsg.value;
      applyCardToDom();
    });

    inputHostedBase.addEventListener('input', function () {
      codec.setHostedBaseUrl(inputHostedBase.value);
    });

    langSegmented.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.seg-btn');
      if (!btn) return;
      var newLang = btn.getAttribute('data-lang');
      if (!newLang || newLang === state.card.lang) return;

      var oldLang = state.card.lang;
      state.card.lang = newLang;

      if (!state.dirtyFields.to || state.card.to === i18n.t('defaultTo', oldLang)) {
        state.card.to = i18n.t('defaultTo', newLang);
      }
      if (!state.dirtyFields.from || state.card.from === i18n.t('defaultFrom', oldLang)) {
        state.card.from = i18n.t('defaultFrom', newLang);
      }
      if (!state.dirtyFields.msg || state.card.msg === i18n.t('defaultMsg', oldLang)) {
        state.card.msg = i18n.t('defaultMsg', newLang);
      }

      syncCustomizerInputs();
      applyCardToDom();
    });

    btnPreviewOpening.addEventListener('click', function () {
      closeCustomizer();
      scene.setMorphTarget(0, true);
      body.classList.remove('state-ready', 'state-create');
      body.classList.add('state-opening');
      $('tree-hud').setAttribute('aria-hidden', 'true');
    });

    function buildCurrentShareCard() {
      var lang = state.card.lang || 'bi';
      return {
        to: (inputTo.value || '').trim() || i18n.t('defaultTo', lang),
        from: (inputFrom.value || '').trim() || i18n.t('defaultFrom', lang),
        msg: (inputMsg.value || '').trim() || i18n.t('defaultMsg', lang),
        lang: lang
      };
    }

    btnCopyLink.addEventListener('click', function () {
      var payload = buildCurrentShareCard();
      var url = codec.buildShareUrl(payload);
      shareUrlOutput.value = url;
      shareUrlPreview.classList.remove('hidden');
      copyText(url, shareUrlOutput).then(function (ok) {
        if (!codec.isShareableUrl(url)) {
          showToast(i18n.t('toastLocalFileWarn', payload.lang));
          return;
        }
        showToast(i18n.t(ok ? 'toastCopiedLink' : 'toastCopyFallback', payload.lang));
      });
    });

    btnCopyWechat.addEventListener('click', function () {
      var payload = buildCurrentShareCard();
      var url = codec.buildShareUrl(payload);
      var shareText = i18n.buildShareMessage(payload, url);
      shareUrlOutput.value = url;
      shareUrlPreview.classList.remove('hidden');
      copyText(shareText, shareUrlOutput).then(function (ok) {
        if (!codec.isShareableUrl(url)) {
          showToast(i18n.t('toastLocalFileWarn', payload.lang));
          return;
        }
        showToast(i18n.t(ok ? 'toastCopiedWechat' : 'toastCopyFallback', payload.lang));
      });
    });

    // Wish Modal & Reply Flow
    function openWishModal() {
      closeWishReader();
      wishReplyBox.classList.add('hidden');
      wishTextInput.value = '';
      if (!wishAuthorInput.value && state.isShared) {
        wishAuthorInput.value = state.card.to || '';
      }
      wishModal.classList.remove('hidden');
      global.setTimeout(function () {
        wishTextInput.focus();
      }, 120);
    }

    function closeWishModal() {
      wishModal.classList.add('hidden');
    }

    btnWish.addEventListener('click', openWishModal);
    btnCloseWish.addEventListener('click', closeWishModal);
    wishModal.addEventListener('click', function (ev) {
      if (ev.target === wishModal) closeWishModal();
    });

    wishForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var text = wishTextInput.value.trim();
      if (!text) return;
      var author = wishAuthorInput.value.trim() || state.card.to || i18n.t('anonWishAuthor', state.card.lang);
      var wishObj = {
        id: 'w_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        text: text,
        author: author,
        isReply: false
      };

      codec.saveLocalWish(state.card, wishObj);
      scene.addWishStar(wishObj, true);
      audio.playWishLaunch();
      state.activeWishForShare = wishObj;
      btnReplyWish.classList.remove('hidden');
      wishReplyBox.classList.remove('hidden');
      showToast(i18n.t('toastWishLaunched', state.card.lang));
    });

    function shareWishBack(wishObj) {
      if (!wishObj || !wishObj.text) return;
      var url = codec.buildReplyUrl(state.card, wishObj.text, wishObj.author);
      copyText(url).then(function (ok) {
        showToast(i18n.t(ok ? 'toastCopiedReply' : 'toastCopyFallback', state.card.lang));
      });
    }

    btnCopyReplyLink.addEventListener('click', function () {
      shareWishBack(state.activeWishForShare);
    });

    btnReplyWish.addEventListener('click', function () {
      if (state.activeWishForShare) {
        shareWishBack(state.activeWishForShare);
      } else {
        openWishModal();
      }
    });

    btnShareThisWish.addEventListener('click', function () {
      shareWishBack(state.activeWishForShare);
      closeWishReader();
    });

    btnCloseReader.addEventListener('click', closeWishReader);

    // Canvas Pointer Gestures: Single-finger Drag = Stardust Trail, Tap = Wish Star or Firework
    var pointer = {
      down: false,
      id: null,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      totalDist: 0,
      startTime: 0
    };

    canvas.addEventListener('pointerdown', function (ev) {
      if (body.classList.contains('state-opening')) return;
      closeWishReader();

      pointer.down = true;
      pointer.id = ev.pointerId;
      pointer.startX = ev.clientX;
      pointer.startY = ev.clientY;
      pointer.lastX = ev.clientX;
      pointer.lastY = ev.clientY;
      pointer.totalDist = 0;
      pointer.startTime = performance.now();

      try {
        canvas.setPointerCapture(ev.pointerId);
      } catch (e) {}
    });

    canvas.addEventListener('pointermove', function (ev) {
      // Desktop hover parallax when not using mobile gyro
      if (!state.gyroBaseline && ev.pointerType === 'mouse') {
        var nx = (ev.clientX / (global.innerWidth || 1)) * 2 - 1;
        var ny = -((ev.clientY / (global.innerHeight || 1)) * 2 - 1);
        scene.setParallaxTarget(nx * 0.65, ny * 0.55);
      }

      if (!pointer.down || ev.pointerId !== pointer.id) return;

      var dx = ev.clientX - pointer.lastX;
      var dy = ev.clientY - pointer.lastY;
      var stepDist = Math.hypot(dx, dy);
      pointer.totalDist += stepDist;

      if (pointer.totalDist > 5) {
        fadeHint();
        var steps = Math.max(1, Math.min(10, Math.floor(stepDist / 9)));
        for (var i = 1; i <= steps; i++) {
          var t = i / steps;
          scene.spawnStardust(pointer.lastX + dx * t, pointer.lastY + dy * t);
        }
        audio.playStardustSparkle(ev.clientY / (global.innerHeight || 700));
      }

      pointer.lastX = ev.clientX;
      pointer.lastY = ev.clientY;
    });

    function finishPointer(ev) {
      if (!pointer.down || ev.pointerId !== pointer.id) return;
      pointer.down = false;

      var elapsed = performance.now() - pointer.startTime;
      if (pointer.totalDist < 12 && elapsed < 380) {
        // Check if tap landed near an orbiting Wish Star first
        var hitStar = null;
        var minDist = 36;
        for (var i = 0; i < state.projectedWishes.length; i++) {
          var item = state.projectedWishes[i];
          var d = Math.hypot(ev.clientX - item.x, ev.clientY - item.y);
          if (d < minDist) {
            minDist = d;
            hitStar = item.star;
          }
        }

        if (hitStar) {
          openWishReader(hitStar);
          return;
        }

        fadeHint();
        scene.spawnFirework(ev.clientX, ev.clientY);
        audio.playFireworkBurst();
      }
    }

    canvas.addEventListener('pointerup', finishPointer);
    canvas.addEventListener('pointercancel', function () {
      pointer.down = false;
    });

    // Resize listener
    global.addEventListener('resize', function () {
      scene.resize();
    });

    // Initialize Initial State & Mode
    applyCardToDom();
    hydrateWishes();
    updateAudioUi();

    if (isShared) {
      // Friend opened a shared card link -> immersive light-up opening
      body.classList.remove('state-create', 'state-ready');
      body.classList.add('state-opening');
      scene.setMorphTarget(0, true);
    } else {
      // Root URL -> direct live 3D preview + customizer drawer open
      body.classList.remove('state-opening');
      body.classList.add('state-create');
      $('tree-hud').setAttribute('aria-hidden', 'false');
      scene.setMorphTarget(1, true);
      openCustomizer();
      // Attach gyro on Android/non-iOS automatically if supported
      if (
        typeof global.DeviceOrientationEvent !== 'undefined' &&
        typeof global.DeviceOrientationEvent.requestPermission !== 'function'
      ) {
        attachGyroListener();
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
