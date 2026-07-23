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

  /* ---------- Hero Parallax Starfield ---------- */
  var stars = document.querySelectorAll('.hero__star');
  if (stars.length) {
    var heroSection = document.querySelector('.hero');
    var onScrollParallax = function () {
      if (!heroSection) return;
      var rect = heroSection.getBoundingClientRect();
      if (rect.bottom < 0) return; // skip when scrolled past
      requestAnimationFrame(function () {
        var scrollY = window.scrollY;
        stars.forEach(function (star) {
          var speed = parseFloat(star.style.getPropertyValue('--speed')) || 0.3;
          star.style.transform = 'translateY(' + (scrollY * speed) + 'px)';
        });
      });
    };
    // Assign staggered speeds
    var speeds = [0.15, 0.25, 0.35, 0.2, 0.3];
    stars.forEach(function (star, i) {
      star.style.setProperty('--speed', speeds[i] || 0.2);
    });
    onScrollParallax();
    window.addEventListener('scroll', onScrollParallax, { passive: true });
  }

  /* ---------- Dynamic Counters (Intersection Observer) ---------- */
  var counterNumbers = document.querySelectorAll('.counter-card__number[data-target]');
  if (counterNumbers.length) {
    var countersAnimated = false;
    var animateCounters = function () {
      if (countersAnimated) return;
      countersAnimated = true;
      counterNumbers.forEach(function (el) {
        var target = parseFloat(el.getAttribute('data-target'));
        var isDecimal = target % 1 !== 0;
        var duration = 2000; // exactly 2 seconds
        var steps = 60;
        var increment = target / steps;
        var current = 0;
        var stepTime = duration / steps;
        var timer = setInterval(function () {
          current += increment;
          if (current >= target) {
            current = target;
            clearInterval(timer);
          }
          el.textContent = isDecimal ? current.toFixed(1) : Math.floor(current).toLocaleString();
        }, stepTime);
      });
    };
    var metricsSection = document.getElementById('metrics');
    if (metricsSection) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounters();
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.3 });
      observer.observe(metricsSection);
    }
  }

  /* ---------- Testimonial Carousel ---------- */
  var slides = document.querySelectorAll('.carousel__slide');
  var dots = document.querySelectorAll('.carousel__dot');
  var prevBtn = document.querySelector('.carousel__prev');
  var nextBtn = document.querySelector('.carousel__next');
  if (slides.length && dots.length) {
    var currentIndex = 0;

    var goToSlide = function (index) {
      slides[currentIndex].classList.remove('active');
      dots[currentIndex].classList.remove('active');
      dots[currentIndex].setAttribute('aria-selected', 'false');
      currentIndex = (index + slides.length) % slides.length;
      slides[currentIndex].classList.add('active');
      dots[currentIndex].classList.add('active');
      dots[currentIndex].setAttribute('aria-selected', 'true');
    };

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goToSlide(currentIndex - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goToSlide(currentIndex + 1);
      });
    }
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        goToSlide(i);
      });
    });
  }
});
