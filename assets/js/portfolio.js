/* muse — портфолио: фильтры и модальное окно работы */
(function () {
  const D = window.MUSE;
  const grid = document.getElementById('pfGrid');
  if (!grid) return;

  const state = { style: 'all', length: 'all', master: 'all' };

  const styleNames = {
    nude: 'Нюд',
    minimal: 'Минимализм',
    bright: 'Яркий дизайн',
    french: 'Френч',
    bare: 'Без покрытия'
  };

  const lengthNames = {
    short: 'Короткие',
    medium: 'Средние',
    long: 'Длинные'
  };

  /* --- Разметка карточек --- */
  function card(w, index) {
    const master = D.masterById(w.master);
    return (
      '<button class="pf-card' + (index % 5 === 1 ? ' pf-card--tall' : '') + (index % 7 === 3 ? ' pf-card--wide' : '') + '" type="button" data-work="' + w.id + '" aria-label="Работа «' + w.title + '», мастер ' + master.name + '">' +
        '<img src="' + w.img + '" alt="' + w.title + '" loading="lazy">' +
        '<span class="pf-card__overlay">' +
          '<span class="pf-card__title">' + w.title + '</span>' +
          '<span class="pf-card__meta">' + master.name.split(' ')[0] + ' · ' + D.money(w.price) + '</span>' +
        '</span>' +
      '</button>'
    );
  }

  function filtered() {
    return D.works.filter(function (w) {
      return (
        (state.style === 'all' || w.style === state.style) &&
        (state.length === 'all' || w.length === state.length) &&
        (state.master === 'all' || w.master === state.master)
      );
    });
  }

  function render() {
    const items = filtered();
    grid.innerHTML = items.length
      ? items.map(card).join('')
      : '<p class="pf-empty">По этим фильтрам работ пока нет. Попробуйте другую комбинацию.</p>';
    grid.classList.toggle('is-single', items.length === 1);
    const count = document.getElementById('pfCount');
    if (count) {
      count.textContent = items.length
        ? 'Показано ' + items.length + ' из ' + D.works.length
        : '';
    }
  }

  /* --- Фильтры --- */
  document.querySelectorAll('[data-style]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      document.querySelectorAll('[data-style]').forEach(function (c) {
        c.classList.remove('is-active');
        c.setAttribute('aria-pressed', 'false');
      });
      chip.classList.add('is-active');
      chip.setAttribute('aria-pressed', 'true');
      state.style = chip.dataset.style;
      render();
    });
  });

  document.querySelectorAll('[data-length]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      document.querySelectorAll('[data-length]').forEach(function (c) {
        c.classList.remove('is-active');
        c.setAttribute('aria-pressed', 'false');
      });
      chip.classList.add('is-active');
      chip.setAttribute('aria-pressed', 'true');
      state.length = chip.dataset.length;
      render();
    });
  });

  function yearsWord(n) {
    const n10 = n % 10;
    const n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return 'год';
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return 'года';
    return 'лет';
  }

  /* --- Модальное окно --- */
  const modal = document.getElementById('workModal');
  let lastFocus = null;

  function openModal(id) {
    const w = D.workById(id);
    if (!w || !modal) return;
    const master = D.masterById(w.master);
    lastFocus = document.activeElement;

    modal.querySelector('[data-modal-img]').src = w.img;
    modal.querySelector('[data-modal-img]').alt = 'Работа «' + w.title + '»';
    modal.querySelector('[data-modal-title]').textContent = w.title;
    modal.querySelector('[data-modal-master]').textContent = master.name;
    modal.querySelector('[data-modal-grade]').textContent = master.grade + ' · стаж ' + master.years + ' ' + yearsWord(master.years);
    modal.querySelector('[data-modal-tags]').textContent =
      styleNames[w.style] + ' · ' + lengthNames[w.length].toLowerCase() + ' ногти';
    modal.querySelector('[data-modal-services]').innerHTML = w.services.map(function (sid) {
      const s = D.serviceById(sid);
      return '<li><span>' + s.name + '</span><span>' + D.money(s.price) + '</span></li>';
    }).join('');
    modal.querySelector('[data-modal-price]').textContent = D.money(w.price);
    modal.querySelector('[data-modal-time]').textContent = D.duration(w.min);
    modal.querySelector('[data-modal-cta]').href =
      'booking.html?work=' + w.id;

    modal.classList.add('is-open');
    document.body.classList.add('no-scroll');
    modal.querySelector('.modal__close').focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    if (lastFocus) lastFocus.focus();
  }

  grid.addEventListener('click', function (e) {
    const cardEl = e.target.closest('[data-work]');
    if (cardEl) openModal(cardEl.dataset.work);
  });

  if (modal) {
    modal.querySelectorAll('[data-modal-close]').forEach(function (el) {
      el.addEventListener('click', closeModal);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
    });
  }

  /* --- Переход из главной по ссылке ?work= --- */
  render();
})();
