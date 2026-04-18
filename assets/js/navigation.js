/* ============================================================
   navigation.js — Navbar Behaviour
   Handles:
   1. Sticky header shadow on scroll
   2. Hamburger mobile menu toggle
   3. Active nav link highlighting on scroll
   4. Close mobile menu when a link is clicked
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     ELEMENT REFERENCES
     We grab every DOM element we need once at the top.
     This is faster than querying the DOM repeatedly.
  ---------------------------------------------------------- */
  const header      = document.querySelector('.site-header');
  const navLinks    = document.querySelectorAll('.navbar__links li a');
  const sections    = document.querySelectorAll('main section[id]');

  /* ----------------------------------------------------------
     1. STICKY HEADER
     When the user scrolls more than 20px, we add the
     .scrolled class to the header. CSS uses this class
     to deepen the background and add a shadow.
  ---------------------------------------------------------- */
  function handleHeaderScroll() {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  /* ----------------------------------------------------------
     2. HAMBURGER MOBILE MENU
     We build the hamburger button and mobile menu
     dynamically so navigation.js is fully self-contained.
     This means the HTML stays clean — no extra markup needed.
  ---------------------------------------------------------- */
  function buildMobileMenu() {
    const navbar = document.querySelector('.navbar');

    /* --- Create hamburger button --- */
    const hamburger = document.createElement('button');
    hamburger.classList.add('hamburger');
    hamburger.setAttribute('aria-label', 'Toggle navigation menu');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.innerHTML = `
      <span class="hamburger__bar"></span>
      <span class="hamburger__bar"></span>
      <span class="hamburger__bar"></span>
    `;

    /* Hamburger button styles injected via JS
       so they only exist when JS is available */
    const style = document.createElement('style');
    style.textContent = `
      .hamburger {
        display: none;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        gap: 5px;
        width: 40px;
        height: 40px;
        padding: 8px;
        border-radius: 6px;
        cursor: pointer;
        background: transparent;
        border: 1px solid rgba(67,97,238,0.3);
        transition: background 250ms ease, border-color 250ms ease;
        z-index: 1001;
      }
      .hamburger:hover {
        background: rgba(67,97,238,0.1);
        border-color: rgba(0,229,255,0.4);
      }
      .hamburger__bar {
        display: block;
        width: 22px;
        height: 2px;
        background: #E2E8F0;
        border-radius: 9999px;
        transition: transform 300ms ease, opacity 300ms ease;
      }
      /* X shape when open */
      .hamburger.open .hamburger__bar:nth-child(1) {
        transform: translateY(7px) rotate(45deg);
      }
      .hamburger.open .hamburger__bar:nth-child(2) {
        opacity: 0;
        transform: scaleX(0);
      }
      .hamburger.open .hamburger__bar:nth-child(3) {
        transform: translateY(-7px) rotate(-45deg);
      }

      /* Mobile drawer */
      .mobile-nav {
        display: none;
        position: fixed;
        top: var(--nav-height, 64px);
        left: 0; right: 0;
        background: rgba(6, 9, 26, 0.98);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border-bottom: 1px solid rgba(58,12,163,0.45);
        padding: 1.25rem 1.5rem 1.75rem;
        transform: translateY(-8px);
        opacity: 0;
        pointer-events: none;
        transition: transform 280ms ease, opacity 280ms ease;
        z-index: 999;
      }
      .mobile-nav.open {
        transform: translateY(0);
        opacity: 1;
        pointer-events: all;
      }
      .mobile-nav__list {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        list-style: none;
        padding: 0; margin: 0;
      }
      .mobile-nav__link {
        display: block;
        font-family: 'Montserrat', sans-serif;
        font-size: 1rem;
        font-weight: 600;
        color: #94A3B8;
        padding: 0.75rem 1rem;
        border-radius: 8px;
        text-decoration: none;
        letter-spacing: 0.03em;
        transition: background 200ms ease, color 200ms ease;
      }
      .mobile-nav__link:hover,
      .mobile-nav__link.active {
        background: rgba(67,97,238,0.12);
        color: #00E5FF;
      }
      .mobile-nav__link--cta {
        background: #25D366 !important;
        color: #fff !important;
        text-align: center;
        margin-top: 0.5rem;
        font-weight: 700;
        border-radius: 9999px;
      }
      .mobile-nav__link--cta:hover {
        background: #1EAF55 !important;
      }

      /* Only show hamburger on mobile */
      @media (max-width: 768px) {
        .hamburger { display: flex; }
        .mobile-nav { display: block; }
      }
    `;
    document.head.appendChild(style);

    /* --- Create mobile nav drawer --- */
    const mobileNav = document.createElement('nav');
    mobileNav.classList.add('mobile-nav');
    mobileNav.setAttribute('aria-label', 'Mobile navigation');
    mobileNav.setAttribute('aria-hidden', 'true');

    /* Build link list from existing desktop nav links */
    const linkData = [
      { href: '#about',        label: 'About'      },
      { href: '#services',     label: 'Services'   },
      { href: '#portfolio',    label: 'Portfolio'  },
      { href: '#design-work',  label: 'Design'     },
      { href: '#testimonials', label: 'Testimonials'},
      { href: '#contact',      label: 'Contact',    cta: true },
    ];

    const ul = document.createElement('ul');
    ul.classList.add('mobile-nav__list');

    linkData.forEach(item => {
      const li = document.createElement('li');
      const a  = document.createElement('a');
      a.href = item.href;
      a.textContent = item.label;
      a.classList.add('mobile-nav__link');
      if (item.cta) a.classList.add('mobile-nav__link--cta');
      li.appendChild(a);
      ul.appendChild(li);
    });

    mobileNav.appendChild(ul);

    /* Inject into DOM */
    navbar.appendChild(hamburger);
    header.insertAdjacentElement('afterend', mobileNav);

    /* --- Toggle open/close --- */
    function toggleMenu() {
      const isOpen = hamburger.classList.toggle('open');
      mobileNav.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
      mobileNav.setAttribute('aria-hidden', !isOpen);

      /* Prevent body scroll when menu is open */
      document.body.style.overflow = isOpen ? 'hidden' : '';
    }

    hamburger.addEventListener('click', toggleMenu);

    /* Close menu when any mobile link is clicked */
    mobileNav.querySelectorAll('.mobile-nav__link').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileNav.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      });
    });

    /* Close menu when clicking outside */
    document.addEventListener('click', (e) => {
      if (
        mobileNav.classList.contains('open') &&
        !mobileNav.contains(e.target) &&
        !hamburger.contains(e.target)
      ) {
        hamburger.classList.remove('open');
        mobileNav.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }
    });
  }

  /* ----------------------------------------------------------
     3. ACTIVE NAV LINK HIGHLIGHTING
     As the user scrolls, we detect which section is
     currently most visible and highlight the matching
     nav link by adding the .active class to it.
  ---------------------------------------------------------- */
  function highlightActiveLink() {
    /* How far from the top a section must be to be "active" */
    const scrollPosition = window.scrollY + window.innerHeight * 0.3;

    let currentSectionId = '';

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      if (scrollPosition >= sectionTop) {
        currentSectionId = section.getAttribute('id');
      }
    });

    /* Update desktop nav links */
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });

    /* Update mobile nav links too */
    document.querySelectorAll('.mobile-nav__link').forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });
  }

  /* ----------------------------------------------------------
     4. SCROLL EVENT — combines header + active link
     Using one scroll listener for performance.
  ---------------------------------------------------------- */
  function onScroll() {
    handleHeaderScroll();
    highlightActiveLink();
  }

  /* ----------------------------------------------------------
     INITIALISE
     Run once on page load, then listen for scroll.
  ---------------------------------------------------------- */
  function init() {
    buildMobileMenu();
    handleHeaderScroll();   /* Set correct state immediately */
    highlightActiveLink();  /* Set active link on page load  */

    window.addEventListener('scroll', onScroll, { passive: true });
    /* passive: true — tells browser we won't call preventDefault,
       allowing it to optimise scrolling performance */
  }

  /* Wait for DOM to be fully parsed before running */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init(); /* DOM already ready */
  }

})();
/* The entire file is wrapped in an IIFE (Immediately Invoked
   Function Expression) — this keeps all our variables private
   and prevents conflicts with other scripts. */
