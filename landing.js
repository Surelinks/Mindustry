'use strict';

/* ================================================================
   INSTITUTE OF MINDUSTRY — LANDING PAGE SCRIPT

   DATA FLOW
   ─────────
   Both the registration form and waitlist POST JSON to a
   Google Apps Script URL (SHEET_URL) which appends rows to
   your Google Sheet. Submissions also trigger a toast + open
   the correct Flutterwave payment link.

   SETUP (one-time, ~5 minutes):
   1. Go to https://script.google.com → New Project
   2. Paste the Apps Script code from GOOGLE_APPS_SCRIPT.gs
   3. Deploy → New deployment → Web App
      · Execute as: Me
      · Who has access: Anyone
   4. Copy the deployment URL and paste it as SHEET_URL below.

   FLUTTERWAVE
   ───────────
   Create 3 separate payment pages in your Flutterwave dashboard
   (one per ticket tier) and paste each URL into PAYMENT_LINKS below.
   This lets your Flutterwave dashboard show which tier each
   payment came from, so you can reconcile registrations.
================================================================ */

/* ── CONFIG ─────────────────────────────────────────────────── */

// Google Apps Script web app URL — replace with your deployed URL
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbyexAQvYSxD2UjqaGxJoEx8364bNsrgVPavP7iEWI_6HfdIU6nNCkPrtcIz-xu_F5uS/exec';

// Flutterwave payment links — one per ticket tier
// Replace each with the actual payment page URL from your Flutterwave dashboard
const PAYMENT_LINKS = {
  standard: 'https://sandbox.flutterwave.com/pay/d7e197aik874',  // ← Standard payment page
  vip:      'https://sandbox.flutterwave.com/pay/d7e197aik874',  // ← VIP payment page (create separate one)
  online:   'https://sandbox.flutterwave.com/pay/d7e197aik874',  // ← Online payment page (create separate one)
  default:  'https://sandbox.flutterwave.com/pay/d7e197aik874',
};

const CONF_DATE = new Date('2026-10-03T08:00:00');

/* ── ANALYTICS ──────────────────────────────────────────────── */
function track(name, payload = {}) {
  if (typeof window.gtag === 'function') {
    window.gtag('event', name, payload);
  } else if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: name, ...payload });
  } else {
    console.info('[IM track]', name, payload);
  }
}

/* ── TOAST ──────────────────────────────────────────────────── */
const toastEl = document.getElementById('toast');
let toastTimer;

function showToast(msg, duration = 3600) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), duration);
}

/* ── COUNTDOWN TIMER ────────────────────────────────────────── */
const cdDays  = document.getElementById('cd-days');
const cdHours = document.getElementById('cd-hours');
const cdMins  = document.getElementById('cd-mins');
const cdSecs  = document.getElementById('cd-secs');

function pad(n) { return String(Math.max(0, n)).padStart(2, '0'); }

function tickCountdown() {
  const delta = CONF_DATE.getTime() - Date.now();
  if (delta <= 0) {
    [cdDays, cdHours, cdMins, cdSecs].forEach(el => { if (el) el.textContent = '00'; });
    return;
  }
  if (cdDays)  cdDays.textContent  = pad(Math.floor(delta / 86400000));
  if (cdHours) cdHours.textContent = pad(Math.floor((delta % 86400000) / 3600000));
  if (cdMins)  cdMins.textContent  = pad(Math.floor((delta % 3600000)  / 60000));
  if (cdSecs)  cdSecs.textContent  = pad(Math.floor((delta % 60000)    / 1000));
}

tickCountdown();
setInterval(tickCountdown, 1000);

/* ── STICKY TOPBAR ──────────────────────────────────────────── */
const topbar = document.getElementById('topbar');
function onScroll() {
  if (topbar) topbar.classList.toggle('scrolled', window.scrollY > 48);
}
window.addEventListener('scroll', onScroll, { passive: true });

/* ── SCROLL REVEAL ──────────────────────────────────────────── */
const revealObs = new IntersectionObserver(
  entries => entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revealObs.unobserve(e.target);
    }
  }),
  { threshold: 0.07 }
);
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

/* ── GALLERY — broken image fallback ───────────────────────── */
document.querySelectorAll('.gallery-cell img').forEach(img => {
  const cell = img.closest('.gallery-cell');
  if (!cell) return;

  const markBroken = () => cell.classList.add('gallery-placeholder');

  // Only mark broken if image has *finished* loading with no content
  // (complete=true + naturalWidth=0 means the src failed, not still loading)
  if (img.complete && img.naturalWidth === 0) {
    markBroken();
  }

  img.addEventListener('error', markBroken);

  // Safety: if image loads successfully, ensure placeholder class is not present
  img.addEventListener('load', () => {
    if (img.naturalWidth > 0) cell.classList.remove('gallery-placeholder');
  });
});

/* ── DATA COLLECTION → GOOGLE SHEETS ───────────────────────── */
/*
  Posts form data as JSON to your Apps Script web app.
  Fails silently if SHEET_URL is not configured (no errors shown to user).
*/
function saveToSheet(row) {
  if (!SHEET_URL || SHEET_URL.includes('PASTE_YOUR')) return;
  fetch(SHEET_URL, {
    method:  'POST',
    mode:    'no-cors',           // Apps Script doesn't set CORS headers by default
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(row),
  }).catch(() => {}); // Silent — sheet errors don't break user flow
}

/* ── TICKET BUTTONS (direct clicks from pricing section) ────── */
document.querySelectorAll('.js-ticket-btn').forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    const tier = btn.dataset.ticket || 'default';
    const link = PAYMENT_LINKS[tier] || PAYMENT_LINKS.default;

    track('ticket_selected', { tier });
    saveToSheet({
      type:   'ticket_click',
      tier,
      ts:     new Date().toISOString(),
    });

    window.open(link, '_blank', 'noopener,noreferrer');
  });
});

/* ── REGISTRATION FORM ──────────────────────────────────────── */
const regForm = document.getElementById('registration-form');

if (regForm) {
  regForm.addEventListener('submit', e => {
    e.preventDefault();
    const d      = new FormData(regForm);
    const name   = (d.get('name')         || '').trim();
    const email  = (d.get('email')        || '').trim();
    const ticket = d.get('ticketType')    || 'standard';
    const org    = (d.get('organization') || '').trim();

    if (!name || !email) {
      showToast('Please enter your name and email.');
      return;
    }

    // Save to Google Sheet
    saveToSheet({
      type:   'registration',
      name,
      email,
      ticket,
      org,
      ts:     new Date().toISOString(),
    });

    track('registration_started', { name, email, ticket, org });
    showToast(`Welcome, ${name.split(' ')[0]}! Redirecting to secure checkout…`);

    // Open the correct payment link for the selected ticket type
    const link = PAYMENT_LINKS[ticket] || PAYMENT_LINKS.default;
    setTimeout(() => {
      window.open(link, '_blank', 'noopener,noreferrer');
    }, 700);
  });
}

/* ── WAITLIST FORM ──────────────────────────────────────────── */
const waitForm = document.getElementById('waitlist-form');

if (waitForm) {
  waitForm.addEventListener('submit', e => {
    e.preventDefault();
    const d     = new FormData(waitForm);
    const name  = (d.get('waitlistName')  || '').trim();
    const email = (d.get('waitlistEmail') || '').trim();

    if (!name || !email) {
      showToast('Please enter your name and email.');
      return;
    }

    // Save to Google Sheet
    saveToSheet({
      type:  'waitlist',
      name,
      email,
      ts:    new Date().toISOString(),
    });

    track('waitlist_joined', { name, email });
    showToast(`You're on the list, ${name.split(' ')[0]}! We'll be in touch.`);
    waitForm.reset();
  });
}

/* ── FLUTTERWAVE LINK CLICK TRACKING ───────────────────────── */
document.querySelectorAll('a[href*="flutterwave"]').forEach(a => {
  a.addEventListener('click', () => track('payment_link_clicked'));
});

/* ── INIT ───────────────────────────────────────────────────── */
onScroll();
