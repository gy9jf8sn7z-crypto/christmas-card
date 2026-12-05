(function (global) {
  'use strict';

  var XmasCard = (global.XmasCard = global.XmasCard || {});
  var STORAGE_PREFIX = 'xmas_tree_wishes_v1_';
  var HOSTED_BASE_KEY = 'xmas_tree_hosted_base_v1';

  function utf8ToBytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str);
    }
    var utf8 = unescape(encodeURIComponent(str));
    var bytes = new Uint8Array(utf8.length);
    for (var i = 0; i < utf8.length; i++) {
      bytes[i] = utf8.charCodeAt(i);
    }
    return bytes;
  }

  function bytesToUtf8(bytes) {
    if (typeof TextDecoder !== 'undefined') {
      return new TextDecoder().decode(bytes);
    }
    var binary = '';
    for (var i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return decodeURIComponent(escape(binary));
  }

  function encodeBase64Url(str) {
    var bytes = utf8ToBytes(str);
    var binary = '';
    for (var i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeBase64Url(token) {
    var b64 = token.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4 !== 0) {
      b64 += '=';
    }
    var binary = atob(b64);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytesToUtf8(bytes);
  }

  function encodePayload(card) {
    var compact = {};
    if (card.to) compact.t = card.to;
    if (card.msg) compact.m = card.msg;
    if (card.from) compact.f = card.from;
    if (card.lang && card.lang !== 'bi') compact.l = card.lang;
    if (card.wish) compact.w = card.wish;
    if (card.wishFrom) compact.wf = card.wishFrom;
    return encodeBase64Url(JSON.stringify(compact));
  }

  function decodePayload(token) {
    if (!token || typeof token !== 'string') return null;
    try {
      var parsed = JSON.parse(decodeBase64Url(token.trim()));
      if (!parsed || typeof parsed !== 'object') return null;
      var lang = parsed.l === 'zh' || parsed.l === 'en' ? parsed.l : 'bi';
      return {
        to: typeof parsed.t === 'string' ? parsed.t.slice(0, 40) : '',
        msg: typeof parsed.m === 'string' ? parsed.m.slice(0, 300) : '',
        from: typeof parsed.f === 'string' ? parsed.f.slice(0, 40) : '',
        lang: lang,
        wish: typeof parsed.w === 'string' ? parsed.w.slice(0, 140) : '',
        wishFrom: typeof parsed.wf === 'string' ? parsed.wf.slice(0, 40) : ''
      };
    } catch (e) {
      return null;
    }
  }

  function readCardFromUrl() {
    var params = new URLSearchParams(global.location.search || '');
    var token = params.get('c');
    if (token) {
      var decoded = decodePayload(token);
      if (decoded) {
        return { isShared: true, card: decoded };
      }
    }

    // Also support direct query params (?to=...&msg=...&from=...&lang=...) as fallback
    var directTo = params.get('to');
    var directMsg = params.get('msg');
    var directFrom = params.get('from');
    var directLang = params.get('lang');
    // Ignore WeChat's own ?from=singlemessage / timeline / groupmessage
    var isWeChatFrom =
      directFrom === 'singlemessage' ||
      directFrom === 'groupmessage' ||
      directFrom === 'timeline';

    if (directTo || directMsg || (directFrom && !isWeChatFrom)) {
      return {
        isShared: true,
        card: {
          to: (directTo || '').slice(0, 40),
          msg: (directMsg || '').slice(0, 300),
          from: isWeChatFrom ? '' : (directFrom || '').slice(0, 40),
          lang: directLang === 'zh' || directLang === 'en' ? directLang : 'bi',
          wish: '',
          wishFrom: ''
        }
      };
    }

    return { isShared: false, card: null };
  }

  function isLocalFileProtocol() {
    return global.location.protocol === 'file:';
  }

  function normalizeHostedBase(raw) {
    if (!raw || typeof raw !== 'string') return '';
    var trimmed = raw.trim().split('?')[0].split('#')[0];
    if (!/^https?:\/\/[^/\s]+/i.test(trimmed)) return '';
    if (/^https?:\/\/[^/\s]+$/i.test(trimmed)) {
      trimmed += '/';
    }
    return trimmed;
  }

  function getHostedBaseUrl() {
    try {
      return normalizeHostedBase(global.localStorage.getItem(HOSTED_BASE_KEY) || '');
    } catch (e) {
      return '';
    }
  }

  function setHostedBaseUrl(raw) {
    var clean = normalizeHostedBase(raw);
    try {
      if (clean) {
        global.localStorage.setItem(HOSTED_BASE_KEY, clean);
      } else {
        global.localStorage.removeItem(HOSTED_BASE_KEY);
      }
    } catch (e) {}
    return clean;
  }

  function isShareableUrl(url) {
    return /^https?:\/\/[^/\s]+/i.test(url || '');
  }

  function buildCleanBaseUrl() {
    var loc = global.location;
    if (loc.protocol === 'file:') {
      var hosted = getHostedBaseUrl();
      if (hosted) return hosted;
      return loc.href.split('?')[0].split('#')[0];
    }
    return loc.origin + loc.pathname;
  }

  function buildShareUrl(card) {
    var base = buildCleanBaseUrl();
    var token = encodePayload(card);
    return base + '?c=' + token;
  }

  function buildReplyUrl(originalCard, wishText, wishAuthor) {
    var i18n = XmasCard.i18n;
    var lang = originalCard.lang || 'bi';
    var senderBack = wishAuthor || originalCard.to || i18n.t('defaultFrom', lang);
    var recipientBack = originalCard.from || i18n.t('defaultTo', lang);
    var replyCard = {
      to: recipientBack,
      from: senderBack,
      msg: i18n.t('replyMsgTemplate', lang),
      lang: lang,
      wish: wishText,
      wishFrom: senderBack
    };
    return buildShareUrl(replyCard);
  }

  function hashString(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) {
      h = ((h << 5) + h) ^ str.charCodeAt(i);
    }
    return (h >>> 0).toString(36);
  }

  function getCardStorageKey(card) {
    var raw = (card.to || '') + '|' + (card.from || '') + '|' + (card.msg || '');
    return STORAGE_PREFIX + hashString(raw);
  }

  function loadLocalWishes(card) {
    try {
      var key = getCardStorageKey(card);
      var raw = global.localStorage.getItem(key);
      if (!raw) return [];
      var list = JSON.parse(raw);
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function saveLocalWish(card, wishObj) {
    try {
      var key = getCardStorageKey(card);
      var existing = loadLocalWishes(card);
      existing.push(wishObj);
      if (existing.length > 18) {
        existing = existing.slice(existing.length - 18);
      }
      global.localStorage.setItem(key, JSON.stringify(existing));
    } catch (e) {
      // Ignore storage quota or private mode issues
    }
  }

  XmasCard.codec = {
    readCardFromUrl: readCardFromUrl,
    buildShareUrl: buildShareUrl,
    buildReplyUrl: buildReplyUrl,
    loadLocalWishes: loadLocalWishes,
    saveLocalWish: saveLocalWish,
    isLocalFileProtocol: isLocalFileProtocol,
    isShareableUrl: isShareableUrl,
    getHostedBaseUrl: getHostedBaseUrl,
    setHostedBaseUrl: setHostedBaseUrl
  };
})(window);
