// Testimonial data
var testimonials = [
  {
    name: 'Elena Vasquez',
    text: 'The Northern Lights voyage changed my life. The guides were incredible, and every detail was thoughtfully planned from start to finish.',
    imageUrl: '',
    rating: 5
  },
  {
    name: 'James Okafor',
    text: 'We sailed through the Mediterranean in early autumn — warm seas, hidden coves, and a crew that felt like family. Already planning our next trip.',
    imageUrl: '',
    rating: 5
  },
  {
    name: 'Sofia Lindgren',
    text: 'From booking to debarking, everything ran smoothly. The attention to dietary needs and accessibility was above and beyond what I expected.',
    imageUrl: '',
    rating: 4
  }
];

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

// Render testimonial cards from data
function renderTestimonials() {
  var track = document.getElementById('carousel-track');
  var dotsContainer = document.getElementById('carousel-dots');
  if (!track || !dotsContainer) return;

  testimonials.forEach(function (t, i) {
    // Build star rating string
    var stars = '';
    for (var s = 0; s < t.rating; s++) {
      stars += '\u2605';
    }

    // Create slide card
    var slide = document.createElement('div');
    slide.className = 'carousel__slide';
    slide.setAttribute('role', 'tabpanel');
    slide.setAttribute('aria-label', 'Testimonial ' + (i + 1));
    slide.innerHTML =
      '<div class="testimonial-card glass">' +
        '<div class="testimonial-card__stars" aria-hidden="true">' + stars + '</div>' +
        '<blockquote class="testimonial-card__text">' + t.text + '</blockquote>' +
        '<footer class="testimonial-card__author">' +
          '<span class="testimonial-card__name">' + t.name + '</span>' +
        '</footer>' +
      '</div>';
    track.appendChild(slide);

    // Create dot indicator
    var dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel__dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
    dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    dotsContainer.appendChild(dot);
  });
}

// Carousel navigation
var currentSlide = 0;

function initCarousel() {
  renderTestimonials();
  var track = document.querySelector('.carousel__track');
  var dots = document.querySelectorAll('.carousel__dot');
  var prevBtn = document.getElementById('carousel-prev');
  var nextBtn = document.getElementById('carousel-next-btn');

  if (!track || (!prevBtn && !nextBtn)) return;

  var slides = track.querySelectorAll('.carousel__slide');
  var totalSlides = slides.length;
  if (totalSlides === 0) return;

  function updateCarousel() {
    track.style.transform = 'translateX(' + (-currentSlide * 100) + '%)';
    dots.forEach(function (dot, i) {
      dot.classList.toggle('active', i === currentSlide);
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
      updateCarousel();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      currentSlide = (currentSlide + 1) % totalSlides;
      updateCarousel();
    });
  }

  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () {
      currentSlide = i;
      updateCarousel();
    });
  });

  updateCarousel();
}

document.addEventListener('DOMContentLoaded', function () {
  observeScroll();
  initCarousel();
});
