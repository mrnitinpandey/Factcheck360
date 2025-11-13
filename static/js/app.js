// FactCheck360 App JS: preloader, mobile nav, active link, footer year, page navigation
(function () {
  const app = document.getElementById('fc-app');
  if (!app) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Preloader fade out
  const preloader = $('#fc-preloader');
  window.addEventListener('load', () => {
    setTimeout(() => preloader?.classList.add('hidden'), 300);
    setTimeout(() => preloader?.remove(), 800);
  });

  // Mobile nav toggle
  const navToggle = $('#fc-navToggle');
  const siteNav = $('#fc-siteNav');
  navToggle?.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    siteNav?.classList.toggle('open', !expanded);
  });
  
  // Close nav on link click (mobile)
  $$('#fc-siteNav [data-link]').forEach((a) => {
    a.addEventListener('click', () => {
      navToggle?.setAttribute('aria-expanded', 'false');
      siteNav?.classList.remove('open');
    });
  });

  // Page navigation system
  const pages = {
    'fc-home': $('#fc-home'),
    'fc-about': $('#fc-about'),
    'fc-help': $('#fc-help'),
    'fc-stats': $('#fc-stats'),
    'fc-contact': $('#fc-contact')
  };

  function showPage(pageId) {
    // Hide all pages
    Object.values(pages).forEach(page => {
      if (page) {
        page.style.display = 'none';
        page.setAttribute('hidden', '');
      }
    });

    // Show selected page
    const targetPage = pages[pageId] || pages['fc-home'];
    if (targetPage) {
      targetPage.style.display = 'block';
      targetPage.removeAttribute('hidden');
    }

    // Update active link
    $$('#fc-siteNav [data-link]').forEach(link => {
      const href = link.getAttribute('href') || '';
      if (href === `#${pageId}`) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    // Scroll to top smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Update document title
    const pageNames = {
      'fc-home': 'Home',
      'fc-about': 'About',
      'fc-help': 'Help & FAQ',
      'fc-stats': 'Statistics',
      'fc-contact': 'Contact'
    };
    document.title = `${pageNames[pageId] || 'Home'} • FactCheck360`;
  }

  // Handle hash changes
  function handleHashChange() {
    const hash = window.location.hash || '#fc-home';
    const pageId = hash.replace('#', '');
    showPage(pageId);
  }

  // Handle initial load
  window.addEventListener('hashchange', handleHashChange);
  window.addEventListener('load', handleHashChange);
  document.addEventListener('DOMContentLoaded', handleHashChange);

  // Handle navigation links
  $$('[data-link]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        window.location.hash = href;
        handleHashChange();
      }
    });
  });

  // Active link on scroll (for home page sections)
  const sections = ['home', 'about', 'help', 'stats', 'contact']
    .map(id => document.getElementById(`fc-${id}`))
    .filter(Boolean);
  
  const links = new Map();
  $$('#fc-siteNav [data-link]').forEach(a => {
    const href = a.getAttribute('href') || '';
    links.set(href.replace('#', ''), a);
  });

  // Footer year
  const yearEl = $('#fc-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Contact form handling
  const contactForm = $('#contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const statusEl = $('#contactFormStatus');
      const name = $('#contactName')?.value.trim();
      const email = $('#contactEmail')?.value.trim();
      const message = $('#contactMessage')?.value.trim();

      // Basic validation
      let isValid = true;
      if (!name) {
        $('#contactName')?.classList.add('is-invalid');
        isValid = false;
      } else {
        $('#contactName')?.classList.remove('is-invalid');
      }

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        $('#contactEmail')?.classList.add('is-invalid');
        isValid = false;
      } else {
        $('#contactEmail')?.classList.remove('is-invalid');
      }

      if (!message) {
        $('#contactMessage')?.classList.add('is-invalid');
        isValid = false;
      } else {
        $('#contactMessage')?.classList.remove('is-invalid');
      }

      if (!isValid) {
        if (statusEl) {
          statusEl.textContent = 'Please fill in all required fields correctly.';
          statusEl.className = 'mt-3 text-center text-danger';
        }
        return;
      }

      // Simulate form submission
      if (statusEl) {
        statusEl.textContent = 'Sending message...';
        statusEl.className = 'mt-3 text-center text-info';
      }

      setTimeout(() => {
        if (statusEl) {
          statusEl.textContent = 'Thank you! Your message has been sent. We\'ll get back to you soon.';
          statusEl.className = 'mt-3 text-center text-success';
        }
        contactForm.reset();
        $$('#contactForm .is-invalid').forEach(el => el.classList.remove('is-invalid'));
      }, 1500);
    });
  }

  // Newsletter form
  const newsletterForm = $('.newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input[type="email"]');
      if (input && input.value) {
        alert('Thank you for subscribing!');
        input.value = '';
      }
    });
  }

  // FAQ accordion enhancement
  $$('.faq-question').forEach(question => {
    question.addEventListener('click', () => {
      const target = question.getAttribute('data-bs-target');
      const collapse = $(target);
      if (collapse) {
        const isExpanded = question.getAttribute('aria-expanded') === 'true';
        question.setAttribute('aria-expanded', String(!isExpanded));
      }
    });
  });

  // Statistics counter animation (simple version)
  function animateCounter(element, target, duration = 2000) {
    if (!element) return;
    const start = 0;
    const increment = target / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        element.textContent = target.toLocaleString();
        clearInterval(timer);
      } else {
        element.textContent = Math.floor(current).toLocaleString();
      }
    }, 16);
  }

  // Animate stats when stats page is shown
  let statsAnimated = false;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && entry.target.id === 'fc-stats' && !statsAnimated) {
        statsAnimated = true;
        setTimeout(() => {
          const verifiedEl = $('#stat-verified');
          const usersEl = $('#stat-users');
          if (verifiedEl) animateCounter(verifiedEl, 1234);
          if (usersEl) animateCounter(usersEl, 1234);
        }, 300);
      }
    });
  }, { threshold: 0.5 });

  const statsPage = $('#fc-stats');
  if (statsPage) observer.observe(statsPage);
})();
