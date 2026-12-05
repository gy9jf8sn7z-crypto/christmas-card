(function (global) {
  'use strict';

  var XmasCard = (global.XmasCard = global.XmasCard || {});

  var DICT = {
    bi: {
      makeCardMini: '制作贺卡 / Create',
      openingKicker: 'A WARM HOLIDAY GIFT · 冬日来信',
      openingTitlePrefix: 'To ',
      openingSub: '有人为你点亮了一棵暖光圣诞树\nSomeone lit a festive Christmas tree for you',
      lightUpBtn: '✨ 点亮圣诞树 · Light Up',
      openingHint: '开启后伴随八音盒旋律与星空交互 · Sound & Motion Ready',
      gestureHint: '单指滑动绘制星尘 · 轻点夜空放烟花 · 晃动手机感受3D景深',
      wishBtn: '许愿星 · Make a Wish',
      hideCard: '收起贺卡 · Hide',
      showCard: '展开贺卡 · Card',
      replyWishBtn: '✨ 回赠愿望 · Send Wish Back',
      receivedWishTitle: '附带的许愿星 · Attached Wish',
      wishModalTitle: '放飞一颗专属许愿星',
      wishModalDesc: '写下你的新年愿望，它将化作金色星光飞往圣诞树环绕闪烁。',
      wishAuthorLabel: '你的署名 · Your Name (可选)',
      wishAuthorPlaceholder: '例如：小星 / Alex',
      wishTextLabel: '愿望内容 · Your Wish',
      wishTextPlaceholder: '希望新的一年平安喜乐、所愿皆所得！',
      launchWishBtn: '✨ 放飞许愿星 · Launch Wish',
      wishReplyNote: '你的许愿星已经绕着圣诞树闪烁啦！点击树边的金色星星可以随时查看，也可以把带着愿望的贺卡回赠给朋友。',
      copyReplyLinkBtn: '🎁 生成“带愿望回赠”链接 · Copy Reply Link',
      shareThisWishBtn: '🎁 用这颗愿望生成回赠链接 · Share Back',
      wishStarLabel: '许愿星',
      defaultTo: '亲爱的朋友',
      defaultFrom: '你的好朋友',
      defaultMsg: '愿这棵暖金与红光点亮的圣诞树，为你带来整个冬天的温柔与幸运。Merry Christmas & 祝你新年万事顺意！',
      toastCopiedLink: '✨ 已复制专属链接，快发给朋友吧！',
      toastCopiedWechat: '💌 已复制转发文案与链接，可直接粘贴到微信发送！',
      toastCopiedReply: '🎁 已复制“带愿望回赠”链接，发回给朋友看看吧！',
      toastCopyFallback: '请长按或手动复制下方框内的链接 / Copy link below',
      toastLocalFileWarn: '⚠️ 当前为本地 file:// 地址，手机 Safari 打不开！请先部署为 https:// 网址',
      toastWishLaunched: '🌠 许愿星已飞向圣诞树！',
      toastAudioOn: '🎵 八音盒已开启 · Music On',
      toastAudioOff: '🔇 已静音 · Muted',
      shareWechatTemplate: '🎄 我为你点亮了一棵暖意红金 3D 圣诞树，记得点开听音乐并许个愿呀 ✨\nTo {to}：{url}',
      replyMsgTemplate: '谢谢你的圣诞树！我也挂了一颗新年许愿星在树上，送回给你一起接好运 ✨\nThank you for the Christmas tree! Here is my wish star back to you.',
      anonWishAuthor: '神秘小星星 · Star'
    },
    zh: {
      makeCardMini: '我也要做一张',
      openingKicker: '冬日暖心来信 · 圣诞快乐',
      openingTitlePrefix: '致 ',
      openingSub: '有人为你准备了一棵会发光的 3D 圣诞树\n点击下方按钮，点亮专属于你的冬夜星光',
      lightUpBtn: '✨ 点亮圣诞树',
      openingHint: '开启后将响起八音盒旋律，支持滑动星尘与轻点放烟花',
      gestureHint: '单指滑动绘制星尘 · 轻点夜空放烟花 · 晃动手机看3D景深',
      wishBtn: '放飞许愿星',
      hideCard: '收起贺卡',
      showCard: '查看贺卡',
      replyWishBtn: '✨ 回赠我的愿望',
      receivedWishTitle: '来自朋友的新年许愿星',
      wishModalTitle: '放飞一颗专属许愿星',
      wishModalDesc: '写下你的新年心愿，它会化作金色星光飞入圣诞树旁环绕闪烁。',
      wishAuthorLabel: '你的署名（选填）',
      wishAuthorPlaceholder: '例如：阿然',
      wishTextLabel: '愿望内容',
      wishTextPlaceholder: '希望新的一年平安健康、心想事成！',
      launchWishBtn: '✨ 放飞许愿星',
      wishReplyNote: '许愿星已经绕着圣诞树亮起啦！点击树旁金星可重温心愿，也能生成回赠链接发回给朋友。',
      copyReplyLinkBtn: '🎁 复制“带愿望回赠”链接',
      shareThisWishBtn: '🎁 用这颗愿望回赠朋友',
      wishStarLabel: '许愿星',
      defaultTo: '亲爱的朋友',
      defaultFrom: '你的老友',
      defaultMsg: '雪落冬夜，灯火可亲。愿这棵暖光闪烁的圣诞树照亮你的新一年，平安喜乐，万事胜意！',
      toastCopiedLink: '✨ 已复制专属贺卡链接！',
      toastCopiedWechat: '💌 已复制微信祝福文案与链接，快去粘贴发送吧！',
      toastCopiedReply: '🎁 已复制“带愿望回赠”链接！',
      toastCopyFallback: '浏览器限制自动复制，请长按复制下方链接',
      toastLocalFileWarn: '⚠️ 当前是本地 file:// 地址，手机和微信都打不开！请先部署为 https:// 网址',
      toastWishLaunched: '🌠 许愿星已升空并环绕圣诞树！',
      toastAudioOn: '🎵 八音盒旋律已开启',
      toastAudioOff: '🔇 背景音乐已关闭',
      shareWechatTemplate: '🎄 {to}，我为你点亮了一棵暖意红金 3D 圣诞树！点开听八音盒、放烟花并许下新年愿望吧 ✨\n{url}',
      replyMsgTemplate: '收到你的圣诞树啦！我把新年愿望化作一颗星星挂在树上，也把这份好运回赠给你 ✨',
      anonWishAuthor: '暖心许愿人'
    },
    en: {
      makeCardMini: 'Create Card',
      openingKicker: 'A WARM HOLIDAY GIFT',
      openingTitlePrefix: 'To ',
      openingSub: 'A glowing 3D particle Christmas tree awaits you\nTap below to light up the winter night',
      lightUpBtn: '✨ Light Up the Tree',
      openingHint: 'Unlocks music box melody, stardust trails & motion parallax',
      gestureHint: 'Swipe for stardust · Tap sky for fireworks · Tilt phone for 3D depth',
      wishBtn: 'Make a Wish',
      hideCard: 'Hide Card',
      showCard: 'Show Card',
      replyWishBtn: '✨ Send Wish Back',
      receivedWishTitle: 'Attached Wish Star',
      wishModalTitle: 'Launch a Wishing Star',
      wishModalDesc: 'Write a holiday wish and watch it rise into golden orbit around the Christmas tree.',
      wishAuthorLabel: 'Your Name (Optional)',
      wishAuthorPlaceholder: 'e.g. Alex',
      wishTextLabel: 'Your Wish',
      wishTextPlaceholder: 'Wishing for warmth, peace, and bright adventures ahead!',
      launchWishBtn: '✨ Launch Wish Star',
      wishReplyNote: 'Your wish star is now orbiting the tree! Tap any golden star to read it again, or share a reply link back.',
      copyReplyLinkBtn: '🎁 Copy Reply Link with Wish',
      shareThisWishBtn: '🎁 Send This Wish Back',
      wishStarLabel: 'Wish',
      defaultTo: 'Dear Friend',
      defaultFrom: 'Your Friend',
      defaultMsg: 'May this warm crimson & golden tree bring cozy light, joy, and bright new beginnings to your winter. Merry Christmas & Happy New Year!',
      toastCopiedLink: '✨ Personalized card link copied!',
      toastCopiedWechat: '💌 Share message & link copied!',
      toastCopiedReply: '🎁 Reply link with your wish copied!',
      toastCopyFallback: 'Please copy the link manually below',
      toastLocalFileWarn: '⚠️ Local file:// URLs cannot open on iPhone Safari. Deploy online or enter an https:// URL first',
      toastWishLaunched: '🌠 Your wish star is orbiting the tree!',
      toastAudioOn: '🎵 Music box on',
      toastAudioOff: '🔇 Sound muted',
      shareWechatTemplate: '🎄 Hey {to}, I lit a 3D particle Christmas tree for you! Tap to play the music box & make a wish ✨\n{url}',
      replyMsgTemplate: 'Loved your Christmas tree! I hung a golden wish star on it and sent this warmth right back to you ✨',
      anonWishAuthor: 'A Secret Star'
    }
  };

  var PRESETS = {
    bi: [
      {
        label: '暖心经典 · Warm',
        text: '愿这棵暖金与红光点亮的圣诞树，为你带来整个冬天的温柔与幸运。Merry Christmas & 祝你新年万事顺意！'
      },
      {
        label: '暴富开心 · Fun',
        text: '圣诞快乐！祝你新的一年不加班、多发财、吃不胖，每天都像今晚的星光一样闪闪发光 ✨ Happy Holidays!'
      },
      {
        label: '诗意长伴 · Poetic',
        text: 'May the warm glow of winter nights stay beside you all year long. 山川湖海常相伴，岁岁年年皆欢喜。'
      }
    ],
    zh: [
      {
        label: '暖心祝福',
        text: '雪落冬夜，灯火可亲。愿这棵暖光闪烁的圣诞树照亮你的新一年，平安喜乐，万事胜意！'
      },
      {
        label: '闺蜜/死党',
        text: '圣诞快乐呀！今年也辛苦啦，希望接下来的日子暴富暴美、烦恼全消，我们一直一起发光！'
      },
      {
        label: '远方思念',
        text: '虽然隔着屏幕，还是想把最暖的一束圣诞星光送给你。愿你冬日有暖阳，心中有期待，圣诞快乐！'
      }
    ],
    en: [
      {
        label: 'Warm & Cozy',
        text: 'May this warm crimson & golden tree bring cozy light, joy, and bright new beginnings to your winter. Merry Christmas!'
      },
      {
        label: 'Playful Friend',
        text: 'Merry Christmas! Wishing you endless laughter, cozy nights, good coffee, and a wildly lucky year ahead ✨'
      },
      {
        label: 'Heartfelt',
        text: 'Grateful for every memory we shared this year. May your holidays sparkle with peace, love, and magic!'
      }
    ]
  };

  function getLangPack(lang) {
    return DICT[lang] || DICT.bi;
  }

  function t(key, lang) {
    var pack = getLangPack(lang);
    return pack[key] !== undefined ? pack[key] : DICT.bi[key] || key;
  }

  function getPresets(lang) {
    return PRESETS[lang] || PRESETS.bi;
  }

  function buildShareMessage(card, url) {
    var lang = card.lang || 'bi';
    var tpl = t('shareWechatTemplate', lang);
    var toName = (card.to || t('defaultTo', lang)).trim();
    return tpl.replace('{to}', toName).replace('{url}', url);
  }

  XmasCard.i18n = {
    t: t,
    getLangPack: getLangPack,
    getPresets: getPresets,
    buildShareMessage: buildShareMessage
  };
})(window);
