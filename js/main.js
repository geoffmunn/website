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

  /* ---------- Hero Parallax Starfield (Canvas) ---------- */
  (function () {
    var canvas = document.querySelector('.hero__starfield-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var heroSection = document.querySelector('.hero');
    if (!heroSection) return;

    var STAR_COUNT = 200;
    var stars = [];
    var animFrameId = null;
    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /** Resize canvas to match the hero section */
    function resize() {
      canvas.width = heroSection.offsetWidth;
      canvas.height = heroSection.offsetHeight;
    }

    /** Create star data with random positions and parallax layers */
    function initStars() {
      stars.length = 0;
      for (var i = 0; i < STAR_COUNT; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          radius: Math.random() * 1.5 + 0.5,
          opacity: Math.random() * 0.6 + 0.2,
          speed: Math.random() * 0.3 + 0.1 // parallax speed factor
        });
      }
    }

    /** Draw all stars with current scroll offset applied */
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var scrollY = window.scrollY;
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var offsetY = scrollY * s.speed;
        var drawY = ((s.y - offsetY) % canvas.height + canvas.height) % canvas.height;
        ctx.globalAlpha = s.opacity;
        ctx.fillStyle = '#F5F7FA';
        ctx.beginPath();
        ctx.arc(s.x, drawY, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    /** Animation loop — only redraw on scroll, not continuously */
    var ticking = false;
    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(function () {
          draw();
          ticking = false;
        });
        ticking = true;
      }
    }

    resize();
    initStars();
    draw();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () {
      resize();
      initStars();
      draw();
    });
  })();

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

  /* ---------- Destinations Page Logic ---------- */
  var DESTINATIONS = [
    {
      id: 'orbit-1',
      name: 'Low Earth Orbit',
      category: 'Orbit',
      pricePerNight: 5000,
      durationDays: 3,
      description: 'Experience weightlessness and see the sunrise 16 times a day aboard our orbital station.',
      imageURL: 'linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)'
    },
    {
      id: 'luna-1',
      name: 'Lunar Gateway',
      category: 'Luna',
      pricePerNight: 8000,
      durationDays: 7,
      description: 'Walk on the moon and stay in our luxury crater-side habitat with panoramic Earth views.',
      imageURL: 'linear-gradient(135deg, #2d2d44, #4a4a6a, #c0c0d0)'
    },
    {
      id: 'mars-1',
      name: 'Mars Colony Alpha',
      category: 'Mars',
      pricePerNight: 12000,
      durationDays: 30,
      description: 'Live among the red dunes in our pressurized domes with simulated Earth-like conditions.',
      imageURL: 'linear-gradient(135deg, #8b4513, #cd853f, #f4a460)'
    },
    {
      id: 'deep-1',
      name: 'Titan Explorer',
      category: 'DeepSpace',
      pricePerNight: 15000,
      durationDays: 60,
      description: 'Journey to Saturn\'s largest moon and explore methane lakes beneath an orange sky.',
      imageURL: 'linear-gradient(135deg, #1a0a2e, #4a2060, #8b5fbf)'
    },
    {
      id: 'orbit-2',
      name: 'Geostationary Lounge',
      category: 'Orbit',
      pricePerNight: 7500,
      durationDays: 5,
      description: 'Relax in a fixed-position orbital resort with uninterrupted views of your home continent.',
      imageURL: 'linear-gradient(135deg, #0a192f, #172a45, #303c55)'
    },
    {
      id: 'deep-2',
      name: 'Europa Sub-Surface',
      category: 'DeepSpace',
      pricePerNight: 14000,
      durationDays: 45,
      description: 'Dive beneath the ice crust of Jupiter\'s moon and discover alien ocean ecosystems.',
      imageURL: 'linear-gradient(135deg, #0a2e4a, #1a5276, #5dade2)'
    }
  ];

  // Only run on the destinations page
  var gridContainer = document.getElementById('grid-container');
  if (gridContainer) {
    var searchInput = document.getElementById('search-input');
    var priceRange = document.getElementById('price-range');
    var priceOutput = document.getElementById('price-output');
    var categoryCheckboxes = document.querySelectorAll('.category-filters input[type="checkbox"]');
    var detailModal = document.getElementById('detail-modal');

    /** Format a number as currency */
    function formatPrice(value) {
      return '$' + Number(value).toLocaleString();
    }

    /** Create a destination card element */
    function createCard(dest) {
      var card = document.createElement('article');
      card.className = 'dest-card glass-panel';
      card.setAttribute('data-id', dest.id);
      card.innerHTML =
        '<div class="dest-card__image" style="background: ' + dest.imageURL + '">' +
          '<span class="dest-card__badge">' + dest.category + '</span>' +
        '</div>' +
        '<div class="dest-card__body">' +
          '<h3>' + dest.name + '</h3>' +
          '<p>' + dest.description + '</p>' +
          '<div class="dest-card__meta">' +
            '<span>' + dest.durationDays + ' days</span>' +
            '<span class="dest-card__price">' + formatPrice(dest.pricePerNight) + '/night</span>' +
          '</div>' +
          '<button class="btn btn--primary dest-card__btn" data-detail-btn="' + dest.id + '">View Details</button>' +
        '</div>';
      return card;
    }

    /** Render empty-state message when no results match */
    function renderEmptyState() {
      var emptyDiv = document.createElement('div');
      emptyDiv.className = 'empty-results';
      emptyDiv.setAttribute('role', 'status');
      emptyDiv.innerHTML =
        '<div class="empty-results__icon" aria-hidden="true">&#9883;</div>' +
        '<h3>No Destinations Available</h3>' +
        '<p>Try adjusting your filters to find what you\'re looking for.</p>';
      gridContainer.appendChild(emptyDiv);
    }

    /** Internal model of currently selected categories */
    var selectedCategories = [];

    /**
     * updateFilterGrid — Rebuild the internal category model from the DOM,
     * toggle visual "active" classes on each category filter label, then
     * re-render the destinations grid.
     */
    function updateFilterGrid() {
      selectedCategories.length = 0;
      categoryCheckboxes.forEach(function (cb) {
        var label = cb.closest('label');
        if (cb.checked) {
          selectedCategories.push(cb.value);
          if (label) label.classList.add('active');
        } else {
          if (label) label.classList.remove('active');
        }
      });
      renderDestinations();
    }

    /** Main render pipeline: filter data, clear grid, render cards or empty state */
    function renderDestinations() {
      // Gather active filters
      var query = (searchInput.value || '').toLowerCase();
      var maxPrice = parseInt(priceRange.value, 10);
      var activeCategories = selectedCategories.slice();

      // Filter
      var filtered = DESTINATIONS.filter(function (dest) {
        var matchesCategory = activeCategories.indexOf(dest.category) !== -1;
        var matchesPrice = dest.pricePerNight <= maxPrice;
        var matchesSearch = !query ||
          dest.name.toLowerCase().indexOf(query) !== -1 ||
          dest.description.toLowerCase().indexOf(query) !== -1;
        return matchesCategory && matchesPrice && matchesSearch;
      });

      // Clear grid
      gridContainer.innerHTML = '';

      // Conditional check: render cards or empty state
      if (filtered.length === 0) {
        renderEmptyState();
        return;
      }

      filtered.forEach(function (dest) {
        gridContainer.appendChild(createCard(dest));
      });
    }

    /** Update price output display */
    function updatePriceDisplay() {
      priceOutput.value = formatPrice(priceRange.value);
    }

    /** Initialize the destinations page: pre-check all category filters, sync visual state, then render */
    function initDestinationsPage() {
      // Pre-select all checkboxes so the full list renders on load
      categoryCheckboxes.forEach(function (cb) {
        cb.checked = true;
        var label = cb.closest('label');
        if (label) label.classList.add('active');
      });
      updateFilterGrid();
      updatePriceDisplay();
    }

    // --- Event wiring ---

    // Search input
    searchInput.addEventListener('input', renderDestinations);

    // Price range slider
    priceRange.addEventListener('input', function () {
      updatePriceDisplay();
      renderDestinations();
    });

    // Category checkboxes — each toggle calls updateFilterGrid()
    categoryCheckboxes.forEach(function (cb) {
      cb.addEventListener('change', updateFilterGrid);
    });

    // Detail button clicks (event delegation on the grid)
    gridContainer.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-detail-btn]');
      if (!btn) return;
      var id = btn.getAttribute('data-detail-btn');
      openDetailModal(id);
    });

    /** Open the detail modal for a given destination ID */
    function openDetailModal(id) {
      var dest = null;
      for (var i = 0; i < DESTINATIONS.length; i++) {
        if (DESTINATIONS[i].id === id) { dest = DESTINATIONS[i]; break; }
      }
      if (!dest) return;

      document.getElementById('modal-title').textContent = dest.name;
      document.getElementById('modal-category').textContent = dest.category;
      document.getElementById('modal-description').textContent = dest.description;
      document.getElementById('modal-price').textContent = formatPrice(dest.pricePerNight);
      document.getElementById('modal-duration').textContent = dest.durationDays + ' days';
      document.getElementById('modal-header').style.background = dest.imageURL;

      // Select Voyage button saves to localStorage and routes
      var selectBtn = document.getElementById('modal-select-btn');
      selectBtn.setAttribute('href', 'booking.html?destination=' + encodeURIComponent(id));

      detailModal.showModal();
    }

    // Close modal: close button
    var modalCloseBtn = detailModal.querySelector('[data-close-modal]');
    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', function () {
        detailModal.close();
      });
    }

    // Close modal: click outside (on backdrop)
    detailModal.addEventListener('click', function (e) {
      var rect = detailModal.getBoundingClientRect();
      var clickedInside = (e.clientX >= rect.left && e.clientX <= rect.right &&
                          e.clientY >= rect.top  && e.clientY <= rect.bottom);
      if (!clickedInside) {
        detailModal.close();
      }
    });

    // Initial render via initDestinationsPage()
    initDestinationsPage();
  }

  /* ---------- Booking Wizard: Real-Time Validation UI ---------- */

  /**
   * updateValidationUI — Set custom validity messages inline next to each
   * field label WITHOUT calling reportValidity() (no submit prevention).
   * Called on every input/change event so feedback appears instantly.
   */
  function updateValidationUI() {
    // --- Space Passport: ^[A-Z]{2}-\d{6}$ ---
    var passport = document.getElementById('passport') || document.querySelector('[name="passport"]');
    if (passport) {
      var pv = passport.value.trim();
      var pErr = '';
      if (!pv) {
        pErr = 'Passport number is required.';
      } else if (!/^[A-Z]{2}-\d{6}$/.test(pv)) {
        pErr = 'Invalid format. Expected two uppercase letters, a dash, then six digits (e.g. UX-123456).';
      }
      passport.setCustomValidity(pErr);
      showInlineError(passport, pErr);
    }

    // --- Email ---
    var email = document.getElementById('email') || document.querySelector('[name="email"]');
    if (email) {
      var ev = email.value.trim();
      var eErr = '';
      if (!ev) {
        eErr = 'Email address is required.';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ev)) {
        eErr = 'Please enter a valid email address.';
      }
      email.setCustomValidity(eErr);
      showInlineError(email, eErr);
    }

    // --- First Name ---
    var firstName = document.getElementById('firstName') || document.querySelector('[name="firstName"]');
    if (firstName) {
      var fnv = firstName.value.trim();
      var fnErr = '';
      if (!fnv) {
        fnErr = 'First name is required.';
      } else if (fnv.length < 2) {
        fnErr = 'Must be at least 2 characters.';
      }
      firstName.setCustomValidity(fnErr);
      showInlineError(firstName, fnErr);
    }

    // --- Last Name ---
    var lastName = document.getElementById('lastName') || document.querySelector('[name="lastName"]');
    if (lastName) {
      var lnv = lastName.value.trim();
      var lnErr = '';
      if (!lnv) {
        lnErr = 'Last name is required.';
      } else if (lnv.length < 2) {
        lnErr = 'Must be at least 2 characters.';
      }
      lastName.setCustomValidity(lnErr);
      showInlineError(lastName, lnErr);
    }

    // --- Cabin Class (radio group) ---
    var cabinRadios = document.querySelectorAll('input[name="cabinClass"]');
    if (cabinRadios.length) {
      var checked = false;
      cabinRadios.forEach(function (r) { if (r.checked) checked = true; });
      var cErr = checked ? '' : 'Please select a cabin class.';
      cabinRadios.forEach(function (r) { r.setCustomValidity(cErr); });
      // Show inline error next to the first radio's label / fieldset legend
      showInlineError(cabinRadios[0], cErr);
    }

    // --- Passenger Count ---
    var paxCount = document.getElementById('passengerCount') || document.querySelector('[name="passengerCount"]');
    if (paxCount) {
      var pcVal = parseInt(paxCount.value, 10);
      var pcErr = '';
      if (isNaN(pcVal) || pcVal < 1) {
        pcErr = 'At least one passenger is required.';
      } else if (pcVal > 50) {
        pcErr = 'Maximum 50 passengers per booking.';
      }
      paxCount.setCustomValidity(pcErr);
      showInlineError(paxCount, pcErr);
    }
  }

  /**
   * showInlineError — Insert or update a <span class="field-error"> element
   * immediately after the input's associated <label>. If no label exists,
   * appends after the input itself. An empty message removes the span.
   */
  function showInlineError(input, message) {
    // Remove any existing inline error for this input
    var existing = input.parentElement.querySelector('.field-error[data-for="' + (input.id || input.name) + '"]');
    if (existing) existing.remove();

    if (!message) return; // valid — nothing to show

    var errSpan = document.createElement('span');
    errSpan.className = 'field-error';
    errSpan.setAttribute('data-for', input.id || input.name);
    errSpan.setAttribute('aria-live', 'polite');
    errSpan.textContent = message;

    // Try to insert after the associated <label>
    var label = document.querySelector('label[for="' + input.id + '"]');
    if (label && label.nextSibling) {
      label.parentNode.insertBefore(errSpan, label.nextSibling);
    } else if (label) {
      label.parentNode.appendChild(errSpan);
    } else {
      // No label found — append right after the input
      if (input.nextSibling) {
        input.parentNode.insertBefore(errSpan, input.nextSibling);
      } else {
        input.parentNode.appendChild(errSpan);
      }
    }
  }

  /* ---------- Bind real-time listeners on booking form fields ---------- */
  (function bindBookingListeners() {
    var form = document.querySelector('.booking-form form') || document.getElementById('bookingForm');
    if (!form) return; // not on the booking page

    // Select all relevant inputs by name/id
    var fieldIds = ['firstName', 'lastName', 'email', 'passport', 'passengerCount'];
    var fieldNames = ['firstName', 'lastName', 'email', 'passport', 'passengerCount', 'cabinClass'];

    fieldIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', updateValidationUI);
      el.addEventListener('change', updateValidationUI);
    });

    fieldNames.forEach(function (name) {
      var els = document.querySelectorAll('[name="' + name + '"]');
      els.forEach(function (el) {
        if (el.dataset.validationBound) return; // avoid double-binding
        el.dataset.validationBound = 'true';
        el.addEventListener('input', updateValidationUI);
        el.addEventListener('change', updateValidationUI);
      });
    });
  })();

  /* ---------- Booking Wizard: Step Navigation ---------- */

  /**
   * switchWizardStep — Show the target step, hide all others,
   * update the progress bar, and set data-current-step on the wizard root.
   *
   * @param {HTMLElement} wizardRoot  The #booking-wizard form element.
   * @param {number}      targetStep  1 | 2 | 3
   */
  function switchWizardStep(wizardRoot, targetStep) {
    // Clamp to valid range
    if (targetStep < 1 || targetStep > 3) return;

    // Update data-current-step on the wizard root
    wizardRoot.setAttribute('data-current-step', String(targetStep));

    // --- Toggle visibility of each wizard-step fieldset ---
    var steps = wizardRoot.querySelectorAll('.wizard-step');
    steps.forEach(function (step) {
      var stepNum = parseInt(step.getAttribute('data-step'), 10);
      if (stepNum === targetStep) {
        step.removeAttribute('hidden');
        step.classList.add('active');
      } else {
        step.setAttribute('hidden', '');
        step.classList.remove('active');
      }
    });

    // --- Sync progress bar indicators ---
    var progressBar = wizardRoot.querySelector('.progress-bar');
    if (!progressBar) return;
    var indicators = progressBar.querySelectorAll('.step');
    indicators.forEach(function (indicator) {
      var indStep = parseInt(indicator.getAttribute('data-step'), 10);
      if (indStep === targetStep) {
        indicator.classList.add('active');
      } else {
        indicator.classList.remove('active');
      }
    });

    // --- Update progress bar fill width / text ---
    var progressFill = progressBar.querySelector('.progress-fill');
    var progressLabel = progressBar.querySelector('.progress-label');
    if (progressFill) {
      var pct = Math.round((targetStep / 3) * 100);
      progressFill.style.width = pct + '%';
    }
    if (progressLabel) {
      progressLabel.textContent = 'Step ' + targetStep + ' of 3';
    }

    // --- Hide receipt container when navigating between steps ---
    var receiptContainer = document.getElementById('receipt-container');
    if (receiptContainer) {
      receiptContainer.setAttribute('hidden', '');
    }
  }

  /**
   * Attach Next / Back button listeners to the booking wizard.
   * Only runs when #booking-wizard exists in the DOM (i.e. on booking.html).
   */
  (function initWizardNavigation() {
    var wizardRoot = document.getElementById('booking-wizard');
    if (!wizardRoot) return; // not on the booking page

    // Wire every [data-next] button inside the wizard
    var nextButtons = wizardRoot.querySelectorAll('[data-next]');
    nextButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextStep = parseInt(btn.getAttribute('data-next'), 10);
        switchWizardStep(wizardRoot, nextStep);
      });
    });

    // Wire every [data-prev] button inside the wizard
    var backButtons = wizardRoot.querySelectorAll('[data-prev]');
    backButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var prevStep = parseInt(btn.getAttribute('data-prev'), 10);
        switchWizardStep(wizardRoot, prevStep);
      });
    });

    // Initialise: ensure step 1 is visible and progress bar reflects it
    switchWizardStep(wizardRoot, 1);
  })();

  /* ---------- Booking Wizard: validateField() ---------- */

  /**
   * Validate a single form field by ID using the HTML5 Constraint Validation API.
   * Returns true when the field passes, false otherwise.
   * Sets custom validity messages inline so the user sees feedback before submit.
   */
  window.validateField = function (fieldId) {
    var input = document.getElementById(fieldId);
    if (!input) return false;

    var value = input.value.trim();
    var error = '';

    // --- Space Passport: ^[A-Z]{2}-\d{6}$ ---
    if (input.classList.contains('passport-input') || input.name === 'passport') {
      var passportRe = /^[A-Z]{2}-\d{6}$/;
      if (!value) {
        error = 'Passport number is required.';
      } else if (!passportRe.test(value)) {
        error = 'Invalid format. Expected two uppercase letters, a dash, then six digits (e.g. UX-123456).';
      }
    }

    // --- Email field ---
    else if (input.type === 'email' || input.name === 'email') {
      if (!value) {
        error = 'Email address is required.';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        error = 'Please enter a valid email address.';
      }
    }

    // --- Text fields (First Name / Last Name) ---
    else if (input.type === 'text' && (input.name === 'firstName' || input.name === 'lastName')) {
      if (!value) {
        error = 'This field is required.';
      } else if (value.length < 2) {
        error = 'Must be at least 2 characters.';
      }
    }

    // --- Radio groups (Cabin Class — Step 1) ---
    else if (input.type === 'radio') {
      var group = document.querySelectorAll('input[name="' + input.name + '"]');
      var checked = false;
      group.forEach(function (r) { if (r.checked) checked = true; });
      // If none in the group are checked, flag it
      if (!checked) {
        error = 'Please select a cabin class.';
      }
    }

    input.setCustomValidity(error);
    input.reportValidity();
    return error === '';
  };
});
