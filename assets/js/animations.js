/* ============================================================
   animations.js — Scroll-Triggered Animations
   1. Scroll reveal (IntersectionObserver)
   2. Section title underline draw
   3. Stat number counter
   4. Typing effect on hero title
   5. Card micro-interactions
   6. Hero parallax
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     1. SCROLL REVEAL
  ---------------------------------------------------------- */
  function initScrollReveal() {

    const revealMap = [
      { selector: '.section-title',    type: ''        },
      { selector: '.contact__title',   type: ''        },
      { selector: '.about__image',     type: '--right' },
      { selector: '.about__text',      type: '--left'  },
      { selector: '.service-card',     type: ''        },
      { selector: '.project-card',     type: ''        },
      { selector: '.testimonial-card', type: ''        },
      { selector: '.contact__card',    type: ''        },
    ];

    revealMap.forEach(({ selector, type }) => {
      document.querySelectorAll(selector).forEach((el, i) => {
        el.classList.add('reveal' + type);
        if (i > 0) el.style.transitionDelay = `${i * 0.1}s`;
      });
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('[class*="reveal"]').forEach(el => observer.observe(el));
  }


  /* ----------------------------------------------------------
     2. SECTION TITLE UNDERLINE
  ---------------------------------------------------------- */
  function initTitleUnderlines() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    document.querySelectorAll('.section-title, .contact__title')
      .forEach(el => observer.observe(el));
  }


  /* ----------------------------------------------------------
     3. STAT NUMBER COUNTER
     Reads data-count attribute for the target value.
  ---------------------------------------------------------- */
  function initCounters() {
    const statNums = document.querySelectorAll('[data-count]');
    if (!statNums.length) return;

    function animateCounter(el) {
      const target   = parseInt(el.getAttribute('data-count'), 10);
      const duration = 1600;
      const start    = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased    = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target);
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      }
      requestAnimationFrame(tick);
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          /* Also trigger parent stat reveal */
          entry.target.closest('.about__stat')?.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    statNums.forEach(el => observer.observe(el));
  }


  /* ----------------------------------------------------------
     4. TYPING EFFECT ON HERO TITLE
  ---------------------------------------------------------- */
  function initTypingEffect() {
    const el = document.querySelector('.hero__title');
    if (!el) return;

    const fullText = el.textContent.trim();
    const speed    = 42;
    const delay    = 850;

    el.textContent = '';
    el.style.borderRight = '2px solid #00E5FF';
    el.style.animation   = 'blink 0.75s step-end infinite';
    el.style.display     = 'inline-block';

    let i = 0;
    function type() {
      if (i < fullText.length) {
        el.textContent += fullText[i++];
        setTimeout(type, speed);
      } else {
        setTimeout(() => {
          el.style.borderRight = 'none';
          el.style.animation   = 'none';
        }, 1000);
      }
    }
    setTimeout(type, delay);
  }


  /* ----------------------------------------------------------
     5. CARD MICRO-INTERACTIONS
     Service card heading nudges up on hover.
  ---------------------------------------------------------- */
  function initCardMicro() {
    document.querySelectorAll('.service-card').forEach(card => {
      const icon = card.querySelector('.service-card__icon');
      if (!icon) return;
      card.addEventListener('mouseenter', () => {
        icon.style.transform  = 'translateY(-5px) scale(1.08)';
        icon.style.transition = 'transform 320ms cubic-bezier(0.34,1.56,0.64,1)';
      });
      card.addEventListener('mouseleave', () => {
        icon.style.transform = 'translateY(0) scale(1)';
      });
    });
  }


  /* ----------------------------------------------------------
     6. HERO PARALLAX
     Background moves at 35% scroll speed for depth.
  ---------------------------------------------------------- */
  function initParallax() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    window.addEventListener('scroll', () => {
      if (window.scrollY < hero.offsetHeight) {
        hero.style.backgroundPositionY = `${window.scrollY * 0.35}px`;
      }
    }, { passive: true });
  }


  /* ----------------------------------------------------------
     INIT
  ---------------------------------------------------------- */
  function init() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('[class*="reveal"]').forEach(el => el.classList.add('visible'));
      return;
    }

    initScrollReveal();
    initTitleUnderlines();
    initCounters();
    initTypingEffect();
    initCardMicro();
    initParallax();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
