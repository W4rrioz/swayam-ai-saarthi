(function () {
  try {
    var r = document.documentElement;
    var raw = localStorage.getItem('swayam-preferences');
    var p = raw ? JSON.parse(raw) : {};
    var mode = p.themeMode === 'genz' || p.themeMode === 'millennial' ? p.themeMode : 'millennial';
    r.dataset.mode = mode;
    r.dataset.contrast = p.highContrast ? 'high' : 'normal';
    r.dataset.dyslexia = p.dyslexiaFont ? 'on' : 'off';
    var rm = p.reducedMotion;
    if (rm === undefined && window.matchMedia) {
      rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    r.dataset.motion = rm ? 'reduced' : 'full';
    r.style.setProperty('--text-scale', String(p.textScale || 1));
    if (p.language) {
      r.lang = p.language;
      r.dir = p.language === 'ur' ? 'rtl' : 'ltr';
    }
    var m = document.querySelector('meta[name=theme-color]');
    if (m) m.setAttribute('content', mode === 'genz' ? '#0d0f15' : '#f6f1e7');
  } catch (e) {
    document.documentElement.dataset.mode = 'millennial';
  }
})();
