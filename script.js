/* ==========================================================================
   CHLOE AND LOUIS BEAUTY — Interactive Vanilla JavaScript
   ========================================================================== */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const siteHeader = document.getElementById('site-header');
const scrollProgress = document.getElementById('scroll-progress');
const floatingConcierge = document.getElementById('floating-concierge');
const heroSection = document.getElementById('home');

/* --------------------------------------------------------------------------
   1. STICKY HEADER, SCROLL PROGRESS & ACTIVE NAV SECTION
   -------------------------------------------------------------------------- */
const navLinks = Array.from(document.querySelectorAll('.main-nav .nav-link'));
const navSections = navLinks.map((link) => document.getElementById(link.hash.slice(1)));

function updateScrollUI() {
  const scrollY = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

  if (scrollProgress && maxScroll > 0) {
    scrollProgress.style.width = `${Math.min((scrollY / maxScroll) * 100, 100)}%`;
  }

  if (siteHeader) {
    siteHeader.classList.toggle('is-scrolled', scrollY > 36);
  }

  if (floatingConcierge && heroSection) {
    const pastHero = heroSection.getBoundingClientRect().bottom < 120;
    floatingConcierge.classList.toggle('is-visible', pastHero);
  }

  const headerBottom = siteHeader ? siteHeader.getBoundingClientRect().bottom : 80;
  const currentSection = navSections.find((section) => {
    if (!section) return false;
    const bounds = section.getBoundingClientRect();
    return bounds.top <= headerBottom + 28 && bounds.bottom > headerBottom + 28;
  });

  navLinks.forEach((link) => {
    if (link.hash === `#${currentSection?.id}`) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

updateScrollUI();
window.addEventListener('scroll', updateScrollUI, { passive: true });
window.addEventListener('resize', updateScrollUI);

/* --------------------------------------------------------------------------
   2. MOBILE NAVIGATION DRAWER (<dialog>)
   -------------------------------------------------------------------------- */
const menuButton = document.getElementById('hamburger-btn');
const drawer = document.getElementById('mobile-drawer');
const compactNav = window.matchMedia('(max-width: 67.5rem)');

menuButton.addEventListener('click', () => {
  drawer.showModal();
  menuButton.setAttribute('aria-expanded', 'true');
});

drawer.addEventListener('close', () => {
  menuButton.setAttribute('aria-expanded', 'false');
});

document.getElementById('drawer-close-btn').addEventListener('click', () => drawer.close());
drawer.querySelectorAll('.mobile-nav-link').forEach((link) => {
  link.addEventListener('click', () => drawer.close());
});
compactNav.addEventListener('change', (event) => {
  if (!event.matches && drawer.open) drawer.close();
});

/* --------------------------------------------------------------------------
   3. PRICE LIST ACCORDION, FILTER PILLS & CLICK-TO-SELECT TREATMENT
   -------------------------------------------------------------------------- */
const priceGrid = document.getElementById('price-grid');
const priceCards = Array.from(document.querySelectorAll('.price-card[data-category]'));
const priceSecondary = document.querySelector('.price-secondary');
const priceFilterButtons = Array.from(document.querySelectorAll('[data-price-filter]'));
const priceDetails = Array.from(document.querySelectorAll('.price-details'));
const compactPrices = window.matchMedia('(max-width: 42.5rem)');

function openLinkedPrices() {
  const target = document.getElementById(window.location.hash.slice(1));
  const details = target?.querySelector('.price-details');
  if (details) details.open = true;
}

function setPriceLayout() {
  priceDetails.forEach((details, index) => {
    details.open = !compactPrices.matches || index === 0;
  });
  openLinkedPrices();
}

function applyPriceFilter(category) {
  priceFilterButtons.forEach((btn) => {
    const active = btn.dataset.priceFilter === category;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  const isFiltered = category !== 'all';
  if (priceGrid) priceGrid.classList.toggle('is-filtered', isFiltered);

  priceCards.forEach((card) => {
    const matches = !isFiltered || card.dataset.category === category;
    card.hidden = !matches;
    if (matches) {
      card.classList.remove('filter-pop');
      void card.offsetWidth;
      card.classList.add('filter-pop');
      if (isFiltered) {
        const details = card.querySelector('.price-details');
        if (details) details.open = true;
      }
    }
  });

  if (priceSecondary) {
    const anySecondaryVisible = Array.from(priceSecondary.querySelectorAll('.price-card')).some((c) => !c.hidden);
    priceSecondary.hidden = !anySecondaryVisible;
  }
}

priceFilterButtons.forEach((btn) => {
  btn.addEventListener('click', () => applyPriceFilter(btn.dataset.priceFilter));
});

setPriceLayout();
compactPrices.addEventListener('change', setPriceLayout);
window.addEventListener('hashchange', openLinkedPrices);

document.querySelectorAll('[data-price-target]').forEach((link) => {
  link.addEventListener('click', () => {
    applyPriceFilter('all');
    const card = document.getElementById(link.dataset.priceTarget);
    if (card) card.querySelector('.price-details').open = true;
  });
});

/* Luxury Toast Helper */
let toastEl = null;
let toastTimer = null;

function showLuxuryToast(message) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'luxury-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = `✦ ${message}`;
  toastEl.classList.add('is-shown');
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('is-shown'), 3200);
}

/* Click any price row to pre-fill Booking Form */
const treatmentSelect = document.getElementById('treatment-select');
const messageField = document.getElementById('client-message');

document.querySelectorAll('.price-row').forEach((row) => {
  row.title = 'Click to select this treatment in the booking form';
  row.addEventListener('click', () => {
    const nameText = row.querySelector('.item-name')?.textContent.trim() || '';
    const priceText = row.querySelector('.item-price')?.textContent.trim() || '';
    const options = Array.from(treatmentSelect.options);
    const needle = nameText.toLowerCase().split('–')[0].trim();

    const matched = options.find((opt) => opt.value && opt.value.toLowerCase().includes(needle));
    if (matched) {
      treatmentSelect.value = matched.value;
      treatmentSelect.removeAttribute('aria-invalid');
    } else if (messageField) {
      messageField.value = `Interested in: ${nameText} (${priceText})`;
    }

    showLuxuryToast(`Selected: ${nameText} (${priceText})`);
    document.getElementById('contact')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });
});

document.getElementById('book-biab-btn').addEventListener('click', () => {
  treatmentSelect.value = 'BIAB Overlay (£45 Full Set / £38 Refill)';
  treatmentSelect.removeAttribute('aria-invalid');
});

/* --------------------------------------------------------------------------
   4. GALLERY FILTER PILLS & LIGHTBOX (<dialog>)
   -------------------------------------------------------------------------- */
const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
const galleryFilterButtons = Array.from(document.querySelectorAll('[data-gallery-filter]'));
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightbox-img');
const lightboxStatus = document.getElementById('lightbox-status');
const lightboxCaption = document.getElementById('lightbox-caption');
let currentPhoto = 0;

function getVisibleGalleryItems() {
  return galleryItems.filter((item) => !item.hidden);
}

galleryFilterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.galleryFilter;
    galleryFilterButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });

    galleryItems.forEach((item, idx) => {
      const isHidden = filter !== 'all' && item.dataset.galleryCat !== filter;
      item.hidden = isHidden;
      if (!isHidden) {
        item.classList.remove('filter-pop');
        void item.offsetWidth;
        item.style.animationDelay = `${(idx % 4) * 55}ms`;
        item.classList.add('filter-pop');
      }
    });
  });
});

function showPhoto(index) {
  const visibleItems = getVisibleGalleryItems();
  if (!visibleItems.length) return;

  currentPhoto = (index + visibleItems.length) % visibleItems.length;
  const item = visibleItems[currentPhoto];

  lightboxImage.hidden = true;
  lightboxStatus.hidden = false;
  lightboxStatus.textContent = 'Loading photo…';
  lightboxImage.alt = item.querySelector('img').alt;
  lightboxImage.src = item.dataset.src;
  lightboxCaption.textContent = item.dataset.caption;
}

lightboxImage.addEventListener('load', () => {
  lightboxImage.hidden = false;
  lightboxStatus.hidden = true;
});

lightboxImage.addEventListener('error', () => {
  lightboxStatus.textContent = 'Image unavailable. Use the arrows to view another photo.';
});

galleryItems.forEach((item) => {
  item.addEventListener('click', () => {
    const visibleItems = getVisibleGalleryItems();
    const index = visibleItems.indexOf(item);
    showPhoto(index >= 0 ? index : 0);
    lightbox.showModal();
  });
});

document.getElementById('lightbox-close').addEventListener('click', () => lightbox.close());
document.getElementById('lightbox-prev').addEventListener('click', () => showPhoto(currentPhoto - 1));
document.getElementById('lightbox-next').addEventListener('click', () => showPhoto(currentPhoto + 1));

[drawer, lightbox].forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});

lightbox.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') showPhoto(currentPhoto - 1);
  if (event.key === 'ArrowRight') showPhoto(currentPhoto + 1);
});

/* --------------------------------------------------------------------------
   5. TESTIMONIAL SLIDER (Autoplay 4.2s, Directional Glide, Progress Dot & Swipe)
   -------------------------------------------------------------------------- */
const testimonialSlider = document.getElementById('testimonial-slider');
const slides = Array.from(document.querySelectorAll('.testimonial-slide'));
const reviewButtons = Array.from(document.querySelectorAll('.slider-dot'));
const REVIEW_DURATION = 4200;
let currentReview = 0;
let reviewTimer = null;

function showReview(index) {
  const prevIndex = currentReview;
  currentReview = (index + slides.length) % slides.length;

  slides.forEach((slide, position) => {
    slide.classList.toggle('is-active', position === currentReview);
    slide.classList.toggle('is-prev', position === prevIndex && prevIndex !== currentReview);
  });

  reviewButtons.forEach((button, position) => {
    const isActive = position === currentReview;
    button.classList.remove('is-active');
    button.setAttribute('aria-pressed', String(isActive));
    if (isActive) {
      // Restart progress bar animation cleanly
      void button.offsetWidth;
      button.classList.add('is-active');
    }
  });
}

function startReviewAutoplay() {
  if (prefersReducedMotion || slides.length < 2) return;
  stopReviewAutoplay();
  if (testimonialSlider) testimonialSlider.classList.remove('is-paused');
  reviewTimer = window.setInterval(() => showReview(currentReview + 1), REVIEW_DURATION);
}

function stopReviewAutoplay() {
  if (reviewTimer) {
    window.clearInterval(reviewTimer);
    reviewTimer = null;
  }
  if (testimonialSlider) testimonialSlider.classList.add('is-paused');
}

document.getElementById('slider-prev').addEventListener('click', () => {
  showReview(currentReview - 1);
  startReviewAutoplay();
});
document.getElementById('slider-next').addEventListener('click', () => {
  showReview(currentReview + 1);
  startReviewAutoplay();
});
reviewButtons.forEach((button, index) => {
  button.addEventListener('click', () => {
    showReview(index);
    startReviewAutoplay();
  });
});

if (testimonialSlider) {
  testimonialSlider.addEventListener('mouseenter', stopReviewAutoplay);
  testimonialSlider.addEventListener('mouseleave', startReviewAutoplay);
  testimonialSlider.addEventListener('focusin', stopReviewAutoplay);
  testimonialSlider.addEventListener('focusout', startReviewAutoplay);

  // Touch swipe support for mobile
  let touchStartX = 0;
  testimonialSlider.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  testimonialSlider.addEventListener('touchend', (e) => {
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) > 40) {
      showReview(deltaX < 0 ? currentReview + 1 : currentReview - 1);
      startReviewAutoplay();
    }
  }, { passive: true });
}
startReviewAutoplay();

/* --------------------------------------------------------------------------
   6. OPENING HOURS — HIGHLIGHT TODAY (UK TIME)
   -------------------------------------------------------------------------- */
const businessTimeZone = 'Europe/London';
const now = new Date();
const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: businessTimeZone }).format(now);
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const todayRow = document.querySelector(`.hours-list li[data-day="${days.indexOf(weekday)}"]`);
if (todayRow) {
  todayRow.classList.add('is-today');
  todayRow.setAttribute('aria-current', 'date');
}

/* --------------------------------------------------------------------------
   7. PLAN YOUR APPOINTMENT FORM
   -------------------------------------------------------------------------- */
const bookingForm = document.getElementById('booking-form');
const bookingError = document.getElementById('form-error');
const bookingReview = document.getElementById('booking-confirmation');
const bookingSummary = document.getElementById('confirmation-summary');
const preferredDate = document.getElementById('preferred-date');
const requiredFields = Array.from(bookingForm.querySelectorAll('[required]'));
const dateParts = new Intl.DateTimeFormat('en-GB', {
  year: 'numeric', month: '2-digit', day: '2-digit', timeZone: businessTimeZone
}).formatToParts(now);
const [year, month, day] = ['year', 'month', 'day'].map((part) => dateParts.find(({ type }) => type === part).value);
preferredDate.min = `${year}-${month}-${day}`;

bookingForm.addEventListener('input', (event) => {
  event.target.removeAttribute('aria-invalid');
  if (!bookingForm.querySelector('[aria-invalid]')) bookingError.hidden = true;
});

bookingForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const missingFields = requiredFields.filter((field) => !field.value.trim());
  const dateIsInvalid = !preferredDate.validity.valid;
  const invalidFields = dateIsInvalid ? [...missingFields, preferredDate] : missingFields;

  [...requiredFields, preferredDate].forEach((field) => {
    if (invalidFields.includes(field)) {
      field.setAttribute('aria-invalid', 'true');
    } else {
      field.removeAttribute('aria-invalid');
    }
  });

  if (invalidFields.length) {
    bookingError.hidden = false;
    bookingError.textContent = missingFields.length
      ? 'Please complete all required fields.'
      : 'Please choose today or a future date.';
    invalidFields[0].focus();
    return;
  }

  const details = new FormData(bookingForm);
  const date = details.get('date');
  const selectedDate = date
    ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' }).format(new Date(`${date}T12:00:00`))
    : '';
  const schedule = [selectedDate, details.get('time')].filter(Boolean).join(' at ');
  const notes = details.get('message').trim();

  bookingSummary.textContent = [
    `${details.get('name').trim()} · ${details.get('phone').trim()}`,
    `${details.get('treatment')} · ${details.get('location')}`,
    schedule,
    notes
  ].filter(Boolean).join('\n');

  bookingError.hidden = true;
  bookingForm.hidden = true;
  bookingReview.hidden = false;
  bookingReview.querySelector('h4').focus();
});

document.getElementById('edit-booking-btn').addEventListener('click', () => {
  bookingReview.hidden = true;
  bookingForm.hidden = false;
  bookingForm.elements.namedItem('name').focus();
});

/* --------------------------------------------------------------------------
   8. STAGGERED SCROLL REVEAL, TIMELINE DRAW, HERO PARALLAX & 3D TILT
   -------------------------------------------------------------------------- */
if ('IntersectionObserver' in window && !prefersReducedMotion) {
  const staggerContainers = [
    '.services-grid',
    '.gallery-grid',
    '.mobile-cards-grid',
    '.steps-timeline',
    '.why-grid',
    '.biab-options'
  ];

  staggerContainers.forEach((selector) => {
    document.querySelectorAll(selector).forEach((container) => {
      Array.from(container.children).forEach((child, idx) => {
        child.style.setProperty('--reveal-delay', `${Math.min(idx * 95, 380)}ms`);
      });
    });
  });

  const revealItems = document.querySelectorAll(
    '.section-header, .promise-card, .service-card, .price-card, .biab-content, .biab-media, .biab-option-card, .gallery-item, .mobile-card, .about-media, .about-content, .step-card, .why-card, .testimonial-slider, .direct-call-card, .hours-card, .booking-card, .cta-banner'
  );

  revealItems.forEach((el) => el.classList.add('reveal-ready'));

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
  );

  revealItems.forEach((el) => revealObserver.observe(el));

  const timelineEl = document.querySelector('.steps-timeline');
  if (timelineEl) {
    const lineObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            timelineEl.classList.add('is-line-visible');
            observer.unobserve(timelineEl);
          }
        });
      },
      { threshold: 0.25 }
    );
    lineObserver.observe(timelineEl);
  }
}

/* Subtle Hero Image Scroll Parallax */
const heroBgImg = document.querySelector('.hero-bg-img');
if (heroBgImg && !prefersReducedMotion) {
  let parallaxTick = false;
  window.addEventListener('scroll', () => {
    if (!parallaxTick) {
      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < window.innerHeight) {
          heroBgImg.style.transform = `translateY(${Math.min(y * 0.08, 36)}px)`;
        }
        parallaxTick = false;
      });
      parallaxTick = true;
    }
  }, { passive: true });
}

/* Desktop Fine-Pointer Micro-Interactions: Warm Glow, 3D Card Tilt & Magnetic Buttons */
if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.mobile-card, .biab-option-card, .why-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });

  document.querySelectorAll('.service-card, .gallery-item').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 4.5).toFixed(2)}deg) rotateY(${(x * 4.5).toFixed(2)}deg) translateY(-6px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });

  document.querySelectorAll('.btn-primary').forEach((btn) => {
    btn.addEventListener('pointermove', (event) => {
      const rect = btn.getBoundingClientRect();
      const dx = ((event.clientX - rect.left) / rect.width - 0.5) * 7;
      const dy = ((event.clientY - rect.top) / rect.height - 0.5) * 5;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });
}
