'use strict';

/* ================================================================
   INSTITUTE OF MINDUSTRY — JavaScript
   - Sticky topbar
   - Side nav dot tracking
   - IntersectionObserver scroll reveal
   - Registration + waitlist forms → Flutterwave
   - Analytics event tracking (gtag / dataLayer)
================================================================ */

const PAYMENT_LINK = 'https://sandbox.flutterwave.com/pay/d7e197aik874';

/* ----------------------------------------------------------------
   ANALYTICS
---------------------------------------------------------------- */
function trackEvent(name, payload = {}) {
  if (typeof window.gtag === 'function') {
    window.gtag('event', name, payload);
  } else if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: name, ...payload });
  } else {
    console.info('[IM analytics]', name, payload);
  }
}

/* ----------------------------------------------------------------
   TOAST
---------------------------------------------------------------- */
const toastEl = document.getElementById('toast');
let toastTimer;

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
}

/* ----------------------------------------------------------------
   STICKY TOPBAR
---------------------------------------------------------------- */
const topbar = document.getElementById('topbar');

function handleScroll() {
  if (!topbar) return;
  topbar.classList.toggle('scrolled', window.scrollY > 40);
  updateSideNav();
}

window.addEventListener('scroll', handleScroll, { passive: true });

/* ----------------------------------------------------------------
   SIDE NAV — highlight active section
---------------------------------------------------------------- */
const navDots = Array.from(document.querySelectorAll('.sidenav-dot'));
const sectionIds = navDots.map(d => d.dataset.target);
const sectionEls = sectionIds.map(id => document.getElementById(id)).filter(Boolean);

function updateSideNav() {
  if (!navDots.length) return;
  const mid = window.scrollY + window.innerHeight * 0.45;
  let activeIdx = 0;
  sectionEls.forEach((el, i) => {
    if (el && el.offsetTop <= mid) activeIdx = i;
  });
  navDots.forEach((dot, i) => dot.classList.toggle('active', i === activeIdx));
}

/* ----------------------------------------------------------------
   SCROLL REVEAL — fade + lift on entry
---------------------------------------------------------------- */
const revealObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.07 }
);

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ----------------------------------------------------------------
   REGISTRATION FORM
---------------------------------------------------------------- */
const registrationForm = document.getElementById('registration-form');

if (registrationForm) {
  registrationForm.addEventListener('submit', e => {
    e.preventDefault();
    const data       = new FormData(registrationForm);
    const name       = (data.get('name') || '').trim();
    const email      = (data.get('email') || '').trim();
    const ticketType = data.get('ticketType') || 'standard';
    const org        = (data.get('organization') || '').trim();

    if (!name || !email) {
      showToast('Please enter your name and email.');
      return;
    }

    trackEvent('registration_started', { name, email, ticketType, org });
    showToast(`Welcome, ${name.split(' ')[0]}! Taking you to secure checkout…`);

    setTimeout(() => {
      window.open(PAYMENT_LINK, '_blank', 'noopener,noreferrer');
    }, 700);
  });
}

/* ----------------------------------------------------------------
   WAITLIST FORM
---------------------------------------------------------------- */
const waitlistForm = document.getElementById('waitlist-form');

if (waitlistForm) {
  waitlistForm.addEventListener('submit', e => {
    e.preventDefault();
    const data  = new FormData(waitlistForm);
    const name  = (data.get('waitlistName') || '').trim();
    const email = (data.get('waitlistEmail') || '').trim();

    if (!name || !email) {
      showToast('Please enter your name and email.');
      return;
    }

    trackEvent('waitlist_joined', { name, email });
    showToast(`You're on the list, ${name.split(' ')[0]}!`);
    waitlistForm.reset();
  });
}

/* ----------------------------------------------------------------
   PAYMENT LINK CLICK TRACKING
---------------------------------------------------------------- */
document.querySelectorAll('a[href*="flutterwave"]').forEach(link => {
  link.addEventListener('click', () => trackEvent('payment_link_clicked'));
});

/* ----------------------------------------------------------------
   INIT
---------------------------------------------------------------- */
handleScroll();
