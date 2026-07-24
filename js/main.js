// observeScroll() — detect the viewport's active section and reflect it on the navbar
function observeScroll() {
  var sections = document.querySelectorAll('main > section[id], main > header[id]');
  var navItems = document.querySelectorAll('.nav__item');
  if (!sections.length || !navItems.length) return;

  var threshold = 150;

  window.addEventListener('scroll', function () {
    var scrollY = window.scrollY || window.pageYOffset;
    var activeId = '';

    for (var i = sections.length - 1; i >= 0; i--) {
      var section = sections[i];
      var top = section.getBoundingClientRect().top + window.pageYOffset;
      if (scrollY + threshold >= top) {
        activeId = section.id;
        break;
      }
    }

    navItems.forEach(function (item, idx) {
      var link = item.querySelector('.nav__link');
      if (!link) return;
      var href = link.getAttribute('href');
      var matches = false;

      // Match by section id appearing in the href, or by index when on the home page
      if (href.indexOf('#' + activeId) !== -1) {
        matches = true;
      } else if (idx === 0 && (activeId === 'hero' || activeId === '')) {
        matches = true;
      }

      if (matches) {
        item.setAttribute('data-active', '');
      } else {
        item.removeAttribute('data-active');
      }
    });
  }, { passive: true });
}

document.addEventListener('DOMContentLoaded', function () {
  observeScroll();
});
