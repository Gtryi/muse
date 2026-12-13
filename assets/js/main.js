/* muse — общее поведение страниц */
(function () {
  const body = document.body;

  /* --- Шапка --- */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* --- Бургер-меню --- */
  const burger = document.querySelector('.burger');
  const menu = document.querySelector('.mobile-menu');
  if (burger && menu) {
    const close = function () {
      burger.classList.remove('is-open');
      menu.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      body.classList.remove('no-scroll');
    };
    burger.addEventListener('click', function () {
      const open = !menu.classList.contains('is-open');
      burger.classList.toggle('is-open', open);
      menu.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      body.classList.toggle('no-scroll', open);
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', close);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
  }

  /* --- Появление блоков --- */
  const revealItems = document.querySelectorAll('[data-reveal]');
  if (revealItems.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealItems.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealItems.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* --- FAQ --- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    const btn = item.querySelector('.faq-question');
    const panel = item.querySelector('.faq-answer');
    if (!btn || !panel) return;
    btn.addEventListener('click', function () {
      const isOpen = item.classList.contains('is-open');
      const list = item.closest('.faq-list');
      if (list) {
        list.querySelectorAll('.faq-item.is-open').forEach(function (other) {
          if (other !== item) {
            other.classList.remove('is-open');
            other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
            other.querySelector('.faq-answer').style.maxHeight = '';
          }
        });
      }
      item.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
      panel.style.maxHeight = !isOpen ? panel.scrollHeight + 'px' : '';
    });
  });

  /* --- Отзывы: слайдер --- */
  const slider = document.querySelector('.reviews-slider');
  if (slider) {
    const prev = document.querySelector('[data-reviews-prev]');
    const next = document.querySelector('[data-reviews-next]');
    const step = function () {
      const card = slider.querySelector('.review-card');
      if (!card) return 300;
      const gap = parseFloat(getComputedStyle(slider).columnGap || '24') || 24;
      return card.getBoundingClientRect().width + gap;
    };
    if (prev) prev.addEventListener('click', function () {
      slider.scrollBy({ left: -step(), behavior: 'smooth' });
    });
    if (next) next.addEventListener('click', function () {
      slider.scrollBy({ left: step(), behavior: 'smooth' });
    });
  }

  /* --- Год в подвале --- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* --- Мобильный «Записаться» появляется после первого экрана --- */
  const mobileBar = document.querySelector('.mobile-book-bar');
  if (mobileBar) {
    const toggleBar = function () {
      mobileBar.classList.toggle('is-shown', window.scrollY > 420);
    };
    toggleBar();
    window.addEventListener('scroll', toggleBar, { passive: true });
  }
})();
