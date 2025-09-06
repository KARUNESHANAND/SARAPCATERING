// Basic UI interactions: mobile nav toggle, booking modal focus, flatpickr init, gallery filter, lightbox, simple form feedback

document.addEventListener('DOMContentLoaded', function() {
  // mobile nav toggle
  const mobileToggle = document.getElementById('mobileToggle');
  const mainNav = document.getElementById('mainNav');
  mobileToggle?.addEventListener('click', () => {
    mainNav.style.display = mainNav.style.display === 'block' ? 'none' : 'block';
  });

  // open booking from header or hero
  const openBooking = document.getElementById('openBooking');
  const bookNowHero = document.getElementById('bookNowHero');
  openBooking?.addEventListener('click', () => location.hash = '#booking');
  bookNowHero?.addEventListener('click', () => location.hash = '#booking');

  // year in footer
  document.getElementById('year').textContent = new Date().getFullYear();

  // init flatpickr on date input
  if (window.flatpickr) {
    flatpickr("#eventDate", {
      altInput: true,
      altFormat: "F j, Y",
      dateFormat: "Y-m-d",
      minDate: "today"
    });
  }

  // gallery filters
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      filterBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      const f = this.dataset.filter;
      galleryItems.forEach(item => {
        if (f === 'all' || item.dataset.category === f) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // lightbox for gallery
  const lightbox = document.getElementById('lightbox');
  const lbImage = document.getElementById('lightboxImage');
  const lbCaption = document.getElementById('lightboxCaption');
  const lbClose = document.getElementById('lightboxClose');

  document.querySelectorAll('.gallery-item img').forEach(img => {
    img.addEventListener('click', (e) => {
      lbImage.src = e.target.src;
      lbCaption.textContent = e.target.parentElement.querySelector('.caption')?.textContent || '';
      lightbox.style.display = 'flex';
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  lbClose?.addEventListener('click', () => {
    lightbox.style.display = 'none';
    lightbox.setAttribute('aria-hidden', 'true');
  });

  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      lightbox.style.display = 'none';
      lightbox.setAttribute('aria-hidden', 'true');
    }
  });

  // booking form submit handling (AJAX)
  const bookingForm = document.getElementById('bookingForm');
  const formMessage = document.getElementById('formMessage');

  if (bookingForm) {
    bookingForm.addEventListener('submit', function(e) {
      e.preventDefault();

      const formData = new FormData(bookingForm);
      formMessage.textContent = 'Sending...';

      fetch(bookingForm.action, {
        method: 'POST',
        body: formData
      })
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          formMessage.style.color = '#b4f59d';
          formMessage.textContent = 'Thanks! Your booking request has been sent. We will contact you soon.';
          bookingForm.reset();
        } else {
          formMessage.style.color = '#ffc1c1';
          formMessage.textContent = data.error || 'Oops — there was a problem. Try again later.';
        }
      })
      .catch(err => {
        formMessage.style.color = '#ffc1c1';
        formMessage.textContent = 'Network error. Please try again.';
        console.error(err);
      });
    });
  }
});


// Smooth scroll enhancement & mobile nav auto-close for anchor links
(function() {
  // header offset — match this with CSS --header-offset if you change it
  const HEADER_OFFSET = 90;

  // Smooth-scroll to element with offset
  function smoothScrollTo(targetEl) {
    const rect = targetEl.getBoundingClientRect();
    const top = window.pageYOffset + rect.top - HEADER_OFFSET;
    window.scrollTo({
      top: Math.max(top, 0),
      behavior: 'smooth'
    });
  }

  // Intercept same-page anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = anchor.getAttribute('href');

      // If it's just "#" or empty, do nothing special
      if (!href || href === '#') return;

      // If target exists on page, override native jump
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        smoothScrollTo(target);

        // If mobile nav is open, close it (keeps UX clean)
        const mainNav = document.getElementById('mainNav');
        if (mainNav && window.getComputedStyle(mainNav).display === 'block' && window.innerWidth <= 720) {
          mainNav.style.display = 'none';
        }
      }
    });
  });

  // Optional: keyboard-friendly focus after scroll (improves accessibility)
  function focusAfterScroll(target) {
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    // remove tabindex after a short delay (cleanup)
    window.setTimeout(() => target.removeAttribute('tabindex'), 1000);
  }

  // If you want to focus anchors after scroll for screen-reader users:
  // modify smoothScrollTo to call focusAfterScroll(target) after the scroll completes.
  // It's tricky to know when scroll finishes; a small timeout approximates it:
  // Example (uncomment to enable):
  //
  // const oldSmoothScrollTo = smoothScrollTo;
  // smoothScrollTo = function(targetEl) {
  //   oldSmoothScrollTo(targetEl);
  //   setTimeout(() => focusAfterScroll(targetEl), 600);
  // };

})();


// prefill booking package when clicking "Select" or "Book Now"
document.addEventListener('click', function(e){
  const btn = e.target.closest('[data-package]');
  if (!btn) return;

  const pkg = btn.dataset.package;
  // if booking form exists, focus and fill a hidden field or the message
  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    // put package name into the message textarea (prepend)
    const msg = bookingForm.querySelector('textarea[name="message"]');
    if (msg) {
      msg.value = `Package Interested: ${pkg}\n` + (msg.value || '');
      // bring into view & focus
      const target = document.getElementById('booking');
      if (target) {
        window.scrollTo({top: target.offsetTop - 80, behavior: 'smooth'});
      }
      msg.focus();
    }
  }
});



// ===== Map fallback and sizing helper =====
(function(){
  const mapBox = document.querySelector('.map-box');
  const canvas = document.getElementById('mapCanvas');
  const iframe = document.getElementById('mapIframe');

  function syncSize() {
    if (!mapBox) return;
    const h = mapBox.clientHeight + 'px';
    if (canvas) canvas.style.height = h;
    if (iframe) iframe.style.height = h;
  }

  window.addEventListener('load', syncSize);
  window.addEventListener('resize', function(){ setTimeout(syncSize, 80); });

  // Optional helper to create the Google Map — will be called by initMap
  function createGoogleMap() {
    const pos = { lat: -37.8136, lng: 144.9631 };
    // If google maps loaded, render into #mapCanvas
    if (window.google && window.google.maps && canvas) {
      const map = new google.maps.Map(canvas, {
        center: pos,
        zoom: 14,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        styles: [ /* optional dark style - insert array if desired */ ]
      });
      new google.maps.Marker({ position: pos, map: map, title: 'SARAP Catering' });
      // show canvas, hide iframe
      if (iframe) { iframe.style.visibility = 'hidden'; iframe.style.opacity = '0'; }
      canvas.setAttribute('aria-hidden','false');
      syncSize();
    }
  }

  // Provide a global initMap that Google API can call.
  // If you already have initMap in your code, call createGoogleMap() from there instead.
  window.initMap = function() {
    createGoogleMap();
  };

  // If Google Maps API isn't available after 1.2s, show iframe fallback
  setTimeout(function(){
    if (!window.google || !window.google.maps) {
      if (iframe) {
        iframe.style.visibility = 'visible';
        iframe.style.opacity = '1';
      }
      if (canvas) {
        canvas.setAttribute('aria-hidden','true');
        canvas.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--muted);padding:18px;text-align:center">Map loaded via fallback iframe. Add Google Maps API key to enable interactive map.</div>';
      }
      syncSize();
    }
  }, 1200);

  // initial sync
  setTimeout(syncSize, 400);
})();




// Header mobile toggle & hide-on-scroll (append to js/script.js)
(function(){
  const mobileToggle = document.getElementById('mobileToggle');
  const mainNav = document.getElementById('mainNav');
  const header = document.getElementById('siteHeader');

  // mobile menu toggle
  mobileToggle?.addEventListener('click', function(){
    const open = mainNav.classList.toggle('show');
    this.classList.toggle('open', open);
    this.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // hide-on-scroll: show when scrolling up, hide when scrolling down
  let lastScroll = window.pageYOffset || document.documentElement.scrollTop;
  let ticking = false;
  window.addEventListener('scroll', function(){
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function(){
      const current = window.pageYOffset || document.documentElement.scrollTop;
      if (Math.abs(current - lastScroll) < 10) { ticking = false; return; }
      if (current > lastScroll && current > 120) {
        header.classList.add('hidden');
      } else {
        header.classList.remove('hidden');
      }
      lastScroll = current;
      ticking = false;
    });
  }, { passive: true });

  // Optional: set active nav link based on hash
  document.querySelectorAll('.main-nav a').forEach(a=>{
    a.addEventListener('click', ()=> {
      document.querySelectorAll('.main-nav a').forEach(x=>x.classList.remove('active'));
      a.classList.add('active');
      // Close mobile nav after click
      if (window.innerWidth <= 900) {
        mainNav.classList.remove('show');
        mobileToggle.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      }
    });
  });
})();


// Industry cards reveal (IntersectionObserver)
(function(){
  const cards = document.querySelectorAll('.industry-card');
  if (!cards || !('IntersectionObserver' in window)) {
    // fallback: reveal immediately
    cards.forEach(c => c.classList.add('is-revealed'));
    return;
  }

  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        // staggered delay (optional)
        const idx = Array.from(cards).indexOf(entry.target);
        entry.target.style.transitionDelay = `${Math.min(0.18 * idx, 0.5)}s`;
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });

  cards.forEach(c => io.observe(c));
})();



// Booking form quick feedback
(function(){
  const form = document.getElementById('bookingForm');
  if(!form) return;
  form.addEventListener('submit', function(e){
    e.preventDefault();
    alert('✅ Your booking request has been sent! We’ll contact you soon.');
    form.reset();
  });
})();



// Custom select component (for the Event Type dropdown)
(function(){
  const cs = document.querySelector('.custom-select');
  if (!cs) return;

  const toggle = cs.querySelector('.cs-toggle');
  const optionsList = cs.querySelector('.cs-options');
  const options = Array.from(cs.querySelectorAll('.cs-option'));
  const hiddenInput = cs.querySelector('input[type="hidden"]');
  const label = cs.querySelector('label');

  let open = false;
  let focusedIndex = -1;

  function openDropdown() {
    cs.classList.add('open');
    cs.setAttribute('aria-expanded', 'true');
    cs.setAttribute('data-open', '1');
    optionsList.style.display = 'block';
    open = true;
    // focus the first non-placeholder option
    focusedIndex = options.findIndex(o => !o.classList.contains('placeholder'));
    focusOption(focusedIndex);
  }

  function closeDropdown() {
    cs.classList.remove('open');
    cs.setAttribute('aria-expanded', 'false');
    cs.removeAttribute('data-open');
    optionsList.style.display = 'none';
    open = false;
    focusedIndex = -1;
    toggle.focus();
  }

  function setValue(optionEl) {
    const v = optionEl.getAttribute('data-value') || '';
    const text = optionEl.textContent.trim();
    // set visible value
    cs.querySelector('.cs-value').textContent = text;
    // set hidden input for form submit
    if (hiddenInput) hiddenInput.value = v;
    // mark selection
    options.forEach(o => o.setAttribute('aria-selected', 'false'));
    optionEl.setAttribute('aria-selected', 'true');
    // float label (if you use floating labels style that checks :not(:placeholder-shown) this keeps similar behaviour)
    if (label) {
      // small visual cue: move label up by adding focus to the hidden input (not necessary)
      label.classList.add('floating');
    }
  }

  function focusOption(index) {
    if (index < 0 || index >= options.length) return;
    // skip placeholder if auto-skipping
    focusedIndex = index;
    const el = options[focusedIndex];
    options.forEach(o => o.classList.remove('focus'));
    el.classList.add('focus');
    el.scrollIntoView({ block: 'nearest' });
    el.focus && el.focus();
  }

  // Click: toggle
  toggle.addEventListener('click', function(e){
    e.stopPropagation();
    if (open) closeDropdown();
    else openDropdown();
  });

  // Click option
  options.forEach((opt, idx) => {
    opt.setAttribute('tabindex', '-1');
    opt.addEventListener('click', function(e){
      e.stopPropagation();
      setValue(opt);
      closeDropdown();
    });
    // keyboard on option
    opt.addEventListener('keydown', function(ev){
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        setValue(opt);
        closeDropdown();
      } else if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        focusOption(Math.min(idx + 1, options.length - 1));
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        focusOption(Math.max(idx - 1, 0));
      } else if (ev.key === 'Escape') {
        closeDropdown();
      }
    });
  });

  // toggle keyboard interaction when toggle focused
  toggle.addEventListener('keydown', function(ev){
    if (ev.key === 'ArrowDown') { ev.preventDefault(); openDropdown(); }
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openDropdown(); }
  });

  // close on outside click
  document.addEventListener('click', function(e){
    if (!cs.contains(e.target)) closeDropdown();
  });

  // close on escape globally
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape') closeDropdown();
  });

  // initialize default placeholder state (if placeholder exists)
  const initial = options.find(o => o.classList.contains('placeholder')) || options[0];
  if (initial) {
    cs.querySelector('.cs-value').textContent = initial.textContent.trim();
    // keep hidden input empty until user selects
    if (hiddenInput) hiddenInput.value = '';
  }
})();



// Testimonials swiper
document.addEventListener('DOMContentLoaded', function(){
  const testimonialSwiper = new Swiper('.testimonial-swiper', {
    loop: true,
    autoplay: {
      delay: 5000,
      disableOnInteraction: false,
    },
    slidesPerView: 1,
    spaceBetween: 30,
    pagination: {
      el: '.swiper-pagination',
      clickable: true,
    },
    navigation: {
      nextEl: '.swiper-button-next',
      prevEl: '.swiper-button-prev',
    },
    breakpoints: {
      900: { slidesPerView: 2 },
      1200: { slidesPerView: 3 },
    }
  });
});


// Footer: simple newsletter demo & current year fill
(function(){
  // update year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // newsletter demo submission (replace with real API endpoint)
  const nf = document.getElementById('newsletterForm');
  if (nf) {
    nf.addEventListener('submit', function(e){
      e.preventDefault();
      const email = nf.querySelector('input[name="email"]').value;
      // Simple validation
      if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
        alert('Please enter a valid email address.');
        return;
      }
      // In production: send via AJAX to your backend / Mailchimp or similar
      // For now, show friendly confirmation and reset
      alert('Thanks — you are subscribed. We will email you occasional updates.');
      nf.reset();
    });
  }
})();
