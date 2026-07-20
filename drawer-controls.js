/**
 * AETHERIA — Mobile Drawer Controls
 *
 * Handles hamburger toggle logic for the responsive navigation drawer:
 *  - Toggles aria-expanded on the hamburger button
 *  - Opens/closes the slide-out drawer panel
 *  - Shows/hides the overlay backdrop
 *  - Closes on link click, Escape key, or overlay tap
 */

(function () {
  'use strict';

  // ── DOM References ────────────────────────────────────────────────

  const hamburger = document.querySelector('.navbar__hamburger');
  const navLinks = document.querySelector('.navbar__links');
  const overlay = document.querySelector('.navbar__overlay');

  // Guard: nothing to do if elements are missing
  if (!hamburger || !navLinks) return;

  // ── Open / Close Helpers ─────────────────────────────────────────

  function openDrawer() {
    hamburger.setAttribute('aria-expanded', 'true');
    navLinks.classList.add('open');
    if (overlay) {
      overlay.style.display = 'block';
      // Force reflow so the opacity transition fires
      requestAnimationFrame(function () {
        overlay.classList.add('visible');
      });
    }
    // Prevent body scroll while drawer is open
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    hamburger.setAttribute('aria-expanded', 'false');
    navLinks.classList.remove('open');
    if (overlay) {
      overlay.classList.remove('visible');
      // Wait for transition to finish before hiding
      setTimeout(function () {
        overlay.style.display = 'none';
      }, 300);
    }
    document.body.style.overflow = '';
  }

  // ── Toggle on Hamburger Click ────────────────────────────────────

  hamburger.addEventListener('click', function () {
    var isOpen = hamburger.getAttribute('aria-expanded') === 'true';

    if (isOpen) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  // ── Close When a Nav Link Is Tapped ──────────────────────────────

  if (navLinks) {
    navLinks.addEventListener('click', function () {
      closeDrawer();
    });
  }

  // ── Close on Overlay Tap ─────────────────────────────────────────

  if (overlay) {
    overlay.addEventListener('click', function () {
      closeDrawer();
    });
  }

  // ── Close on Escape Key ──────────────────────────────────────────

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && hamburger.getAttribute('aria-expanded') === 'true') {
      closeDrawer();
      hamburger.focus();
    }
  });

  // ── Close Drawer on Resize Past Breakpoint ───────────────────────

  var mql = window.matchMedia('(min-width: 768px)');
  mql.addEventListener('change', function (e) {
    if (e.matches) {
      // Past breakpoint — ensure drawer is closed and overlay hidden
      hamburger.setAttribute('aria-expanded', 'false');
      navLinks.classList.remove('open');
      if (overlay) {
        overlay.classList.remove('visible');
        overlay.style.display = 'none';
      }
      document.body.style.overflow = '';
    }
  });
})();
