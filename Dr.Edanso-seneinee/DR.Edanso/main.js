/* ============================================================
   Dr. Edward Kwame Danso — Production JavaScript
   ============================================================ */

(function () {
  'use strict';

  /* ── Utility ─────────────────────────────────────────── */
  const qs  = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ============================================================
     1. NAVBAR — scroll shadow + active section highlighting
     ============================================================ */
  const navbar = qs('#navbar');

  function updateNavbar () {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }

  window.addEventListener('scroll', updateNavbar, { passive: true });
  updateNavbar();

  /* Active section link */
  const navAnchors = qsa('.nav-links a');
  const sections   = qsa('section[id]');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navAnchors.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

  sections.forEach(s => sectionObserver.observe(s));

  /* ============================================================
     2. MOBILE NAV — hamburger toggle
     ============================================================ */
  const hamburger = qs('#hamburger');
  const mobileNav = qs('#mobileNav');

  function openMobileNav () {
    mobileNav.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
  }

  window.closeMobileNav = function () {
    mobileNav.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
  };

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      mobileNav.classList.contains('open') ? closeMobileNav() : openMobileNav();
    });
  }

  /* Close mobile nav links via JS (reliable across touch devices) */
  qsa('.mobile-nav a').forEach(link => {
    link.addEventListener('click', () => {
      closeMobileNav();
    });
  });

  /* Close on outside click */
  document.addEventListener('click', (e) => {
    if (mobileNav.classList.contains('open') &&
        !mobileNav.contains(e.target) &&
        !hamburger.contains(e.target)) {
      closeMobileNav();
    }
  });

  /* ============================================================
     3. SCROLL REVEAL — IntersectionObserver for .reveal
     ============================================================ */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  qsa('.reveal').forEach(el => revealObserver.observe(el));

  /* ============================================================
     4. ANIMATED STAT COUNTERS
     ============================================================ */
  function easeOutQuart (t) {
    return 1 - Math.pow(1 - t, 4);
  }

  function animateCounter (el) {
    const target   = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const start    = performance.now();

    function step (now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const value    = Math.round(easeOutQuart(progress) * target);
      el.textContent = value;
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  qsa('[data-target]').forEach(el => counterObserver.observe(el));

  /* ============================================================
     5. TESTIMONIALS CAROUSEL — swipe + keyboard + auto-advance
     ============================================================ */
  const track    = qs('#testimonialsTrack');
  const prevBtn  = qs('#carouselPrev');
  const nextBtn  = qs('#carouselNext');

  if (track && prevBtn && nextBtn) {
    const cards    = qsa('.testimonial-card', track);
    let   current  = 0;
    let   autoTimer;

    /* Build dot indicators */
    const dotsWrap = document.createElement('div');
    dotsWrap.className = 'carousel-dots';
    track.parentElement.insertBefore(dotsWrap, qs('.carousel-controls'));
    const dots = cards.map((_, i) => {
      const d = document.createElement('button');
      d.className   = 'carousel-dot';
      d.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
      d.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(d);
      return d;
    });

    function goTo (index) {
      current = (index + cards.length) % cards.length;
      track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('active', i === current));
    }

    function startAuto () {
      autoTimer = setInterval(() => goTo(current + 1), 5000);
    }

    function stopAuto () {
      clearInterval(autoTimer);
    }

    prevBtn.addEventListener('click', () => { stopAuto(); goTo(current - 1); startAuto(); });
    nextBtn.addEventListener('click', () => { stopAuto(); goTo(current + 1); startAuto(); });

    /* Touch / swipe */
    let touchStartX = 0;
    track.addEventListener('touchstart', e => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    track.addEventListener('touchend', e => {
      const delta = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(delta) > 50) {
        stopAuto();
        goTo(delta > 0 ? current + 1 : current - 1);
        startAuto();
      }
    });

    /* Keyboard */
    document.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft')  { stopAuto(); goTo(current - 1); startAuto(); }
      if (e.key === 'ArrowRight') { stopAuto(); goTo(current + 1); startAuto(); }
    });

    goTo(0);
    startAuto();

    /* Pause on hover */
    track.parentElement.addEventListener('mouseenter', stopAuto);
    track.parentElement.addEventListener('mouseleave', startAuto);
  }

  /* ============================================================
     6. CONTACT FORM — validation + success state
     ============================================================ */
  window.handleSubmit = function (e) {
    e.preventDefault();
    const form   = e.target;
    const btn    = form.querySelector('.form-submit');
    const inputs = qsa('input[required], input[type="email"]', form);

    /* Basic validation */
    let valid = true;
    inputs.forEach((input, idx) => {
      const group = input.closest('.form-group');
      const errId = `${input.id || input.name || 'field'}-${idx}-error`;
      group.classList.remove('error');
      group.removeAttribute('aria-describedby');
      if (!input.value.trim() || (input.type === 'email' && !input.value.includes('@'))) {
        group.classList.add('error');
        group.setAttribute('aria-describedby', errId);
        const errEl = document.createElement('div');
        errEl.id = errId;
        errEl.className = 'sr-only';
        errEl.textContent = 'This field is required';
        group.appendChild(errEl);
        valid = false;
      }
    });

    if (!valid) {
      const firstError = qs('.form-group.error input', form);
      if (firstError) firstError.focus();
      return;
    }

    /* Loading state */
    btn.disabled    = true;
    btn.textContent = 'Sending…';
    btn.classList.add('loading');

    /* Simulate send (replace with real fetch() when backend is ready) */
    setTimeout(() => {
      form.innerHTML = `
        <div class="form-success">
          <div class="form-success-icon">
            <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
          </div>
          <h3>Message Received</h3>
          <p>Thank you for reaching out. Dr. Danso's team will be in touch with you shortly. 
          Every message matters to the mission.</p>
          <p class="form-success-sub">
            You can also reach the team directly at 
            <a href="mailto:edward@edanso.me">edward@edanso.me</a>
          </p>
        </div>
      `;
    }, 1400);
  };

  /* ============================================================
     7. GALLERY LIGHTBOX
     ============================================================ */
  const galleryItems = qsa('.gallery-item');

  if (galleryItems.length) {
    /* Create lightbox DOM */
    const lb = document.createElement('div');
    lb.id        = 'lightbox';
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Image viewer');
    lb.innerHTML = `
      <button class="lb-close" aria-label="Close image viewer">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
      <button class="lb-prev" aria-label="Previous image">
        <i class="fa-solid fa-chevron-left" aria-hidden="true"></i>
      </button>
      <button class="lb-next" aria-label="Next image">
        <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
      </button>
      <div class="lb-content">
        <div class="lb-img-wrap">
          <img class="lb-img" src="" alt="">
        </div>
        <div class="lb-caption"></div>
      </div>
      <div class="lb-counter"></div>
    `;
    document.body.appendChild(lb);

    const lbImg     = lb.querySelector('.lb-img');
    const lbCaption = lb.querySelector('.lb-caption');
    const lbCounter = lb.querySelector('.lb-counter');

    /* Build image list from gallery items */
    const imageList = galleryItems.map(item => {
      const inner   = item.querySelector('.gallery-tile-inner');
      const caption = item.querySelector('.gallery-caption');
      const style   = getComputedStyle(inner).getPropertyValue('--tile-image').trim();
      const url     = style.replace(/^url\(['"]?/, '').replace(/['"]?\)$/, '');
      return { url, caption: caption ? caption.textContent : '' };
    });

    let lbIndex = 0;

    function openLightbox (index) {
      lbIndex = index;
      showLbImage();
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
      lb.querySelector('.lb-close').focus();
    }

    function closeLightbox () {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    }

    function showLbImage () {
      const item    = imageList[lbIndex];
      lbImg.src     = item.url;
      lbImg.alt     = item.caption;
      lbCaption.textContent = item.caption;
      lbCounter.textContent = `${lbIndex + 1} / ${imageList.length}`;
    }

    galleryItems.forEach((item, i) => {
      item.style.cursor = 'pointer';
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
      item.setAttribute('aria-label', `View image: ${imageList[i].caption}`);
      item.addEventListener('click', () => openLightbox(i));
      item.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') openLightbox(i);
      });
    });

    lb.querySelector('.lb-close').addEventListener('click', closeLightbox);
    lb.querySelector('.lb-prev').addEventListener('click', () => {
      lbIndex = (lbIndex - 1 + imageList.length) % imageList.length;
      showLbImage();
    });
    lb.querySelector('.lb-next').addEventListener('click', () => {
      lbIndex = (lbIndex + 1) % imageList.length;
      showLbImage();
    });

    lb.addEventListener('click', e => {
      if (e.target === lb) closeLightbox();
    });

    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape')     closeLightbox();
      if (e.key === 'ArrowLeft')  { lbIndex = (lbIndex - 1 + imageList.length) % imageList.length; showLbImage(); }
      if (e.key === 'ArrowRight') { lbIndex = (lbIndex + 1) % imageList.length; showLbImage(); }
    });
  }

  /* ============================================================
     8. HERO SUBTLE PARALLAX
     ============================================================ */
  const heroMedia = qs('.hero-media img');
  if (heroMedia && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      if (scrollY < window.innerHeight) {
        heroMedia.style.transform = `translateY(${scrollY * 0.22}px)`;
      }
    }, { passive: true });
  }

  /* ============================================================
     9. MEDIA PLAYER — play/pause toggle with simulated progress
     ============================================================ */
  const playBtn      = qs('#playBtn');
  const playerFill   = qs('.player-fill');
  const playerTime   = qs('.player-time span');

  if (playBtn && playerFill) {
    let playing     = false;
    let progressPct = 35;
    let interval;

    /* Total duration in seconds = 41:18 = 2478s; current = 14:32 = 872s */
    const totalSec   = 2478;
    let   currentSec = 872;

    function formatTime (s) {
      const m = Math.floor(s / 60);
      const sec = s % 60;
      return `${m}:${sec.toString().padStart(2, '0')}`;
    }

    playBtn.addEventListener('click', () => {
      playing = !playing;
      playBtn.innerHTML = playing
        ? '<i class="fa-solid fa-pause" aria-hidden="true"></i>'
        : '<i class="fa-solid fa-play"  aria-hidden="true"></i>';
      playBtn.setAttribute('aria-label', playing ? 'Pause episode' : 'Play episode');

      if (playing) {
        interval = setInterval(() => {
          currentSec = Math.min(currentSec + 1, totalSec);
          progressPct = (currentSec / totalSec) * 100;
          playerFill.style.width = progressPct + '%';
          if (playerTime) playerTime.textContent = formatTime(currentSec);
          if (currentSec >= totalSec) {
            clearInterval(interval);
            playing = false;
            playBtn.innerHTML = '<i class="fa-solid fa-play" aria-hidden="true"></i>';
          }
        }, 1000);
      } else {
        clearInterval(interval);
      }
    });
  }

  /* ============================================================
     10. HERO CONTENT ENTRANCE ANIMATION
     ============================================================ */
  const heroContent = qs('.hero-content');
  if (heroContent) {
    heroContent.style.opacity  = '0';
    heroContent.style.transform = 'translateY(32px)';
    heroContent.style.transition = 'opacity 900ms ease 300ms, transform 900ms ease 300ms';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      heroContent.style.opacity   = '1';
      heroContent.style.transform = 'translateY(0)';
    }));
  }

  /* ============================================================
     11. SMOOTH SCROLL for all anchor links (polyfill for Safari)
     ============================================================ */
  qsa('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = qs(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navH   = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 76;
      const top    = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ============================================================
     12. READING PROGRESS BAR
     ============================================================ */
  const progressBar = document.createElement('div');
  progressBar.id        = 'readingProgress';
  progressBar.className = 'reading-progress';
  document.body.prepend(progressBar);

  window.addEventListener('scroll', () => {
    const docHeight    = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled     = (window.scrollY / docHeight) * 100;
    progressBar.style.width = scrolled + '%';
  }, { passive: true });

  /* ============================================================
     13. PODCAST CARD — play button interaction
     ============================================================ */
  qsa('.podcast-card').forEach(card => {
    const dur = card.querySelector('.ep-duration');
    if (!dur) return;
    dur.style.cursor = 'pointer';
    dur.addEventListener('click', () => {
      const isPlaying = dur.classList.contains('playing');
      /* Stop all others */
      qsa('.ep-duration.playing').forEach(d => {
        d.classList.remove('playing');
        d.querySelector('i').className = 'fa-solid fa-play';
      });
      if (!isPlaying) {
        dur.classList.add('playing');
        dur.querySelector('i').className = 'fa-solid fa-pause';
      }
    });
  });

})();