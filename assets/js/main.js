/* ============================================================
   main.js — App Coordinator
   1. Page load bar
   2. Copyright year (targets .current-year span — FIXED)
   3. Back-to-top button
   4. Smooth scroll with nav offset
   5. Floating dock show/hide on scroll
   6. Email copy-to-clipboard feedback
   7. Active nav link style
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     1. PAGE LOAD BAR
  ---------------------------------------------------------- */
  function initPageLoader() {
    const loader = document.createElement('div');
    loader.id = 'page-loader';

    const style = document.createElement('style');
    style.textContent = `
      #page-loader {
        position: fixed;
        top: 0; left: 0;
        width: 0%;
        height: 3px;
        background: linear-gradient(90deg, #3A0CA3, #4361EE, #00E5FF, #F72585);
        background-size: 200% auto;
        animation: loaderShimmer 1.5s linear infinite;
        z-index: 9999;
        transition: width 0.4s ease;
        box-shadow: 0 0 14px rgba(0,229,255,0.7);
      }
      #page-loader.done {
        width: 100%;
        opacity: 0;
        transition: width 0.3s ease, opacity 0.4s ease 0.3s;
      }
      @keyframes loaderShimmer {
        0%   { background-position: 200% center; }
        100% { background-position: -200% center; }
      }
    `;
    document.head.appendChild(style);
    document.body.prepend(loader);

    setTimeout(() => { loader.style.width = '75%'; }, 80);

    window.addEventListener('load', () => {
      loader.style.width = '100%';
      setTimeout(() => {
        loader.classList.add('done');
        setTimeout(() => loader.remove(), 800);
      }, 250);
    });
  }


  /* ----------------------------------------------------------
     2. COPYRIGHT YEAR
     FIXED: targets .current-year span directly
  ---------------------------------------------------------- */
  function initCopyrightYear() {
    const yearEl = document.querySelector('.current-year');
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }
  }


  /* ----------------------------------------------------------
     3. BACK TO TOP BUTTON
  ---------------------------------------------------------- */
  function initBackToTop() {
    const btn = document.createElement('button');
    btn.id = 'back-to-top';
    btn.setAttribute('aria-label', 'Scroll back to top');
    btn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M18 15l-6-6-6 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `;

    const style = document.createElement('style');
    style.textContent = `
      #back-to-top {
        position: fixed;
        bottom: 2rem;
        left: 2rem;
        width: 46px; height: 46px;
        background: linear-gradient(135deg, #3A0CA3, #4361EE);
        color: #fff;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 20px rgba(67,97,238,0.5);
        opacity: 0;
        pointer-events: none;
        transform: translateY(14px);
        transition: opacity 250ms ease, transform 320ms cubic-bezier(0.34,1.56,0.64,1), box-shadow 200ms ease;
        z-index: 989;
        border: 1px solid rgba(0,229,255,0.25);
      }
      #back-to-top.visible {
        opacity: 1;
        pointer-events: all;
        transform: translateY(0);
      }
      #back-to-top:hover {
        box-shadow: 0 0 32px rgba(67,97,238,0.8);
        transform: translateY(-3px);
      }
      #back-to-top:active { transform: scale(0.95); }
      @media (max-width: 768px) {
        #back-to-top { display: none; }
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(btn);

    window.addEventListener('scroll', () => {
      btn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }


  /* ----------------------------------------------------------
     4. SMOOTH SCROLL WITH NAV OFFSET
  ---------------------------------------------------------- */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        if (id === '#' || id === '#!') return;
        const target = document.querySelector(id);
        if (!target) return;

        e.preventDefault();

        const navH = parseInt(
          getComputedStyle(document.documentElement).getPropertyValue('--nav-height') || '72', 10
        );
        const top = target.getBoundingClientRect().top + window.scrollY - navH - 12;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }


  /* ----------------------------------------------------------
     5. FLOATING DOCK — show after 300px scroll, hide when
        user is near top of page
  ---------------------------------------------------------- */
  function initFloatingDock() {
    const dock = document.getElementById('floatingDock');
    if (!dock) return;

    window.addEventListener('scroll', () => {
      dock.classList.toggle('visible', window.scrollY > 300);
    }, { passive: true });
  }


  /* ----------------------------------------------------------
     6. EMAIL COPY FEEDBACK
     Clicking the email link also copies address to clipboard.
  ---------------------------------------------------------- */
  function initEmailCopy() {
    const emailLink = document.querySelector('a[href^="mailto:"]');
    if (!emailLink) return;

    emailLink.addEventListener('click', () => {
      const addr = emailLink.getAttribute('href').replace('mailto:', '');
      if (navigator.clipboard) {
        navigator.clipboard.writeText(addr)
          .then(() => showToast('📋 Email copied to clipboard!'))
          .catch(() => {});
      }
    });
  }


  /* ----------------------------------------------------------
     7. ACTIVE NAV LINK CSS
  ---------------------------------------------------------- */
  function injectActiveLinkStyle() {
    const style = document.createElement('style');
    style.textContent = `
      .navbar__links li a.active { color: #ffffff; }
      .navbar__links li a.active::after { transform: translateX(-50%) scaleX(1) !important; }
    `;
    document.head.appendChild(style);
  }


  /* ----------------------------------------------------------
     TOAST NOTIFICATION
  ---------------------------------------------------------- */
  function showToast(message, duration = 2600) {
    if (!document.querySelector('#toast-style')) {
      const s = document.createElement('style');
      s.id = 'toast-style';
      s.textContent = `
        .portfolio-toast {
          position: fixed;
          bottom: 5rem; left: 50%;
          transform: translateX(-50%) translateY(16px);
          background: rgba(22,5,53,0.96);
          color: #00E5FF;
          font-family: 'Montserrat', sans-serif;
          font-size: 0.8rem;
          font-weight: 600;
          letter-spacing: 0.04em;
          padding: 0.6rem 1.4rem;
          border-radius: 9999px;
          border: 1px solid rgba(0,229,255,0.28);
          box-shadow: 0 0 20px rgba(0,229,255,0.2);
          opacity: 0;
          pointer-events: none;
          transition: opacity 280ms ease, transform 280ms ease;
          z-index: 9998;
          white-space: nowrap;
        }
        .portfolio-toast.show {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }
      `;
      document.head.appendChild(s);
    }

    const toast = document.createElement('div');
    toast.className = 'portfolio-toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, duration);
  }


  /* ----------------------------------------------------------
     INIT
  ---------------------------------------------------------- */
  function init() {
    initPageLoader();
    initCopyrightYear();
    initBackToTop();
    initSmoothScroll();
    initFloatingDock();
    initEmailCopy();
    injectActiveLinkStyle();
    window.showToast = showToast;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();


/* ============================================================
   DESIGN WORK CAROUSEL
   Features:
   - Auto-slides every 4 seconds
   - Pause on hover (resumes on mouse leave)
   - Prev / Next arrow buttons
   - Dot navigation
   - Slide counter updates ("01 / 04")
   - Keyboard arrow key support
   - Touch / swipe support for mobile
   - Loops back to start after last slide
   ============================================================ */
(function () {
  'use strict';

  /* Wait for DOM */
  function initCarousel() {
    /* ── Element references ── */
    const carousel  = document.getElementById('designCarousel');
    if (!carousel) return; /* Exit if section doesn't exist on page */

    const track     = document.getElementById('carouselTrack');
    const slides    = track.querySelectorAll('.carousel__slide');
    const prevBtn   = document.getElementById('carouselPrev');
    const nextBtn   = document.getElementById('carouselNext');
    const dots      = document.querySelectorAll('.carousel__dot');
    const counter   = document.getElementById('carouselCurrent');

    const total     = slides.length;  /* 4 slides */
    let current     = 0;              /* Currently visible slide index (0-based) */
    let autoTimer   = null;           /* Holds the setInterval reference */
    const AUTO_DELAY = 4000;          /* Auto-slide every 4 seconds */

    /* ── Move to a specific slide by index ── */
    function goTo(index) {
      /* Wrap around: after last slide go to first, before first go to last */
      if (index < 0)      index = total - 1;
      if (index >= total) index = 0;

      /* Remove active class from current slide */
      slides[current].classList.remove('active');
      dots[current].classList.remove('carousel__dot--active');
      dots[current].setAttribute('aria-selected', 'false');

      /* Update index */
      current = index;

      /* Get the ACTUAL pixel width of one slide from the DOM
         This is more reliable than using percentage — works regardless
         of padding, borders, or viewport size */
      const slideWidth = slides[0].getBoundingClientRect().width;

      /* Move the track by exact pixel amount */
      track.style.transform = `translateX(-${current * slideWidth}px)`;

      /* Add active class to new slide */
      slides[current].classList.add('active');
      dots[current].classList.add('carousel__dot--active');
      dots[current].setAttribute('aria-selected', 'true');

      /* Update counter: pad number to 2 digits e.g. "01", "04" */
      counter.textContent = String(current + 1).padStart(2, '0');
    }

    /* ── Recalculate position on window resize ── */
    /* Without this, resizing the browser would misalign the slides */
    window.addEventListener('resize', () => {
      const slideWidth = slides[0].getBoundingClientRect().width;
      track.style.transition = 'none'; /* No animation during resize */
      track.style.transform  = `translateX(-${current * slideWidth}px)`;
      /* Restore animation after a short delay */
      setTimeout(() => { track.style.transition = ''; }, 50);
    });

    /* ── Arrow buttons ── */
    prevBtn.addEventListener('click', () => {
      goTo(current - 1);
      resetAutoSlide(); /* Restart timer so it doesn't jump right after a click */
    });

    nextBtn.addEventListener('click', () => {
      goTo(current + 1);
      resetAutoSlide();
    });

    /* ── Dot navigation ── */
    dots.forEach(dot => {
      dot.addEventListener('click', () => {
        const targetIndex = parseInt(dot.getAttribute('data-index'), 10);
        goTo(targetIndex);
        resetAutoSlide();
      });
    });

    /* ── Keyboard support ── */
    carousel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft')  { goTo(current - 1); resetAutoSlide(); }
      if (e.key === 'ArrowRight') { goTo(current + 1); resetAutoSlide(); }
    });
    /* Make carousel focusable for keyboard users */
    carousel.setAttribute('tabindex', '0');

    /* ── Auto-slide ── */
    function startAutoSlide() {
      autoTimer = setInterval(() => goTo(current + 1), AUTO_DELAY);
    }

    function stopAutoSlide() {
      clearInterval(autoTimer);
    }

    function resetAutoSlide() {
      stopAutoSlide();
      startAutoSlide();
    }

    /* Pause when mouse is over the carousel */
    carousel.addEventListener('mouseenter', stopAutoSlide);
    carousel.addEventListener('mouseleave', startAutoSlide);

    /* Pause when page tab is not active (saves CPU) */
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAutoSlide();
      else startAutoSlide();
    });

    /* ── Touch / Swipe support for mobile ── */
    let touchStartX = 0;
    let touchEndX   = 0;
    const SWIPE_THRESHOLD = 50; /* Minimum px to count as a swipe */

    carousel.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    carousel.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].clientX;
      const diff = touchStartX - touchEndX;

      if (Math.abs(diff) > SWIPE_THRESHOLD) {
        /* Swipe left → next slide */
        if (diff > 0) goTo(current + 1);
        /* Swipe right → prev slide */
        else          goTo(current - 1);
        resetAutoSlide();
      }
    }, { passive: true });

    /* ── Initialise ── */
    goTo(0);          /* Set slide 0 as active on load */
    startAutoSlide(); /* Begin auto-sliding */
  }

  /* Run after DOM is ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCarousel);
  } else {
    initCarousel();
  }

})();
