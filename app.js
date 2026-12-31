(() => {
  const WA_NUMBER = '6281259754022';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let currentLang = 'en';
  let otaRate = 0.15;

  const $ = (id) => document.getElementById(id);

  // === 1. SCROLL PROGRESS ===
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

  // === 2. THREE.JS 3D VOLCANIC REEF MONOLITH ===
  function initHero3D() {
    const canvas = $('heroCanvas');
    if (!canvas || typeof THREE === 'undefined') return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch (_) {
      return; // Graceful fallback if WebGL unavailable
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0.2, 8.6);

    const group = new THREE.Group();
    group.position.set(2.2, 0.1, -0.5);
    scene.add(group);

    // Volcanic faceted obsidian monolith
    const coreGeo = new THREE.IcosahedronGeometry(1.75, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x161817,
      metalness: 0.78,
      roughness: 0.32,
      flatShading: true
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    // Precision brass wireframe cage over the monolith
    const wireGeo = new THREE.IcosahedronGeometry(1.82, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xD8AE6E,
      wireframe: true,
      transparent: true,
      opacity: 0.26
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    group.add(wireMesh);

    // Orbiting brushed-brass meridian rings
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.018, 16, 120),
      new THREE.MeshStandardMaterial({ color: 0xF0CB8B, metalness: 0.9, roughness: 0.22 })
    );
    ring1.rotation.set(1.15, 0.35, 0);
    group.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.15, 0.012, 16, 120),
      new THREE.MeshStandardMaterial({ color: 0x3AA89B, metalness: 0.7, roughness: 0.35, transparent: true, opacity: 0.55 })
    );
    ring2.rotation.set(-0.8, 0.9, 0.4);
    group.add(ring2);

    // Volcanic brass & ember dust particles
    const count = 130;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 7 - 1;
    }
    const partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const partMat = new THREE.PointsMaterial({
      color: 0xE8C483,
      size: 0.045,
      transparent: true,
      opacity: 0.6
    });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);

    // Warm key light, molten ember rim light, sea-glass fill light
    scene.add(new THREE.AmbientLight(0xF4EFE6, 0.55));
    const keyLight = new THREE.PointLight(0xF0CB8B, 28, 22);
    keyLight.position.set(5, 4, 6);
    scene.add(keyLight);

    const emberLight = new THREE.PointLight(0xE06D3B, 18, 20);
    emberLight.position.set(-4, -3, 4);
    scene.add(emberLight);

    const reefLight = new THREE.PointLight(0x3AA89B, 14, 18);
    reefLight.position.set(1, 5, -3);
    scene.add(reefLight);

    let mouseX = 0;
    let mouseY = 0;
    window.addEventListener('pointermove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    function resize() {
      const hero = canvas.parentElement;
      const w = hero.clientWidth;
      const h = hero.clientHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      group.position.x = w < 900 ? 0 : 2.15;
      group.scale.setScalar(w < 640 ? 0.72 : 1);
    }
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    const clock = new THREE.Clock();

    function animate() {
      const t = clock.getElapsedTime();
      const scrollRatio = Math.min(1, window.scrollY / 900);

      coreMesh.rotation.y = t * 0.18 + mouseX * 0.45 + scrollRatio * 1.1;
      coreMesh.rotation.x = t * 0.11 + mouseY * 0.35;
      wireMesh.rotation.copy(coreMesh.rotation);

      ring1.rotation.z = t * 0.22;
      ring2.rotation.z = -t * 0.16;
      particles.rotation.y = t * 0.03 + mouseX * 0.08;

      group.position.y = Math.sin(t * 0.8) * 0.16 - scrollRatio * 0.8;

      renderer.render(scene, camera);
      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(animate);
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(rafId);
      else if (!prefersReducedMotion) rafId = requestAnimationFrame(animate);
    });

    animate();
  }
  initHero3D();

  // === 3. 3D PERSPECTIVE TILT & BRASS SPOTLIGHT ON CARDS ===
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.tilt-3d').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y / rect.height) - 0.5) * -7;
        const ry = ((x / rect.width) - 0.5) * 7;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
        card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  // === 4. GSAP + LENIS MOTION CHOREOGRAPHY (FAIL-OPEN) ===
  if (!prefersReducedMotion) {
    if (typeof Lenis !== 'undefined') {
      const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }

    if (typeof gsap !== 'undefined') {
      if (typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
      }
      gsap.from('.hero-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });

      if (typeof ScrollTrigger !== 'undefined') {
        ['.step-card', '.pkg-card', '.founder-panel'].forEach((selector) => {
          const els = document.querySelectorAll(selector);
          if (!els.length) return;
          gsap.from(els, {
            y: 24,
            opacity: 0,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: els[0].parentElement,
              start: 'top 86%',
              once: true
            }
          });
        });
      }
    }
  }

  // === 5. MOBILE MENU ===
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

  // === 6. LIVE WORK CATEGORY FILTER ===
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

  // === 7. OTA COMMISSION CALCULATOR + VISUAL SPLIT BAR ===
  const calcRate = $('calcRate');
  const calcBookings = $('calcBookings');
  const outRate = $('outRate');
  const outBookings = $('outBookings');
  const resMo = $('resMo');
  const resYr = $('resYr');
  const resPayback = $('resPayback');
  const splitKeepBar = $('splitKeepBar');
  const splitOtaBar = $('splitOtaBar');
  const splitKeepLbl = $('splitKeepLbl');
  const splitOtaLbl = $('splitOtaLbl');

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
    const otaPct = Math.round(otaRate * 100);
    const keepPct = 100 - otaPct;

    outRate.textContent = fmtRp(val);
    outBookings.textContent = dict && dict._bookings ? dict._bookings(count) : `${count} bookings`;
    resMo.textContent = fmtRp(saveMo);
    resYr.textContent = fmtRp(saveYr);

    if (splitKeepBar && splitOtaBar) {
      splitKeepBar.style.width = `${keepPct}%`;
      splitOtaBar.style.width = `${otaPct}%`;
      splitKeepLbl.textContent = `You keep ${keepPct}% via OTA (100% direct)`;
      splitOtaLbl.textContent = `${otaPct}% lost to OTA`;
    }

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

  // === 8. PACKAGE PICK & WHATSAPP FORM ===
  document.querySelectorAll('.pkg-pick').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sel = $('fPkg');
      if (sel && btn.dataset.pkg) sel.value = btn.dataset.pkg;
    });
  });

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

  // === 9. 10-LANGUAGE SWITCHER + AR RTL ===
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
