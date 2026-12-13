/* muse — общие данные сайта */
window.MUSE = (function () {
  const categories = [
    { id: 'complex', name: 'Комплексы', hint: 'выгодно' },
    { id: 'manicure', name: 'Маникюр и покрытие' },
    { id: 'care', name: 'Уход и восстановление' },
    { id: 'design', name: 'Дизайн и укрепление' },
    { id: 'pedicure', name: 'Педикюр' }
  ];

  const services = [
    {
      id: 'complex-all',
      cat: 'complex',
      name: 'Всё включено',
      desc: 'Снятие, аппаратный маникюр, укрепление базой и гель-лак любого оттенка. Самый частый выбор.',
      min: 120,
      price: 3900,
      popular: true
    },
    {
      id: 'complex-express',
      cat: 'complex',
      name: 'Экспресс-маникюр с покрытием',
      desc: 'Для тех, кто спешит: быстрая обработка кутикулы, база и цвет без дизайна.',
      min: 75,
      price: 2800
    },
    {
      id: 'complex-spa',
      cat: 'complex',
      name: 'SPA-комплекс для рук',
      desc: 'Маникюр, питательная маска, парафин и массаж кистей. Восстанавливает кожу после зимы.',
      min: 90,
      price: 3200
    },
    {
      id: 'manicure-hard',
      cat: 'manicure',
      name: 'Аппаратный маникюр',
      desc: 'Безопасная обработка кутикулы фрезами, придание формы, полировка и уход за кутикулой.',
      min: 60,
      price: 1900,
      popular: true
    },
    {
      id: 'manicure-gel',
      cat: 'manicure',
      name: 'Маникюр + гель-лак',
      desc: 'Полный маникюр, база, два слоя цвета и закрепление топом. Носка 3–4 недели.',
      min: 90,
      price: 3200,
      popular: true
    },
    {
      id: 'removal-foreign',
      cat: 'manicure',
      name: 'Снятие чужого покрытия',
      desc: 'Аккуратное снятие гель-лака или покрытия другого салона без травмы ногтевой пластины.',
      min: 30,
      price: 500
    },
    {
      id: 'care-ibx',
      cat: 'care',
      name: 'IBX-укрепление',
      desc: 'Лечебная система, которая работает внутри ногтя. Помогает при расслоении и после снятия.',
      min: 30,
      price: 1200
    },
    {
      id: 'care-paraffin',
      cat: 'care',
      name: 'Парафинотерапия',
      desc: 'Тёплый парафин для кистей и кутикулы. Снимает сухость, кожа становится мягкой.',
      min: 30,
      price: 900
    },
    {
      id: 'care-massage',
      cat: 'care',
      name: 'Массаж рук с кремом',
      desc: 'Пять минут расслабления в конце процедуры. Улучшает кровообращение и снимает усталость.',
      min: 15,
      price: 600
    },
    {
      id: 'design-french',
      cat: 'design',
      name: 'Френч / лунный дизайн',
      desc: 'Тонкая линия свободного края или лунки. Цвет линии выбираете вы.',
      min: 20,
      price: 700
    },
    {
      id: 'design-art',
      cat: 'design',
      name: 'Дизайн на двух ногтях',
      desc: 'Акцентные ногти: тонкие линии, точки, капли или мини-рисунок в палитре студии.',
      min: 20,
      price: 600
    },
    {
      id: 'design-powder',
      cat: 'design',
      name: 'Укрепление пудрой',
      desc: 'Тонкий слой акриловой пудры под гель-лак. Держит форму и защищает длину.',
      min: 20,
      price: 800
    },
    {
      id: 'design-repair',
      cat: 'design',
      name: 'Ремонт одного ногтя',
      desc: 'Восстановление слома или трещины: моделирование, форма, покрытие в тон.',
      min: 25,
      price: 600
    },
    {
      id: 'pedicure-hard',
      cat: 'pedicure',
      name: 'Аппаратный педикюр',
      desc: 'Обработка стоп фрезами, работа с мозолями и трещинами, уход и полировка.',
      min: 75,
      price: 2900,
      popular: true
    },
    {
      id: 'pedicure-gel',
      cat: 'pedicure',
      name: 'Педикюр + гель-лак',
      desc: 'Полный аппаратный педикюр и покрытие в один цвет. Держится 4 недели и дольше.',
      min: 105,
      price: 3900
    }
  ];

  const masters = [
    {
      id: 'alina',
      name: 'Алина Ковалёва',
      grade: 'Топ-мастер',
      years: 7,
      photo: 'assets/img/master-1.jpg',
      about: 'Сложный дизайн, френч и укрепление. Любит чистые линии и спокойные оттенки.',
      tags: ['дизайн', 'френч', 'укрепление']
    },
    {
      id: 'maria',
      name: 'Мария Стеценко',
      grade: 'Мастер',
      years: 4,
      photo: 'assets/img/master-2.jpg',
      about: 'Нюд, минимализм и наращивание. Делает форму, которая удобна в быту.',
      tags: ['нюд', 'минимализм', 'наращивание']
    },
    {
      id: 'daria',
      name: 'Дарья Ильина',
      grade: 'Топ-мастер',
      years: 9,
      photo: 'assets/img/master-3.jpg',
      about: 'Педикюр и восстановление ногтей. Работает с IBX и проблемными пластинами.',
      tags: ['педикюр', 'IBX', 'восстановление']
    }
  ];

  const works = [
    {
      id: 'w1',
      title: 'Нюд с глянцем',
      img: 'assets/img/work-1.jpg',
      style: 'nude',
      length: 'short',
      master: 'alina',
      services: ['complex-all'],
      price: 3900,
      min: 120
    },
    {
      id: 'w2',
      title: 'Тонкий френч',
      img: 'assets/img/work-2.jpg',
      style: 'french',
      length: 'medium',
      master: 'maria',
      services: ['complex-all', 'design-french'],
      price: 4600,
      min: 140
    },
    {
      id: 'w3',
      title: 'Молочный минимализм',
      img: 'assets/img/work-3.jpg',
      style: 'minimal',
      length: 'short',
      master: 'daria',
      services: ['manicure-gel'],
      price: 3200,
      min: 90
    },
    {
      id: 'w4',
      title: 'Терракота и олива',
      img: 'assets/img/work-4.jpg',
      style: 'bright',
      length: 'medium',
      master: 'alina',
      services: ['complex-all', 'design-art'],
      price: 4500,
      min: 140
    },
    {
      id: 'w5',
      title: 'Длинный нюд',
      img: 'assets/img/work-5.jpg',
      style: 'nude',
      length: 'long',
      master: 'maria',
      services: ['manicure-gel', 'design-powder'],
      price: 4000,
      min: 110
    },
    {
      id: 'w6',
      title: 'Без покрытия',
      img: 'assets/img/work-6.jpg',
      style: 'bare',
      length: 'short',
      master: 'daria',
      services: ['manicure-hard'],
      price: 1900,
      min: 60
    },
    {
      id: 'w7',
      title: 'Френч на миндале',
      img: 'assets/img/work-7.jpg',
      style: 'french',
      length: 'long',
      master: 'alina',
      services: ['complex-all', 'design-french', 'design-powder'],
      price: 5400,
      min: 160
    },
    {
      id: 'w8',
      title: 'Олива и терракота',
      img: 'assets/img/work-8.jpg',
      style: 'bright',
      length: 'medium',
      master: 'maria',
      services: ['complex-all', 'design-art'],
      price: 4500,
      min: 140
    }
  ];

  const reviews = [
    {
      name: 'Анна, 29',
      text: 'Пришла со сломанным ногтем и в целом с уставшими руками. Алина выровняла форму, покрытие держится четвёртую неделю без сколов. Отдельное спасибо за тишину — я просто выдохнула.'
    },
    {
      name: 'Ксения, 34',
      text: 'Первый раз видела, как крафт-пакет с инструментами вскрывают при мне. Мелочь, а доверия стало намного больше. Маникюр аккуратный, без «мяса» на кутикуле.'
    },
    {
      name: 'Ольга, 41',
      text: 'Хожу к Дарье на педикюр второй год. Она единственная, кто спокойно объясняет, что происходит с ногтями, и не навязывает лишние процедуры. Цена совпадает с прайсом.'
    },
    {
      name: 'Марина, 26',
      text: 'Записывалась через сайт вечером, всё заняло минуты три. Понравилось, что сразу видно цену и время, не нужно ничего уточнять в переписке.'
    }
  ];

  const faq = [
    {
      q: 'Как вы следите за стерильностью?',
      a: 'Инструменты проходят три этапа: дезинфекция, ультразвуковая мойка и сухожаровой стерилизатор при 180 °C. Крафт-пакет с инструментами вскрываем при вас, а одноразовые пилки и файлы используем один раз и отдаём вам.'
    },
    {
      q: 'Что входит в гарантию 7 дней?',
      a: 'Если в течение недели появился скол или отслойка по нашей вине, мы бесплатно исправим ноготь. Гарантия не действует при механических повреждениях и самостоятельном снятии покрытия.'
    },
    {
      q: 'Сколько держится гель-лак?',
      a: 'В среднем 3–4 недели. Срок зависит от состояния ногтя, скорости роста и бытовых нагрузок. Мы используем базу и топ, подобранные под вашу пластину.'
    },
    {
      q: 'Снимаете ли вы покрытие другого салона?',
      a: 'Да. Снятие чужого покрытия стоит 500 ₽ и занимает около 30 минут. Если покрытие нанесено на наращённые ногти, предупредите заранее — мастеру нужно больше времени.'
    },
    {
      q: 'Что будет, если я опоздаю?',
      a: 'Позвоните нам. До 10 минут опоздания мы принимаем без потери услуги. Дальше мастер может сократить процедуру, чтобы не задержать следующего клиента.'
    },
    {
      q: 'Можно ли прийти без покрытия?',
      a: 'Конечно. Аппаратный маникюр без покрытия — 1900 ₽. Ноготь остаётся дышащим, а мастер отполирует пластину до ровного блеска.'
    }
  ];

  function money(n) {
    return n.toLocaleString('ru-RU') + ' ₽';
  }

  function duration(min) {
    const h = Math.floor(min / 60);
    const m = min % 60;
    if (!h) return m + ' мин';
    return h + ' ч' + (m ? ' ' + m + ' мин' : '');
  }

  function serviceById(id) {
    return services.find(function (s) {
      return s.id === id;
    });
  }

  function masterById(id) {
    return masters.find(function (m) {
      return m.id === id;
    });
  }

  function workById(id) {
    return works.find(function (w) {
      return w.id === id;
    });
  }

  return {
    categories: categories,
    services: services,
    masters: masters,
    works: works,
    reviews: reviews,
    faq: faq,
    money: money,
    duration: duration,
    serviceById: serviceById,
    masterById: masterById,
    workById: workById
  };
})();
