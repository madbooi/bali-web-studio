(() => {
  const WA_NUMBER = "6281259754022";
  let lang = "en";

  const bar = document.getElementById("scrollProgress");
  if (bar && !CSS.supports("animation-timeline", "scroll(root)")) {
    const sync = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
    };
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const masks = document.querySelectorAll(".line-mask");
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";

  // Lenis smooth scroll synced cleanly with GSAP ScrollTrigger
  let lenis = null;
  if (!reducedMotion && hasLenis) {
    lenis = new window.Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });

    if (hasGSAP) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }

    // Smooth anchor navigation via Lenis
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const id = anchor.getAttribute("href");
        if (!id || id === "#") return;
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -72 });
        }
      });
    });
  }

  const splits = [];
  // GSAP + ScrollTrigger + SplitText + ScrambleText editorial motion (with fail-open fallback)
  if (!reducedMotion && hasGSAP) {
    const plugins = [window.ScrollTrigger];
    if (window.SplitText) plugins.push(window.SplitText);
    if (window.ScrambleTextPlugin) plugins.push(window.ScrambleTextPlugin);
    window.gsap.registerPlugin(...plugins);
    masks.forEach((m) => m.classList.add("is-visible"));

    // Hero entrance choreography
    const heroTl = window.gsap.timeline({ defaults: { ease: "power3.out" } });
    const heroKicker = document.querySelector(".hero .mono-kicker");
    if (heroKicker && window.ScrambleTextPlugin) {
      const finalKicker = heroKicker.textContent;
      heroTl.to(heroKicker, { duration: 0.7, scrambleText: { text: finalKicker, chars: "0123456789ABCDEF·", speed: 0.4 } }, 0);
    } else {
      heroTl.from(".hero .mono-kicker", { y: 18, opacity: 0, duration: 0.55, clearProps: "transform,opacity" }, 0);
    }
    const heroH1 = document.querySelector(".hero h1 > span");
    if (heroH1 && window.SplitText) {
      const sp = window.SplitText.create(heroH1, { type: "words", mask: "words" });
      splits.push(sp);
      heroTl.from(sp.words, { yPercent: 108, duration: 0.8, stagger: 0.05, clearProps: "transform" }, 0.12);
    } else {
      heroTl.from(".hero h1 > span", { yPercent: 105, duration: 0.8, clearProps: "transform" }, 0.12);
    }
    heroTl
      .from(".hero .hero-lead", { y: 20, opacity: 0, duration: 0.6, clearProps: "transform,opacity" }, "-=0.45")
      .from(".hero .hero-actions > *", { y: 16, opacity: 0, duration: 0.5, stagger: 0.08, clearProps: "transform,opacity" }, "-=0.35")
      .from(".proof-item", { y: 18, opacity: 0, duration: 0.5, stagger: 0.07, clearProps: "transform,opacity" }, "-=0.25");

    // Section heading reveals
    document.querySelectorAll("section:not(.hero) .line-mask > span").forEach((span) => {
      window.gsap.from(span, {
        yPercent: 105,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: span.closest(".line-mask"),
          start: "top 88%",
          once: true
        }
      });
    });

    // Staggered work cards with clip-path photo curtain
    window.gsap.from(".work-card", {
      y: 28,
      opacity: 0,
      duration: 0.65,
      stagger: 0.08,
      ease: "power2.out",
      clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".work-grid", start: "top 84%", once: true }
    });
    window.gsap.from(".work-thumb img", {
      scale: 1.1,
      duration: 0.9,
      stagger: 0.08,
      ease: "power2.out",
      clearProps: "transform",
      scrollTrigger: { trigger: ".work-grid", start: "top 84%", once: true }
    });

    // ROI calculator panel & pricing cards
    window.gsap.from(".roi-calc", {
      y: 24,
      opacity: 0,
      duration: 0.65,
      ease: "power2.out",
      clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".roi-calc", start: "top 86%", once: true }
    });

    window.gsap.from(".pkg-card", {
      y: 26,
      opacity: 0,
      duration: 0.65,
      stagger: 0.1,
      ease: "power2.out",
      clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".pkg-grid", start: "top 85%", once: true }
    });
  } else if ("IntersectionObserver" in window && !reducedMotion) {
    document.documentElement.classList.add("js-ready");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.05 });
    masks.forEach((m) => io.observe(m));
    setTimeout(() => masks.forEach((m) => m.classList.add("is-visible")), 1300);
  } else {
    masks.forEach((m) => m.classList.add("is-visible"));
  }

  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  menuToggle?.addEventListener("click", () => {
    const open = mobileNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    mobileNav.setAttribute("aria-hidden", String(!open));
  });
  mobileNav?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    mobileNav.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    mobileNav.setAttribute("aria-hidden", "true");
  }));

  // Interactive ROI Calculator
  const rateRange = document.getElementById("rateRange");
  const bookRange = document.getElementById("bookRange");
  const rateVal = document.getElementById("rateVal");
  const bookVal = document.getElementById("bookVal");
  const saveMonth = document.getElementById("saveMonth");
  const saveYear = document.getElementById("saveYear");
  const paybackText = document.getElementById("paybackText");

  const fmtIDR = (n) => "Rp " + Math.round(n).toLocaleString("id-ID");

  const dict = window.SITE_I18N || {};
  const updateRoi = () => {
    const rate = Number(rateRange?.value || 2500000);
    const count = Number(bookRange?.value || 8);
    const mo = rate * count * 0.15;
    const yr = mo * 12;
    const months = mo > 0 ? 4500000 / mo : 0;
    const t = dict[lang] || dict.en || {};

    if (rateVal) rateVal.textContent = fmtIDR(rate);
    if (bookVal) bookVal.textContent = t._bookings ? t._bookings(count) : `${count} bookings`;
    if (saveMonth) saveMonth.textContent = fmtIDR(mo);
    if (saveYear) saveYear.textContent = fmtIDR(yr);
    if (paybackText) {
      if (months < 1) {
        const weeks = Math.max(1, Math.round(months * 4.3));
        paybackText.textContent = t._weeks ? t._weeks(weeks) : `~${weeks} week${weeks > 1 ? "s" : ""}`;
      } else {
        const mStr = months.toFixed(1);
        paybackText.textContent = t._months ? t._months(mStr) : `~${mStr} months`;
      }
    }
  };
  rateRange?.addEventListener("input", updateRoi);
  bookRange?.addEventListener("input", updateRoi);

  // Package pickers
  const aPkg = document.getElementById("aPkg");
  document.querySelectorAll(".pkg-pick").forEach((el) => {
    el.addEventListener("click", () => {
      if (aPkg && el.dataset.pkg) aPkg.value = el.dataset.pkg;
    });
  });

  document.getElementById("agencyForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const biz = document.getElementById("aBiz")?.value.trim();
    const pkg = aPkg?.value || "Direct Booking Pro (Rp 4.5M)";
    const t = dict[lang] || dict.en || {};
    const lines = t._wa ? t._wa(biz, pkg) : [
      "Hi Bali Web Studio,",
      biz ? `I'm reaching out about a website for ${biz}.` : "I'm interested in a website for my Bali business.",
      `Package: ${pkg}`,
      "Could you share next steps and turnaround time?"
    ];
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.filter(Boolean).join("\n"))}`, "_blank", "noopener");
  });

  const langSelect = document.getElementById("langSelect");
  const langCode = document.getElementById("langCode");
  const applyLang = (next, persist = true) => {
    if (!next || !dict[next]) return;
    splits.forEach((s) => { try { s.revert(); } catch {} });
    lang = next;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (langSelect && langSelect.value !== lang) langSelect.value = lang;
    if (langCode) langCode.textContent = lang.toUpperCase();
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      if (typeof dict[lang][k] === "string") el.textContent = dict[lang][k];
    });
    if (persist) { try { localStorage.setItem("bws_lang", lang); } catch {} }
    updateRoi();
  };
  langSelect?.addEventListener("change", () => applyLang(langSelect.value, true));
  try {
    const saved = localStorage.getItem("bws_lang");
    if (saved && dict[saved] && saved !== "en") applyLang(saved, false);
  } catch {}

  updateRoi();
})();
