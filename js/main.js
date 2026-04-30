/* ═══════════════════════════════════════════════════════
   ISEDWEBI.COM — main.js
   ═══════════════════════════════════════════════════════ */

// ── Scroll reveal ─────────────────────────────────────
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ── Nav hide on scroll down, show on scroll up ────────
let lastY = 0;
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  nav.classList.toggle('hidden', y > lastY && y > 120);
  lastY = y;
}, { passive: true });

// ── Mobile nav drawer ─────────────────────────────────
const menuBtn = document.querySelector('.nav-menu-btn');
const drawer  = document.getElementById('nav-drawer');
if (menuBtn && drawer) {
  menuBtn.addEventListener('click', () => {
    drawer.classList.toggle('open');
  });
  drawer.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => drawer.classList.remove('open'));
  });
}

// ── Lightbox ──────────────────────────────────────────
const lightbox = document.getElementById('lightbox');
const lbImg    = document.getElementById('lb-img');
const lbCap    = document.getElementById('lb-cap');
const lbClose  = document.querySelector('.lb-close');

document.querySelectorAll('.art-frame').forEach(frame => {
  frame.addEventListener('click', () => {
    const img   = frame.querySelector('img');
    const title = frame.querySelector('.art-title')?.textContent || '';
    const info  = frame.querySelector('.art-info')?.textContent || '';
    lbImg.src = img.src;
    lbCap.textContent = [title, info].filter(Boolean).join('  ·  ');
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
});

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => { lbImg.src = ''; }, 350);
}

lbClose?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

// ── Active nav link on scroll ─────────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a, #nav-drawer a');

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navLinks.forEach(a => {
        a.style.color = a.getAttribute('href') === '#' + e.target.id
          ? 'var(--yellow)' : '';
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));
