(() => {
  const WA_NUMBER = '6281259754022';
  let currentLang = 'en';
  let otaRate = 0.15;

  const $ = (id) => document.getElementById(id);

  // Scroll progress bar
  const progress = $('scrollProgress');
  function updateProgress() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    if (progress && max > 0) {
      progress.style.width = Math.min(100, (window.scrollY / max) * 100) + '%';
    }
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Optional Lenis smooth scroll (respects reduced motion)
  if (typeof Lenis !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  // Mobile menu toggle
  const menuToggle = $('menuToggle');
  const mobileNav = $('mobileNav');
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
      mobileNav.setAttribute('aria-hidden', String(!open));
    });
    mobileNav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('aria-hidden', 'true');
      });
    });
  }

  // Live Work Category Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const workCards = document.querySelectorAll('#workGrid .work-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      workCards.forEach((card) => {
        const show = cat === 'all' || card.dataset.cat === cat;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  // OTA Commission Savings Calculator
  const calcRate = $('calcRate');
  const calcBookings = $('calcBookings');
  const outRate = $('outRate');
  const outBookings = $('outBookings');
  const resMo = $('resMo');
  const resYr = $('resYr');
  const resPayback = $('resPayback');

  function fmtRp(n) {
    return 'Rp ' + Math.round(n).toLocaleString('id-ID');
  }

  function updateCalc() {
    if (!calcRate || !calcBookings) return;
    const dict = (window.SITE_I18N && window.SITE_I18N[currentLang]) || (window.SITE_I18N && window.SITE_I18N.en);
    const val = Number(calcRate.value) || 2500000;
    const count = Number(calcBookings.value) || 6;
    const saveMo = val * count * otaRate;
    const saveYr = saveMo * 12;
    const months = 4500000 / Math.max(1, saveMo);

    outRate.textContent = fmtRp(val);
    outBookings.textContent = dict && dict._bookings ? dict._bookings(count) : `${count} bookings`;
    resMo.textContent = fmtRp(saveMo);
    resYr.textContent = fmtRp(saveYr);

    if (months < 1) {
      const wks = Math.max(1, Math.round(months * 4));
      resPayback.textContent = dict && dict._weeks ? dict._weeks(wks) : `~${wks} wk`;
    } else {
      const rounded = Math.max(1, Math.round(months * 10) / 10);
      resPayback.textContent = dict && dict._months ? dict._months(rounded) : `~${rounded} mo`;
    }
  }

  if (calcRate) calcRate.addEventListener('input', updateCalc);
  if (calcBookings) calcBookings.addEventListener('input', updateCalc);

  document.querySelectorAll('.ota-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      otaRate = Number(pill.dataset.rate) || 0.15;
      document.querySelectorAll('.ota-pill').forEach((p) => p.classList.toggle('active', p === pill));
      updateCalc();
    });
  });

  // Package quick-pick -> pre-select in Contact form
  document.querySelectorAll('.pkg-pick').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sel = $('fPkg');
      if (sel && btn.dataset.pkg) sel.value = btn.dataset.pkg;
    });
  });

  // Contact form -> WhatsApp direct brief
  const contactForm = $('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const biz = ($('fBiz').value || '').trim();
      const pkg = $('fPkg').value || 'Direct Booking Pro (Rp 4.5M)';
      const dict = (window.SITE_I18N && window.SITE_I18N[currentLang]) || (window.SITE_I18N && window.SITE_I18N.en);
      const lines = dict && dict._wa
        ? dict._wa(biz, pkg)
        : [`Hi Sammy at Karang Digital,`, `Business: ${biz}`, `Package: ${pkg}`, `Could you share next steps and turnaround time?`];
      window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
    });
  }

  // 10-Language Switcher + AR RTL
  const langSelect = $('langSelect');
  const langCode = $('langCode');

  function applyLang(lang) {
    const dict = window.SITE_I18N && window.SITE_I18N[lang];
    if (!dict) return;
    currentLang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (langCode) langCode.textContent = lang.toUpperCase();
    if (langSelect) langSelect.value = lang;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });
    updateCalc();
  }

  if (langSelect) {
    langSelect.addEventListener('change', (e) => applyLang(e.target.value));
  }

  updateCalc();
})();
