/**
 * AETHERIA — Navigation Bar Module
 *
 * Handles:
 *  1. Scroll-reactive opacity (glassmorphism deepens after 50px)
 *  2. Active link detection via window.location.pathname
 *  3. Responsive hamburger toggle with aria attributes
 */

(function () {
  'use strict';

  // ── DOM References ────────────────────────────────────────────────

  const navbar = document.querySelector('.navbar');
  const hamburger = document.querySelector('.navbar__hamburger');
  const navLinks = document.querySelector('.navbar__links');
  const links = document.querySelectorAll('.navbar__link');

  if (!navbar) return; // Guard: nothing to do

  // ── 1. Scroll Detection — change opacity after 50px ──────────────

  let isScrolling = false;

  const onScroll = function () {
    if (!isScrolling) {
      window.requestAnimationFrame(function () {
        if (window.scrollY > 50) {
          navbar.classList.add('scrolled');
        } else {
          navbar.classList.remove('scrolled');
        }
        isScrolling = false;
      });
      isScrolling = true;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });

  // ── 2. Active State — detect current pathname ────────────────────

  function setActiveLink() {
    const currentPath = window.location.pathname;

    links.forEach(function (link) {
      const href = link.getAttribute('href');
      // Match root path ("/" or "") against the home link
      if (href === '/' || (currentPath === '/' && href === 'index.html') || href === currentPath) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  setActiveLink();

  // ── 3. Hamburger Toggle (mobile < 768px) ────────────────────────

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function () {
      const isOpen = hamburger.getAttribute('aria-expanded') === 'true';

      hamburger.setAttribute('aria-expanded', String(!isOpen));
      navLinks.classList.toggle('open');
    });

    // Close menu when a link is tapped
    navLinks.addEventListener('click', function () {
      hamburger.setAttribute('aria-expanded', 'false');
      navLinks.classList.remove('open');
    });

    // Close menu on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && hamburger.getAttribute('aria-expanded') === 'true') {
        hamburger.setAttribute('aria-expanded', 'false');
        navLinks.classList.remove('open');
        hamburger.focus();
      }
    });
  }
})();
