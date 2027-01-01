(() => {
  const WA_NUMBER = '6281259754022';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let currentLang = 'en';
  let otaRate = 0.15;

  const $ = (id) => document.getElementById(id);

  // === 1. SCROLL PROGRESS & KARANG SCROLL-OPEN PROGRESS ===
  const progressBar = $('scrollProgress');
  const karangStage = $('karangStage');
  const karangIntro = $('karangIntro');
  const heroRevealed = $('heroRevealed');
  const btnOpenKarang = $('btnOpenKarang');

  let openProgress = prefersReducedMotion ? 1 : 0;

  function computeKarangProgress() {
    const doc = document.documentElement;
    const maxDoc = doc.scrollHeight - doc.clientHeight;
    if (progressBar && maxDoc > 0) {
      progressBar.style.width = Math.min(100, (window.scrollY / maxDoc) * 100) + '%';
    }

    if (prefersReducedMotion || !karangStage) {
      openProgress = 1;
      return;
    }

    const scrollable = Math.max(1, karangStage.offsetHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, window.scrollY / scrollable));
    openProgress = p;

    // Fade out first-glance Karang title (0 -> 0.45)
    if (karangIntro) {
      const introAlpha = Math.max(0, 1 - p * 2.4);
      karangIntro.style.opacity = introAlpha.toFixed(3);
      karangIntro.style.transform = `translateY(${(-p * 36).toFixed(1)}px) scale(${(1 + p * 0.06).toFixed(3)})`;
      karangIntro.style.pointerEvents = introAlpha < 0.08 ? 'none' : '';
    }

    // Reveal main hero content through the parted Karang (0.38 -> 0.88)
    if (heroRevealed) {
      const rev = Math.min(1, Math.max(0, (p - 0.35) / 0.52));
      heroRevealed.style.opacity = rev.toFixed(3);
      heroRevealed.style.transform = `scale(${(0.94 + rev * 0.06).toFixed(3)}) translateY(${((1 - rev) * 28).toFixed(1)}px)`;
      heroRevealed.classList.toggle('is-interactive', rev > 0.65);
    }
  }

  window.addEventListener('scroll', computeKarangProgress, { passive: true });
  window.addEventListener('resize', computeKarangProgress);
  computeKarangProgress();

  // "Scroll to open the Karang" button glides smoothly to the open state
  if (btnOpenKarang && karangStage) {
    btnOpenKarang.addEventListener('click', () => {
      const targetY = Math.max(0, karangStage.offsetHeight - window.innerHeight);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  }

  // === 2. THREE.JS 3D PROCEDURAL SPLIT KARANG (VOLCANIC REEF LIMESTONE) ===
  function createKarangHalf(side) {
    // Organic faceted reef-stone geometry carved on one side of a split monolith
    const geo = new THREE.IcosahedronGeometry(2.35, 3);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      // Organic volcanic reef ridges using deterministic trig noise
      const ridge =
        Math.sin(v.x * 2.1 + v.y * 1.4) * 0.16 +
        Math.cos(v.y * 2.9 - v.z * 1.8) * 0.14 +
        Math.sin(v.z * 3.4 + v.x * 1.7) * 0.10;

      // Sculpt into left (-1) or right (+1) interlocking Karang cliff half
      const onMySide = (side < 0 && v.x <= 0.08) || (side > 0 && v.x >= -0.08);
      if (!onMySide) {
        // Pull opposite vertices cleanly to the jagged center fracture seam
        const seam = Math.sin(v.y * 2.4 + v.z * 1.8) * 0.14;
        v.x = seam;
      } else {
        v.multiplyScalar(1 + ridge);
        // Stretch slightly taller like a Bali Uluwatu Karang sea-cliff
        v.y *= 1.12;
      }
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();

    const halfGroup = new THREE.Group();

    // Main sunlit limestone / cobalt-veined volcanic Karang rock
    const rockMat = new THREE.MeshStandardMaterial({
      color: side < 0 ? 0x16396B : 0x1B4680,
      metalness: 0.25,
      roughness: 0.62,
      flatShading: true
    });
    const rockMesh = new THREE.Mesh(geo, rockMat);
    halfGroup.add(rockMesh);

    // Subtle terracotta coral mineral vein wireframe over the Karang facets
    const veinMat = new THREE.MeshBasicMaterial({
      color: 0xC9522B,
      wireframe: true,
      transparent: true,
      opacity: 0.22
    });
    const veinMesh = new THREE.Mesh(geo, veinMat);
    veinMesh.scale.setScalar(1.012);
    halfGroup.add(veinMesh);

    return halfGroup;
  }

  function initKarang3D() {
    const canvas = $('karangCanvas');
    if (!canvas || typeof THREE === 'undefined') {
      // Fail-open: immediately show hero if Three.js didn't load
      if (heroRevealed) {
        heroRevealed.style.opacity = '1';
        heroRevealed.style.transform = 'none';
        heroRevealed.classList.add('is-interactive');
      }
      if (karangIntro) karangIntro.style.display = 'none';
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch (_) {
      if (heroRevealed) {
        heroRevealed.style.opacity = '1';
        heroRevealed.style.transform = 'none';
        heroRevealed.classList.add('is-interactive');
      }
      if (karangIntro) karangIntro.style.display = 'none';
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 8.8);

    const root = new THREE.Group();
    scene.add(root);

    // Left & Right 3D Karang Reef Halves
    const leftKarang = createKarangHalf(-1);
    const rightKarang = createKarangHalf(1);
    root.add(leftKarang);
    root.add(rightKarang);

    // Inner glowing terracotta-sunlight reef ring revealed as the Karang cracks open
    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.025, 16, 120),
      new THREE.MeshStandardMaterial({ color: 0xC9522B, metalness: 0.65, roughness: 0.3, transparent: true, opacity: 0.8 })
    );
    innerRing.rotation.set(0.35, 0.2, 0);
    root.add(innerRing);

    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.25, 0.014, 16, 120),
      new THREE.MeshStandardMaterial({ color: 0x11386B, metalness: 0.55, roughness: 0.35, transparent: true, opacity: 0.45 })
    );
    outerRing.rotation.set(-0.55, 0.4, 0.2);
    root.add(outerRing);

    // Floating sea-salt & coral mineral particles
    const pCount = 130;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 14;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 7 - 1;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x11386B, size: 0.048, transparent: true, opacity: 0.45 });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Sunlit Bali coastal lighting (warm key + terracotta bounce + cobalt rim)
    scene.add(new THREE.AmbientLight(0xFFF9F0, 0.85));
    const sunLight = new THREE.DirectionalLight(0xFFF4E0, 1.45);
    sunLight.position.set(5, 7, 6);
    scene.add(sunLight);

    const coralLight = new THREE.PointLight(0xC9522B, 14, 22);
    coralLight.position.set(0, -1.2, 2.2);
    scene.add(coralLight);

    const oceanRim = new THREE.PointLight(0x1E6FD9, 12, 22);
    oceanRim.position.set(-5, 3, -3);
    scene.add(oceanRim);

    let mouseX = 0;
    let mouseY = 0;
    window.addEventListener('pointermove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    function resize() {
      const box = canvas.parentElement;
      const w = box.clientWidth;
      const h = box.clientHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      root.scale.setScalar(w < 640 ? 0.68 : 1);
    }
    resize();
    window.addEventListener('resize', resize);

    let smoothOpen = openProgress;
    let rafId = 0;
    const clock = new THREE.Clock();

    function animate() {
      const t = clock.getElapsedTime();
      // Smoothly interpolate scroll progress for buttery 3D Karang parting
      smoothOpen += (openProgress - smoothOpen) * 0.1;
      const ease = smoothOpen * smoothOpen * (3 - 2 * smoothOpen);

      // Part the two Karang reef halves outward & rotate them open like temple/cliff doors!
      const spread = ease * 5.6;
      const yaw = ease * 1.18;
      const depth = -ease * 2.2;

      leftKarang.position.set(-spread - 0.04, Math.sin(t * 0.7) * 0.08, depth);
      leftKarang.rotation.set(mouseY * 0.22 * (1 - ease * 0.5), -yaw + mouseX * 0.26 * (1 - ease * 0.5), ease * 0.22);

      rightKarang.position.set(spread + 0.04, Math.cos(t * 0.7) * 0.08, depth);
      rightKarang.rotation.set(mouseY * 0.22 * (1 - ease * 0.5), yaw + mouseX * 0.26 * (1 - ease * 0.5), -ease * 0.22);

      // Camera glides smoothly forward through the parted Karang!
      camera.position.z = 8.8 - ease * 2.4;

      // Rings expand & soften as the hero emerges
      innerRing.rotation.z = t * 0.25 + ease * 1.2;
      innerRing.scale.setScalar(1 + ease * 1.35);
      innerRing.material.opacity = Math.max(0.08, 0.75 * (1 - ease * 0.8));

      outerRing.rotation.z = -t * 0.18 - ease * 0.8;
      outerRing.scale.setScalar(1 + ease * 1.2);
      outerRing.material.opacity = Math.max(0.06, 0.42 * (1 - ease * 0.75));

      particles.rotation.y = t * 0.03 + mouseX * 0.08;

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
  initKarang3D();

  // === 3. 3D PERSPECTIVE TILT & COBALT SPOTLIGHT ON CARDS ===
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.tilt-3d').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y / rect.height) - 0.5) * -6.5;
        const ry = ((x / rect.width) - 0.5) * 6.5;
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

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      ['.step-card', '.pkg-card', '.founder-panel'].forEach((selector) => {
        const els = document.querySelectorAll(selector);
        if (!els.length) return;
        gsap.from(els, {
          y: 22,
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
