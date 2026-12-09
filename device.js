/* Eclipse — كشف الجهاز وضبط الحجم تلقائياً
   يضيف على <html> الخصائص: data-device (phone | tablet | laptop | desktop)
   و data-orientation و data-input (touch | mouse) و data-os، ثم يحسب عدد أعمدة بطاقات الأعضاء. */
(function () {
  var root = document.documentElement;
  var nav = navigator;
  var ua = nav.userAgent || '';
  var touchPoints = nav.maxTouchPoints || 0;

  // الآيباد الحديث يُعرّف نفسه كجهاز Mac، فنميّزه بنقاط اللمس.
  var isIPad = /iPad/.test(ua) || (nav.platform === 'MacIntel' && touchPoints > 1);
  var isIPhone = /iPhone|iPod/.test(ua);
  var isAndroid = /Android/i.test(ua);
  var uaPhone = isIPhone || (isAndroid && /Mobile/i.test(ua)) || /Windows Phone|BlackBerry|Opera Mini|IEMobile/i.test(ua);
  var uaTablet = isIPad || (isAndroid && !/Mobile/i.test(ua)) || /Tablet|Silk|Kindle/i.test(ua);

  function mq(q) { return window.matchMedia && window.matchMedia(q).matches; }

  function detectOS() {
    if (isIPad || isIPhone) return 'ios';
    if (isAndroid) return 'android';
    if (/Windows/i.test(ua)) return 'windows';
    if (/Mac/i.test(ua)) return 'mac';
    if (/Linux/i.test(ua)) return 'linux';
    return 'other';
  }

  function detectDevice() {
    var w = window.innerWidth || root.clientWidth;
    if (uaPhone) return 'phone';
    if (uaTablet) return 'tablet';
    // أجهزة غير معروفة أو حواسيب: نعتمد على عرض الشاشة.
    if (w < 600) return 'phone';
    if (w < 1100) return 'tablet';
    if (w < 1700) return 'laptop';
    return 'desktop';
  }

  // أصغر عرض مناسب لبطاقة العضو حسب الجهاز.
  var MIN_CARD = { phone: 150, tablet: 220, laptop: 240, desktop: 270 };
  var GAP = { phone: 12, tablet: 14, laptop: 18, desktop: 22 };

  function apply() {
    var device = detectDevice();
    var w = window.innerWidth || root.clientWidth;
    var h = window.innerHeight || root.clientHeight;
    root.dataset.device = device;
    root.dataset.orientation = w >= h ? 'landscape' : 'portrait';
    root.dataset.input = (touchPoints > 0 || mq('(pointer: coarse)')) ? 'touch' : 'mouse';
    root.dataset.os = detectOS();
    root.style.setProperty('--gap', GAP[device] + 'px');

    var roster = document.getElementById('roster');
    if (roster) {
      var gap = GAP[device];
      var width = roster.clientWidth || w;
      var cols = Math.floor((width + gap) / (MIN_CARD[device] + gap));
      cols = Math.max(1, Math.min(4, cols));
      root.style.setProperty('--cols', cols);
    }
  }

  apply();
  document.addEventListener('DOMContentLoaded', apply);
  window.addEventListener('load', apply);

  var timer;
  function schedule() { clearTimeout(timer); timer = setTimeout(apply, 80); }
  window.addEventListener('resize', schedule);
  window.addEventListener('orientationchange', schedule);
  if (window.ResizeObserver) {
    document.addEventListener('DOMContentLoaded', function () {
      var roster = document.getElementById('roster');
      if (roster) new ResizeObserver(schedule).observe(roster);
    });
  }
})();
