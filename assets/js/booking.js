/* muse — пошаговая онлайн-запись */
(function () {
  const D = window.MUSE;
  const form = document.getElementById('bookingForm');
  if (!form) return;

  const STORAGE = 'muse.selection';
  const params = new URLSearchParams(window.location.search);
  const work = params.get('work') ? D.workById(params.get('work')) : null;

  const state = {
    step: 1,
    services: new Set(loadServices()),
    master: '',
    date: '',
    slot: '',
    messenger: 'telegram'
  };

  /* --- Что уже выбрано --- */
  function loadServices() {
    if (work) return work.services.slice();
    const fromUrl = params.get('service');
    if (fromUrl && D.serviceById(fromUrl)) return [fromUrl];
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE) || '[]');
      return Array.isArray(raw) ? raw.filter(function (id) { return !!D.serviceById(id); }) : [];
    } catch (e) {
      return [];
    }
  }

  if (work) state.master = work.master;
  const preMaster = params.get('master');
  if (!work && preMaster && D.masterById(preMaster)) state.master = preMaster;

  /* --- Шаг 1: услуги --- */
  const stepServices = document.getElementById('stepServices');
  if (stepServices) {
    stepServices.innerHTML = D.services.map(function (s) {
      const cat = D.categories.find(function (c) { return c.id === s.cat; });
      const on = state.services.has(s.id);
      return (
        '<label class="pick' + (on ? ' is-checked' : '') + '">' +
          '<input type="checkbox" value="' + s.id + '"' + (on ? ' checked' : '') + '>' +
          '<span class="pick__box" aria-hidden="true"></span>' +
          '<span class="pick__body">' +
            '<span class="pick__name">' + s.name + '</span>' +
            '<span class="pick__desc">' + cat.name + ' · ' + D.duration(s.min) + '</span>' +
          '</span>' +
          '<span class="pick__price">' + D.money(s.price) + '</span>' +
        '</label>'
      );
    }).join('');

    stepServices.querySelectorAll('input').forEach(function (box) {
      box.addEventListener('change', function () {
        if (box.checked) state.services.add(box.value);
        else state.services.delete(box.value);
        box.closest('.pick').classList.toggle('is-checked', box.checked);
        recalc();
      });
    });
  }

  function totals() {
    let sum = 0;
    let min = 0;
    state.services.forEach(function (id) {
      const s = D.serviceById(id);
      if (s) {
        sum += s.price;
        min += s.min;
      }
    });
    return { sum: sum, min: min };
  }

  function recalc() {
    const t = totals();
    document.querySelectorAll('[data-total-sum]').forEach(function (el) {
      el.textContent = D.money(t.sum);
    });
    document.querySelectorAll('[data-total-time]').forEach(function (el) {
      el.textContent = t.min ? D.duration(t.min) : '—';
    });
    const next1 = document.querySelector('[data-next="1"]');
    if (next1) next1.disabled = state.services.size === 0;
    updateAside();
  }

  function updateAside() {
    const masterEl = document.getElementById('sumMasterShort');
    const dateEl = document.getElementById('sumDateShort');
    if (masterEl) {
      masterEl.textContent = state.master
        ? (state.master === 'any' ? 'любой' : D.masterById(state.master).name.split(' ')[0])
        : 'не выбран';
    }
    if (dateEl) {
      dateEl.textContent = state.date
        ? humanDate(state.date) + (state.slot ? ', ' + state.slot : '')
        : 'не выбрана';
    }
  }

  /* --- Шаг 2: мастер --- */
  const masterBox = document.getElementById('masterOptions');
  if (masterBox) {
    masterBox.innerHTML =
      D.masters.map(function (m) {
        return (
          '<label class="master-pick' + (state.master === m.id ? ' is-checked' : '') + '">' +
            '<input type="radio" name="master" value="' + m.id + '"' + (state.master === m.id ? ' checked' : '') + '>' +
            '<img src="' + m.photo + '" alt="' + m.name + '">' +
            '<span class="master-pick__body">' +
              '<span class="master-pick__grade">' + m.grade + '</span>' +
              '<span class="master-pick__name">' + m.name + '</span>' +
              '<span class="master-pick__about">' + m.about + '</span>' +
            '</span>' +
          '</label>'
        );
      }).join('') +
      '<label class="master-pick master-pick--any' + (state.master === 'any' ? ' is-checked' : '') + '">' +
        '<input type="radio" name="master" value="any"' + (state.master === 'any' ? ' checked' : '') + '>' +
        '<span class="master-pick__body">' +
          '<span class="master-pick__grade">Быстрая запись</span>' +
          '<span class="master-pick__name">Любой свободный мастер</span>' +
          '<span class="master-pick__about">Подберём специалиста под вашу услугу и удобное время.</span>' +
        '</span>' +
      '</label>';

    masterBox.querySelectorAll('input').forEach(function (radio) {
      radio.addEventListener('change', function () {
        if (!radio.checked) return;
        state.master = radio.value;
        masterBox.querySelectorAll('.master-pick').forEach(function (el) {
          el.classList.toggle('is-checked', el.contains(radio) && radio.checked);
        });
        state.slot = '';
        renderSlots();
        updateAside();
      });
    });
  }

  /* --- Шаг 3: календарь --- */
  const cal = document.getElementById('calendar');
  const slotsBox = document.getElementById('slots');
  const monthLabel = document.getElementById('calMonth');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();

  const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const MONTHS_NOM = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

  function iso(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function renderCalendar() {
    if (!cal) return;
    const first = new Date(viewYear, viewMonth, 1);
    const startShift = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < startShift; i++) cells.push('<span class="cal-day is-empty"></span>');
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(viewYear, viewMonth, d);
      const past = date < today;
      const value = iso(date);
      const selected = state.date === value;
      cells.push(
        '<button type="button" class="cal-day' + (past ? ' is-past' : '') + (selected ? ' is-selected' : '') + '" data-date="' + value + '"' + (past ? ' disabled' : '') + '>' +
          d +
        '</button>'
      );
    }

    cal.innerHTML =
      '<div class="cal-week">' + WEEKDAYS.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div>' +
      '<div class="cal-grid">' + cells.join('') + '</div>';
    if (monthLabel) monthLabel.textContent = MONTHS_NOM[viewMonth] + ' ' + viewYear;

    const prevBtn = document.querySelector('[data-cal-prev]');
    if (prevBtn) prevBtn.disabled = viewYear === today.getFullYear() && viewMonth === today.getMonth();
  }

  document.querySelectorAll('[data-cal-prev]').forEach(function (b) {
    b.addEventListener('click', function () {
      viewMonth -= 1;
      if (viewMonth < 0) {
        viewMonth = 11;
        viewYear -= 1;
      }
      renderCalendar();
    });
  });

  document.querySelectorAll('[data-cal-next]').forEach(function (b) {
    b.addEventListener('click', function () {
      viewMonth += 1;
      if (viewMonth > 11) {
        viewMonth = 0;
        viewYear += 1;
      }
      renderCalendar();
    });
  });

  const SLOT_GROUPS = [
    { title: 'Утро', times: ['10:00', '11:30'] },
    { title: 'День', times: ['13:00', '15:00', '16:30'] },
    { title: 'Вечер', times: ['18:00', '19:30'] }
  ];

  function hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 9973;
    return h;
  }

  function renderSlots() {
    if (!slotsBox) return;
    if (!state.date) {
      slotsBox.innerHTML = '<p class="slots-empty">Сначала выберите дату.</p>';
      return;
    }
    if (state.master === 'any' || !state.master) {
      const free = ['Алина', 'Мария', 'Дарья'][hash(state.date) % 3];
      document.getElementById('slotsHint').textContent = 'Свободные окна на ' + humanDate(state.date) + '. Примет мастер: ' + free + '.';
    } else {
      const m = D.masterById(state.master);
      document.getElementById('slotsHint').textContent = 'Свободные окна на ' + humanDate(state.date) + '. Мастер: ' + m.name + '.';
    }

    slotsBox.innerHTML = SLOT_GROUPS.map(function (group) {
      return (
        '<div class="slot-group">' +
          '<p class="slot-group__title">' + group.title + '</p>' +
          '<div class="slot-row">' +
            group.times.map(function (time) {
              const busy = (hash(state.date + time + state.master) % 5) === 0;
              const active = state.slot === time;
              return '<button type="button" class="slot' + (active ? ' is-selected' : '') + '" data-slot="' + time + '"' + (busy ? ' disabled' : '') + '>' + time + '</button>';
            }).join('') +
          '</div>' +
        '</div>'
      );
    }).join('');

    const next3 = document.querySelector('[data-next="3"]');
    if (next3) next3.disabled = !state.slot;
  }

  if (cal) {
    cal.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-date]');
      if (!btn || btn.disabled) return;
      state.date = btn.dataset.date;
      state.slot = '';
      renderCalendar();
      renderSlots();
      updateAside();
    });
  }

  if (slotsBox) {
    slotsBox.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-slot]');
      if (!btn || btn.disabled) return;
      state.slot = btn.dataset.slot;
      slotsBox.querySelectorAll('.slot').forEach(function (s) { s.classList.remove('is-selected'); });
      btn.classList.add('is-selected');
      const next3 = document.querySelector('[data-next="3"]');
      if (next3) next3.disabled = false;
      updateAside();
    });
  }

  function humanDate(value) {
    const parts = value.split('-').map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    const wd = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'][d.getDay()];
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ', ' + wd;
  }

  /* --- Шаги --- */
  const steps = Array.from(document.querySelectorAll('.step'));
  const progress = document.getElementById('progressBar');
  const stepLabels = Array.from(document.querySelectorAll('.steps__item'));

  function showStep(n) {
    state.step = n;
    steps.forEach(function (s) {
      s.classList.toggle('is-active', Number(s.dataset.step) === n);
    });
    stepLabels.forEach(function (label, i) {
      label.classList.toggle('is-current', i + 1 === n);
      label.classList.toggle('is-done', i + 1 < n);
    });
    if (progress) progress.style.width = (n / 4) * 100 + '%';
    window.scrollTo({ top: document.getElementById('bookingTop').offsetTop - 90, behavior: 'smooth' });
  }

  document.querySelectorAll('[data-next]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const n = Number(btn.dataset.next);
      if (n === 1 && state.services.size === 0) return;
      if (n === 3 && (!state.date || !state.slot)) return;
      showStep(n + 1);
    });
  });

  document.querySelectorAll('[data-back]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      showStep(Number(btn.dataset.back) - 1);
    });
  });

  stepLabels.forEach(function (label, i) {
    label.addEventListener('click', function () {
      const target = i + 1;
      if (target < state.step) showStep(target);
    });
  });

  /* --- Живая проверка имени --- */
  const nameInput = document.getElementById('name');
  if (nameInput) {
    nameInput.addEventListener('input', function () {
      if (nameInput.value.trim().length >= 2) setError(nameInput, false);
    });
  }
  const consentBox = document.getElementById('consent');
  if (consentBox) {
    consentBox.addEventListener('change', function () {
      if (consentBox.checked) document.getElementById('consentField').classList.remove('has-error');
    });
  }

  /* --- Маска телефона --- */
  const phone = document.getElementById('phone');
  if (phone) {
    phone.addEventListener('input', function () {
      let digits = phone.value.replace(/\D/g, '');
      if (digits.startsWith('8')) digits = '7' + digits.slice(1);
      if (!digits.startsWith('7')) digits = '7' + digits;
      digits = digits.slice(0, 11);
      let out = '+7';
      if (digits.length > 1) out += ' (' + digits.slice(1, 4);
      if (digits.length >= 5) out += ') ' + digits.slice(4, 7);
      if (digits.length >= 8) out += '-' + digits.slice(7, 9);
      if (digits.length >= 10) out += '-' + digits.slice(9, 11);
      phone.value = out;
      setError(phone, false);
    });
    phone.addEventListener('focus', function () {
      if (!phone.value) phone.value = '+7 (';
    });
    phone.addEventListener('blur', function () {
      if (phone.value.replace(/\D/g, '').length <= 1) phone.value = '';
    });
  }

  function setError(input, bad) {
    const field = input.closest('.field');
    if (field) field.classList.toggle('has-error', bad);
    input.setAttribute('aria-invalid', String(bad));
  }

  /* --- Итог --- */
  function summary() {
    const t = totals();
    const names = Array.from(state.services).map(function (id) {
      return D.serviceById(id).name;
    });
    const masterName = state.master && state.master !== 'any'
      ? D.masterById(state.master).name
      : 'Любой свободный мастер';
    document.getElementById('sumServices').textContent = names.length > 1
      ? names.length + ' услуги'
      : names[0];
    document.getElementById('sumServicesList').innerHTML = names.map(function (n) {
      return '<li>' + n + '</li>';
    }).join('');
    document.getElementById('sumMaster').textContent = masterName;
    document.getElementById('sumDate').textContent = humanDate(state.date);
    document.getElementById('sumTime').textContent = state.slot;
    document.getElementById('sumPrice').textContent = D.money(t.sum);
    document.getElementById('sumDuration').textContent = D.duration(t.min);
    return { t: t, names: names, masterName: masterName };
  }

  /* --- Отправка --- */
  const submit = document.getElementById('bookingSubmit');
  if (submit) {
    submit.addEventListener('click', function () {
      const name = document.getElementById('name');
      const consent = document.getElementById('consent');
      let ok = true;

      if (!state.services.size) {
        showStep(1);
        ok = false;
      }
      if (!state.date || !state.slot) {
        showStep(3);
        ok = false;
      }
      if (name.value.trim().length < 2) {
        setError(name, true);
        ok = false;
      } else {
        setError(name, false);
      }
      const digits = phone.value.replace(/\D/g, '');
      if (digits.length !== 11) {
        setError(phone, true);
        ok = false;
      }
      if (!consent.checked) {
        document.getElementById('consentField').classList.add('has-error');
        ok = false;
      } else {
        document.getElementById('consentField').classList.remove('has-error');
      }
      if (!ok) {
        const firstBad = form.querySelector('.has-error');
        if (firstBad) firstBad.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      state.messenger = (form.querySelector('input[name="messenger"]:checked') || {}).value || 'telegram';
      const wishes = Array.from(form.querySelectorAll('input[name="wish"]:checked')).map(function (i) { return i.value; });
      state.wishes = wishes;

      summary();
      const result = document.getElementById('bookingResult');
      form.hidden = true;
      const shell = document.getElementById('bookingShell');
      if (shell) shell.classList.add('is-done');
      if (result) {
        result.hidden = false;
        result.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      try {
        localStorage.removeItem(STORAGE);
      } catch (e) {}
    });
  }

  /* --- Календарь .ics --- */
  const icsBtn = document.getElementById('addIcs');
  if (icsBtn) {
    icsBtn.addEventListener('click', function () {
      const t = totals();
      const s = summary();
      const [h, mi] = state.slot.split(':').map(Number);
      const start = new Date(state.date + 'T00:00:00');
      start.setHours(h, mi, 0, 0);
      const end = new Date(start.getTime() + t.min * 60000);
      const fmt = function (d) {
        return (
          d.getFullYear() +
          String(d.getMonth() + 1).padStart(2, '0') +
          String(d.getDate()).padStart(2, '0') +
          'T' +
          String(d.getHours()).padStart(2, '0') +
          String(d.getMinutes()).padStart(2, '0') +
          '00'
        );
      };
      const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//MUSE studio//Booking//RU',
        'BEGIN:VEVENT',
        'UID:' + Date.now() + '@muse.studio',
        'DTSTART:' + fmt(start),
        'DTEND:' + fmt(end),
        'SUMMARY:Маникюр в MUSE — ' + s.names.join(', '),
        'LOCATION:Москва, ул. Большая Дмитровка, 12',
        'DESCRIPTION:Мастер: ' + s.masterName + '. Сумма: ' + D.money(t.sum) + '.',
        'END:VEVENT',
        'END:VCALENDAR'
      ];
      const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'muse-booking.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });
  }

  /* --- Старт --- */
  renderCalendar();
  renderSlots();
  recalc();
  updateAside();
  if (work) {
    const note = document.getElementById('fromWork');
    if (note) {
      note.hidden = false;
      note.textContent = 'Вы выбрали маникюр «' + work.title + '» у мастера ' + D.masterById(work.master).name + '.';
    }
  }
})();
