/* muse — страница «Услуги и цены» */
(function () {
  const D = window.MUSE;
  const listEl = document.getElementById('serviceList');
  if (!listEl) return;

  const STORAGE = 'muse.selection';
  const state = {
    cat: 'complex',
    selected: new Set(loadSelection())
  };

  function loadSelection() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE) || '[]');
      return Array.isArray(raw) ? raw.filter(function (id) { return !!D.serviceById(id); }) : [];
    } catch (e) {
      return [];
    }
  }

  function saveSelection() {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(Array.from(state.selected)));
    } catch (e) {}
  }

  /* --- Табы --- */
  document.querySelectorAll('.tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.tab').forEach(function (t) {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      state.cat = tab.dataset.cat;
      renderList();
    });
  });

  /* --- Список услуг --- */
  function renderList() {
    const items = D.services.filter(function (s) { return s.cat === state.cat; });
    listEl.classList.remove('is-in');
    requestAnimationFrame(function () {
      listEl.innerHTML = items.map(function (s) {
        const active = state.selected.has(s.id);
        return (
          '<article class="service-row" data-id="' + s.id + '">' +
            '<div class="service-row__main">' +
              '<h3 class="service-row__name">' + s.name + (s.popular ? ' <span class="tag">хит</span>' : '') + '</h3>' +
              '<p class="service-row__desc">' + s.desc + '</p>' +
            '</div>' +
            '<div class="service-row__meta">' +
              '<span class="service-row__time">' + D.duration(s.min) + '</span>' +
              '<span class="service-row__price">' + D.money(s.price) + '</span>' +
            '</div>' +
            '<button class="btn btn--ghost service-row__btn' + (active ? ' is-chosen' : '') + '" type="button" data-pick="' + s.id + '">' +
              (active ? 'В корзине' : 'Выбрать') +
            '</button>' +
          '</article>'
        );
      }).join('');
      listEl.classList.add('is-in');
    });
  }

  /* --- Калькулятор --- */
  const calcList = document.getElementById('calcList');

  function renderCalc() {
    if (!calcList) return;
    calcList.innerHTML = D.categories.map(function (c) {
      const items = D.services.filter(function (s) { return s.cat === c.id; });
      return (
        '<div class="calc-group">' +
          '<p class="calc-group__title">' + c.name + '</p>' +
          items.map(function (s) {
            const checked = state.selected.has(s.id);
            return (
              '<label class="calc-item' + (checked ? ' is-checked' : '') + '">' +
                '<input type="checkbox" value="' + s.id + '"' + (checked ? ' checked' : '') + '>' +
                '<span class="calc-item__check" aria-hidden="true"></span>' +
                '<span class="calc-item__name">' + s.name + '</span>' +
                '<span class="calc-item__price">' + D.money(s.price) + '</span>' +
              '</label>'
            );
          }).join('') +
        '</div>'
      );
    }).join('');

    calcList.querySelectorAll('input[type="checkbox"]').forEach(function (box) {
      box.addEventListener('change', function () {
        if (box.checked) state.selected.add(box.value);
        else state.selected.delete(box.value);
        box.closest('.calc-item').classList.toggle('is-checked', box.checked);
        saveSelection();
        updateTotal();
        syncChooseButtons();
      });
    });
  }

  function updateTotal() {
    let sum = 0;
    let min = 0;
    state.selected.forEach(function (id) {
      const s = D.serviceById(id);
      if (s) {
        sum += s.price;
        min += s.min;
      }
    });
    const sumEl = document.getElementById('calcSum');
    const timeEl = document.getElementById('calcTime');
    const countEl = document.getElementById('calcCount');
    const formEl = document.getElementById('calcForm');
    if (sumEl) sumEl.textContent = D.money(sum);
    if (timeEl) timeEl.textContent = min ? 'около ' + D.duration(min) : '—';
    if (countEl) countEl.textContent = state.selected.size
      ? state.selected.size + ' ' + plural(state.selected.size, ['услуга', 'услуги', 'услуг'])
      : 'ничего не выбрано';
    if (formEl) formEl.classList.toggle('is-empty', state.selected.size === 0);
  }

  function plural(n, forms) {
    const n10 = n % 10;
    const n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return forms[1];
    return forms[2];
  }

  function syncChooseButtons() {
    document.querySelectorAll('[data-pick]').forEach(function (btn) {
      const on = state.selected.has(btn.dataset.pick);
      btn.classList.toggle('is-chosen', on);
      btn.textContent = on ? 'В корзине' : 'Выбрать';
    });
  }

  /* --- Клик «Выбрать» в списке --- */
  listEl.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-pick]');
    if (!btn) return;
    const id = btn.dataset.pick;
    if (state.selected.has(id)) state.selected.delete(id);
    else state.selected.add(id);
    saveSelection();
    syncChooseButtons();
    renderCalc();
    updateTotal();
    if (state.selected.has(id)) btn.textContent = 'В корзине';
  });

  /* --- Переход к записи --- */
  const goBook = document.getElementById('calcBook');
  if (goBook) {
    goBook.addEventListener('click', function () {
      if (state.selected.size === 0) {
        document.getElementById('calculator').scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      saveSelection();
      window.location.href = 'booking.html';
    });
  }

  renderList();
  renderCalc();
  updateTotal();
})();
