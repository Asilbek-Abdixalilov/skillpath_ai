/* =============================================
   SKILLPATH AI — main.js
   ============================================= */

'use strict';

// ---- NAVBAR scroll effect ----
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  });
}

// ---- Mobile nav toggle ----
const navToggle = document.getElementById('navToggle');
const navLinks = document.querySelector('.nav-links');
const navActions = document.querySelector('.nav-actions');
if (navToggle) {
  navToggle.addEventListener('click', () => {
    if (navLinks) navLinks.classList.toggle('open');
    if (navActions) navActions.classList.toggle('open');
  });
}

// ---- Video Modal ----
const watchDemo = document.getElementById('watchDemo');
const videoModal = document.getElementById('videoModal');
const closeModal = document.getElementById('closeModal');

if (watchDemo && videoModal) {
  watchDemo.addEventListener('click', () => videoModal.classList.add('active'));
}
if (closeModal && videoModal) {
  closeModal.addEventListener('click', () => videoModal.classList.remove('active'));
  videoModal.addEventListener('click', (e) => {
    if (e.target === videoModal) videoModal.classList.remove('active');
  });
}

// ---- Scroll animations ----
const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -60px 0px' };
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.problem-card, .feature-card, .step, .level-card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(el);
});

// Add visible class handler via CSS equivalent
document.addEventListener('DOMContentLoaded', () => {
  const style = document.createElement('style');
  style.textContent = `
    .problem-card.visible, .feature-card.visible, .step.visible, .level-card.visible {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
    .nav-links.open, .nav-actions.open {
      display: flex !important;
      flex-direction: column;
      position: absolute;
      top: 64px; left: 0; right: 0;
      background: rgba(11,18,32,0.98);
      border-bottom: 1px solid var(--border);
      padding: 16px 24px;
      gap: 12px;
      z-index: 999;
    }
  `;
  document.head.appendChild(style);
});

// ---- Smooth scroll for anchor links ----
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// ---- Auth: check if logged in, show dashboard link ----
function checkAuth() {
  const user = JSON.parse(localStorage.getItem('skillpath_user') || 'null');
  if (user) {
    const navActions = document.querySelector('.nav-actions');
    if (navActions) {
      navActions.innerHTML = `
        <a href="pages/dashboard.html" class="btn-ghost">Dashboard</a>
        <span class="nav-user">${user.name}</span>
      `;
    }
  }
}
checkAuth();

// ---- Counter animation ----
function animateCounters() {
  document.querySelectorAll('.stat-number').forEach(el => {
    const target = el.textContent.replace(/[^0-9]/g, '');
    const suffix = el.textContent.replace(/[0-9]/g, '');
    if (!target) return;
    let current = 0;
    const increment = Math.ceil(parseInt(target) / 60);
    const timer = setInterval(() => {
      current += increment;
      if (current >= parseInt(target)) {
        el.textContent = target + suffix;
        clearInterval(timer);
      } else {
        el.textContent = current + suffix;
      }
    }, 25);
  });
}

const heroObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { animateCounters(); heroObserver.disconnect(); } });
}, { threshold: 0.5 });
const heroStats = document.querySelector('.hero-stats');
if (heroStats) heroObserver.observe(heroStats);