/* ============================================================
   analytics.js — Google Analytics 4 Custom Event Tracking
   Portfolio: Lingkong Kinge Etonge

   HOW TO ACTIVATE:
   1. Create a free GA4 account at: https://analytics.google.com
   2. Create a new Property → Web → get your Measurement ID (G-XXXXXXXXXX)
   3. Open index.html and replace G-XXXXXXXXXX in the <head> script
      with your real Measurement ID
   4. Deploy your site — data will appear in GA4 Realtime within minutes

   WHAT THIS FILE TRACKS:
   - All button clicks (WhatsApp, Contact, Projects, Social)
   - Outbound link clicks (LinkedIn, TikTok, WhatsApp)
   - Scroll depth (25%, 50%, 75%, 100%)
   - Section visibility (which sections visitors reach)
   - Design carousel slide views
   - Page view (automatic via gtag config)
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     SAFETY CHECK
     If gtag is not loaded (GA blocked by adblocker, or
     Measurement ID not set yet), we exit silently.
     The site works 100% normally without analytics.
  ---------------------------------------------------------- */
  function gaReady() {
    return typeof window.gtag === 'function';
  }

  /* ----------------------------------------------------------
     CORE TRACKING FUNCTION
     All events go through this one function.
     This keeps event naming consistent throughout.

     Parameters:
     - eventName : the GA4 event name e.g. "click"
     - category  : groups events e.g. "engagement", "outbound_link", "portfolio"
     - label     : specific name e.g. "Hero WhatsApp Button"
     - extra     : optional additional data object
  ---------------------------------------------------------- */
  function track(eventName, category, label, extra) {
    if (!gaReady()) return; /* Exit silently if GA not loaded */

    window.gtag('event', eventName, {
      event_category: category,
      event_label:    label,
      /* Merge any extra properties (e.g. outbound URL, slide number) */
      ...extra
    });

    /* Development helper: logs events to browser console
       This helps you verify tracking during testing.
       Remove or comment out before final deployment if preferred. */
    console.log('[GA4]', eventName, '|', category, '|', label, extra || '');
  }


  /* ----------------------------------------------------------
     1. BUTTON CLICK TRACKING
     Tracks every important button and link on the page.
  ---------------------------------------------------------- */
  function initButtonTracking() {

    /* Map of CSS selectors → tracking labels
       Each entry: [selector, category, label] */
    const trackableElements = [

      /* ── Hero Section ── */
      ['a[href*="wa.me"].btn--whatsapp',         'engagement',    'Hero WhatsApp Button'       ],
      ['a[href="#portfolio"].btn--secondary',     'engagement',    'Hero View Projects Button'  ],

      /* ── Contact Section ── */
      ['.contact__card a[href*="wa.me"]',         'engagement',    'Contact WhatsApp Button'    ],
      ['a[href^="mailto:"].contact__card-link',   'engagement',    'Contact Email Link'         ],
      ['.contact__social-btn--li',                'outbound_link', 'Contact LinkedIn Button'    ],
      ['.contact__social-btn--tk',                'outbound_link', 'Contact TikTok Button'      ],

      /* ── Floating Social Dock ── */
      ['.floating-dock__btn--whatsapp',           'engagement',    'Dock WhatsApp Button'       ],
      ['.floating-dock__btn--linkedin',           'outbound_link', 'Dock LinkedIn Button'       ],
      ['.floating-dock__btn--tiktok',             'outbound_link', 'Dock TikTok Button'         ],
      ['.floating-dock__btn--email',              'engagement',    'Dock Email Button'          ],

      /* ── Portfolio Cards ── */
      ['.project-card:nth-child(1)',              'portfolio',     'Project Portfolio Website'  ],
      ['.project-card:nth-child(2)',              'portfolio',     'Project Digital Hub'        ],

      /* ── Back to Top ── */
      ['#back-to-top',                            'engagement',    'Back To Top Button'         ],
    ];

    trackableElements.forEach(([selector, category, label]) => {
      /* querySelectorAll returns all matching elements */
      document.querySelectorAll(selector).forEach(el => {

        el.addEventListener('click', () => {
          /* For outbound links, also capture the destination URL */
          const extra = {};
          if (category === 'outbound_link') {
            extra.outbound_url = el.getAttribute('href') || '';
          }
          track('click', category, label, extra);
        });

      });
    });
  }


  /* ----------------------------------------------------------
     2. NAVBAR LINK TRACKING
     Tracks which section a visitor navigates to via the nav.
  ---------------------------------------------------------- */
  function initNavTracking() {
    document.querySelectorAll('.navbar__links a, .mobile-nav__link').forEach(link => {
      link.addEventListener('click', () => {
        const href    = link.getAttribute('href') || '';
        const section = href.replace('#', '') || 'home';
        track('click', 'navigation', `Nav → ${section}`);
      });
    });
  }


  /* ----------------------------------------------------------
     3. SCROLL DEPTH TRACKING
     Fires once each when visitor reaches 25%, 50%, 75%, 100%.
     Uses IntersectionObserver on invisible markers placed at
     those percentages — very efficient, no scroll event needed.
  ---------------------------------------------------------- */
  function initScrollDepthTracking() {
    /* Milestones to track — fires once each, never repeats */
    const milestones = [25, 50, 75, 100];
    const fired      = new Set(); /* Tracks which % already sent */

    function checkScroll() {
      const scrollTop    = window.scrollY;
      const docHeight    = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPct    = Math.round((scrollTop / docHeight) * 100);

      milestones.forEach(milestone => {
        if (scrollPct >= milestone && !fired.has(milestone)) {
          fired.add(milestone);
          track('scroll_depth', 'engagement', `${milestone}%`, {
            scroll_percentage: milestone
          });
        }
      });

      /* Stop listening once 100% is reached — no more work needed */
      if (fired.size === milestones.length) {
        window.removeEventListener('scroll', checkScroll);
      }
    }

    window.addEventListener('scroll', checkScroll, { passive: true });
  }


  /* ----------------------------------------------------------
     4. SECTION VISIBILITY TRACKING
     Fires when each named section enters the viewport.
     Tells you which sections visitors actually reach.
  ---------------------------------------------------------- */
  function initSectionTracking() {
    /* Map section IDs to readable names */
    const sections = {
      'hero':         'Hero',
      'about':        'About',
      'services':     'Services',
      'portfolio':    'Portfolio',
      'design-work':  'Design Work',
      'testimonials': 'Testimonials',
      'contact':      'Contact',
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id   = entry.target.getAttribute('id');
            const name = sections[id] || id;
            track('section_view', 'engagement', `Section: ${name}`);
            /* Stop watching after first view — track each section once */
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold:  0.3,     /* 30% visible before counting as "viewed" */
        rootMargin: '0px'
      }
    );

    Object.keys(sections).forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }


  /* ----------------------------------------------------------
     5. DESIGN CAROUSEL SLIDE TRACKING
     Fires each time a carousel slide becomes active.
     Shows which designs visitors engage with most.
  ---------------------------------------------------------- */
  function initCarouselTracking() {
    const track_names = [
      'Slide 1 — Flyers & Event Posters',
      'Slide 2 — Social Media Graphics',
      'Slide 3 — Business Branding & Logos',
      'Slide 4 — AI-Generated Designs',
    ];

    /* Watch the carousel dots — when active dot changes, a slide changed */
    const dotsContainer = document.getElementById('carouselDots');
    if (!dotsContainer) return;

    /* MutationObserver watches for class changes on the dots */
    const mutObs = new MutationObserver(() => {
      const activeDot = dotsContainer.querySelector('.carousel__dot--active');
      if (!activeDot) return;

      const index = parseInt(activeDot.getAttribute('data-index'), 10);
      const label = track_names[index] || `Slide ${index + 1}`;

      track('carousel_view', 'engagement', label, {
        slide_index: index + 1
      });
    });

    mutObs.observe(dotsContainer, {
      subtree:   true,
      attributes: true,
      attributeFilter: ['class']  /* Only watch for class changes */
    });
  }


  /* ----------------------------------------------------------
     6. OUTBOUND LINK TRACKING (CATCH-ALL)
     Catches any external link not already tracked above.
     Ensures nothing slips through.
  ---------------------------------------------------------- */
  function initOutboundTracking() {
    document.querySelectorAll('a[target="_blank"]').forEach(link => {
      link.addEventListener('click', () => {
        const url = link.getAttribute('href') || '';

        /* Skip if already tracked by specific selectors above */
        if (
          url.includes('wa.me') ||
          url.includes('linkedin.com') ||
          url.includes('tiktok.com')
        ) return;

        track('click', 'outbound_link', `Outbound: ${url}`, {
          outbound_url: url
        });
      });
    });
  }


  /* ----------------------------------------------------------
     7. TIME ON PAGE
     Records how long visitor stays before leaving.
     Fires on page unload / tab close.
  ---------------------------------------------------------- */
  function initTimeTracking() {
    const startTime = Date.now();

    /* beforeunload fires when user closes tab or navigates away */
    window.addEventListener('beforeunload', () => {
      const seconds = Math.round((Date.now() - startTime) / 1000);
      const minutes = Math.floor(seconds / 60);
      const label   = minutes > 0
        ? `${minutes}m ${seconds % 60}s`
        : `${seconds}s`;

      /* Use sendBeacon for reliability on page close */
      if (gaReady()) {
        window.gtag('event', 'time_on_page', {
          event_category: 'engagement',
          event_label:    label,
          time_seconds:   seconds
        });
      }
    });
  }


  /* ----------------------------------------------------------
     INITIALISE ALL TRACKING
     Everything runs after DOM is fully loaded.
  ---------------------------------------------------------- */
  function init() {
    if (!gaReady()) {
      /* GA not loaded — likely blocked by adblocker.
         Site works normally, we just can't track. */
      console.log('[GA4] Analytics not available — tracking disabled.');
      return;
    }

    initButtonTracking();
    initNavTracking();
    initScrollDepthTracking();
    initSectionTracking();
    initCarouselTracking();
    initOutboundTracking();
    initTimeTracking();

    console.log('[GA4] Analytics initialised ✅');
  }

  /* Wait for DOM to be ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
