/* FactCheck360 UI interactions: preloader, routing, nav, form validation */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Preloader
  const preloader = $('#preloader');
  window.addEventListener('load', () => {
    // Give a tiny delay for smoother transition
    setTimeout(() => preloader?.classList.add('hidden'), 250);
    setTimeout(() => preloader?.remove(), 700);
  });

  // Mobile nav toggle
  const navToggle = $('#navToggle');
  const siteNav = $('#siteNav');
  navToggle?.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    siteNav?.classList.toggle('open', !expanded);
  });
  // Close nav on link click (mobile)
  $$("[data-route-link]").forEach((a) => {
    a.addEventListener('click', () => {
      navToggle?.setAttribute('aria-expanded', 'false');
      siteNav?.classList.remove('open');
    });
  });

  // Simple hash router
  const routes = new Set(['home', 'articles', 'about', 'contact']);
  const routeEls = $$('.route');
  const navLinks = $$('[data-route-link]');

  function setActiveLink(route) {
    navLinks.forEach((a) => {
      const isActive = a.getAttribute('href') === `#${route}`;
      if (isActive) {
        a.setAttribute('aria-current', 'page');
      } else {
        a.removeAttribute('aria-current');
      }
    });
  }

  function showRoute(route) {
    routeEls.forEach((el) => el.setAttribute('hidden', ''));
    const el = document.getElementById(route) || document.getElementById('not-found');
    el?.removeAttribute('hidden');
    setActiveLink(route);
    // Manage document title
    const name = route === 'home' ? 'Home' : route.charAt(0).toUpperCase() + route.slice(1);
    document.title = `${name} • FactCheck360`;
    // Move focus to main
    $('#main')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleHashChange() {
    const route = (location.hash.replace('#', '') || 'home').toLowerCase();
    if (!routes.has(route)) return showRoute('404');
    showRoute(route);
  }

  window.addEventListener('hashchange', handleHashChange);
  document.addEventListener('DOMContentLoaded', handleHashChange);

  // Footer year
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Contact form validation (client-side only)
  const form = $('#contactForm');
  const nameEl = $('#name');
  const emailEl = $('#email');
  const messageEl = $('#message');
  const nameError = $('#nameError');
  const emailError = $('#emailError');
  const messageError = $('#messageError');
  const statusEl = $('#formStatus');

  function validateEmail(v) {
    return /.+@.+\..+/.test(v);
  }

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;

    if (!nameEl.value.trim()) { nameError.hidden = false; ok = false; } else { nameError.hidden = true; }
    if (!validateEmail(emailEl.value)) { emailError.hidden = false; ok = false; } else { emailError.hidden = true; }
    if (!messageEl.value.trim()) { messageError.hidden = false; ok = false; } else { messageError.hidden = true; }

    if (!ok) return;

    statusEl.textContent = 'Sending…';
    // Simulate sending
    setTimeout(() => {
      statusEl.textContent = 'Thanks! We\'ll get back to you soon.';
      form.reset();
    }, 600);
  });
})();
