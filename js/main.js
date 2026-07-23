// Site script (classic, non-module)
document.addEventListener('DOMContentLoaded', function () {
  /* ---------- Global Nav: Scroll-aware background ---------- */
  var nav = document.getElementById('mainNav');
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle('scrolled', window.scrollY > 50);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Responsive Menu Trigger ---------- */
  var trigger = document.querySelector('.nav-menu-trigger');
  var navLinks = document.getElementById('navLinks');
  if (trigger && navLinks) {
    trigger.addEventListener('click', function () {
      var expanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!expanded));
      navLinks.classList.toggle('open');
    });

    // Close menu when a link is clicked
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        trigger.setAttribute('aria-expanded', 'false');
        navLinks.classList.remove('open');
      });
    });
  }

  /* ---------- Active link detection ---------- */
  var currentPath = window.location.pathname.split('/').pop() || 'index.html';
  var navItems = document.querySelectorAll('.nav-links a');
  navItems.forEach(function (item) {
    var href = item.getAttribute('href');
    item.classList.toggle('active', href === currentPath);
  });
});
