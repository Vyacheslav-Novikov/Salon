import { brandName, branches, directions, gallery, networkBooking, origin } from './data.mjs';
import { icon } from './icons.mjs';

export const escape = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

const branchPath = (branch) => '/' + branch.slug;
const tel = (phone) => 'tel:+' + phone.replace(/\D/g, '');
const wordmark = '<span class="wordmark" aria-label="WOW FOR YOU"><span>WOW</span><small>FOR YOU</small></span>';
const hours = 'Ежедневно, 10:00-22:00';

function book(branch, text = 'Записаться онлайн', css = 'button button-primary') {
  const href = branch?.booking || networkBooking || '/zapis';
  return '<a class="' + css + '" href="' + escape(href) + '"' + (!branch && !networkBooking ? ' data-book-open' : '') + '>' + icon('calendar', 19) + escape(text) + '</a>';
}

function picture(name, alt, css = '', priority = false) {
  const responsive = name === 'hero' ? ' srcset="/media/hero-mobile.webp 650w, /media/hero.webp 700w" sizes="(max-width: 600px) 90vw, (max-width: 1440px) 46vw, 653px"' : '';
  return '<img class="' + css + '" src="/media/' + name + '.webp"' + responsive + ' alt="' + escape(alt) + '" decoding="async"' + (priority ? ' fetchpriority="high"' : ' loading="lazy"') + '>';
}

function titleBlock(kicker, heading, text = '') {
  return '<div class="section-heading"><p class="eyebrow">' + kicker + '</p><h2>' + heading + '</h2>' + (text ? '<p class="section-intro">' + text + '</p>' : '') + '</div>';
}

function header(branch) {
  return `<header class="header">
  <div class="wrap header-inner">
    <a href="/" class="logo">${wordmark}</a>
    <nav class="nav" aria-label="Основная навигация">
      <details class="nav-branches"><summary>Салоны ${icon('chevron', 14)}</summary>
        <div class="nav-dropdown"><a href="/#salony">Все салоны</a>${branches.map((item) => '<a href="' + branchPath(item) + '">' + item.name + '</a>').join('')}</div>
      </details>
      <a href="${branch ? '#price' : '/uslugi'}">Услуги и цены</a>
      <a href="${branch ? '#masters' : '/#about'}">${branch ? 'Мастера' : 'О нас'}</a>
      <a href="${branch ? '#location' : '/#contacts'}">Контакты</a>
    </nav>
    ${book(branch, 'Онлайн-запись', 'button button-outline header-cta')}
    <button class="menu-toggle icon-button" aria-label="Открыть меню" aria-expanded="false" aria-controls="mobile-nav">${icon('menu')}</button>
  </div>
  <nav class="mobile-nav" id="mobile-nav" aria-label="Меню" hidden>
    <a href="/#salony">Все салоны</a>
    ${branches.map((item) => '<a class="mobile-branch" href="' + branchPath(item) + '">' + item.name + '</a>').join('')}
    <a href="${branch ? '#price' : '/uslugi'}">Услуги и цены</a>
    <a href="${branch ? '#masters' : '/#about'}">${branch ? 'Мастера' : 'О нас'}</a>
    <a href="${branch ? '#location' : '/#contacts'}">Контакты</a>
  </nav>
</header>`;
}

function footer(branch) {
  return `<footer id="contacts" class="footer"><div class="wrap footer-inner">
    <div class="footer-brand"><a href="/" class="logo">${wordmark}</a><p>Салоны красоты в Санкт-Петербурге</p></div>
    <div><h2>Салоны</h2>${branches.map((branch) => '<a href="' + branchPath(branch) + '">' + branch.address + '</a>').join('')}</div>
    <div><h2>Посетителям</h2><a href="/uslugi">Услуги и цены</a><a href="/giftwowforyou">Подарочные сертификаты</a><a href="/salesandbonus">Акции и бонусы</a><a href="/pravila">Правила посещения</a><a href="/politica">Политика конфиденциальности</a></div>
    <div><h2>Мы на связи</h2><p>${hours}</p><a href="https://vk.me/artstyle4you">Написать во ВКонтакте</a>${book(branch, 'Записаться онлайн', 'button button-light')}</div>
  </div><div class="wrap footer-bottom">© WOW FOR YOU</div></footer>`;
}

function bookingChoices() {
  return branches.map((branch) => `<li><a href="${branch.booking}"><span><strong>${branch.name}</strong><small>${branch.address} · м. ${branch.metro}</small></span>${icon('calendar', 21)}</a></li>`).join('');
}

function dialog() {
  return networkBooking ? '' : `<dialog class="booking-dialog" aria-labelledby="book-title"><div class="dialog-top"><h2 id="book-title">Выберите салон</h2><form method="dialog"><button class="icon-button" aria-label="Закрыть">${icon('close')}</button></form></div><ul class="book-list">${bookingChoices()}</ul></dialog>`;
}

function shell({ title, description, path, body, branch, image = '/media/hero.webp', schema, noindex = false }) {
  const canonical = origin + path;
  const structured = schema ? '<script type="application/ld+json">' + JSON.stringify(schema).replaceAll('<', '\\u003c') + '</script>' : '';
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#faf5ef">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${canonical}">
  ${noindex ? '<meta name="robots" content="noindex,follow">' : ''}
  <meta property="og:type" content="website">
  <meta property="og:locale" content="ru_RU">
  <meta property="og:site_name" content="${brandName}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${origin + image}">
  <link rel="icon" href="/media/brand.webp" type="image/webp">
  <link rel="stylesheet" href="/styles.css">
  ${structured}
  <script type="module" src="/site.js"></script>
</head>
<body>
  <a class="skip" href="#main">Перейти к содержанию</a>
  ${header(branch)}
  <main id="main">${body}</main>
  ${footer(branch)}
  <div class="mobile-book">${book(branch)}</div>
  ${dialog()}
</body>
</html>`;
}

function branchCards() {
  return `<div class="branch-grid">${branches.map((branch) => `<article class="branch-card">
    <a class="branch-photo" href="${branchPath(branch)}" aria-label="Салон ${branch.name.toLowerCase()}">${picture(branch.slug, 'Салон WOW FOR YOU ' + branch.name.toLowerCase())}</a>
    <div class="branch-info"><p class="metro">${icon('pin', 15)} м. ${branch.metro}</p><h3><a href="${branchPath(branch)}">${branch.name}</a></h3>
    <p>${branch.address}</p><div class="card-actions"><a class="text-link" href="${branchPath(branch)}">О салоне</a>
    <a class="quick-book" href="${branch.booking}" aria-label="Записаться: ${branch.address}">${icon('calendar', 17)} Записаться</a></div></div>
  </article>`).join('')}</div>`;
}

function directionCards() {
  return `<div class="service-grid">${directions.map((service) => `<a class="service-card" href="/${service.slug}">${picture(service.image, '')}<div><h3>${service.title}</h3><p>${service.summary}</p></div></a>`).join('')}</div>`;
}

function galleryGrid() {
  return `<div class="gallery-grid">${gallery.map((item) => picture(item.image, item.label)).join('')}</div>`;
}

function localSchema(branch) {
  return {
    '@type': 'BeautySalon',
    '@id': origin + branchPath(branch) + '#salon',
    name: brandName + ' ' + branch.name.toLowerCase(),
    url: origin + branchPath(branch),
    image: origin + branch.photo,
    telephone: tel(branch.phone).slice(4),
    address: { '@type': 'PostalAddress', streetAddress: branch.address, addressLocality: 'Санкт-Петербург', addressCountry: 'RU' },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '10:00', closes: '22:00',
    },
    geo: { '@type': 'GeoCoordinates', latitude: branch.latitude, longitude: branch.longitude },
    hasMap: branch.map,
    parentOrganization: { '@id': origin + '/#organization' },
  };
}

export function homePage() {
  return shell({
    title: 'WOW FOR YOU | Салоны красоты в Санкт-Петербурге',
    description: 'Сеть салонов красоты WOW FOR YOU в Санкт-Петербурге. Стрижки, окрашивание, маникюр, косметология и массаж. Четыре адреса и онлайн-запись.',
    path: '/',
    schema: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'Organization', '@id': origin + '/#organization', name: brandName, url: origin + '/', logo: origin + '/media/brand.webp', department: branches.map((branch) => ({ '@id': origin + branchPath(branch) + '#salon' })) },
      ...branches.map(localSchema),
    ] },
    body: `
      <section class="hero wrap">
        <div class="hero-copy">
          <p class="eyebrow">Салоны красоты в Санкт-Петербурге</p>
          <h1>Красота.<br><em>В вашем ритме.</em></h1>
          <p class="hero-intro">Стрижки, маникюр и уход за собой в четырёх салонах Петербурга. Выберите удобное время онлайн.</p>
          <div class="hero-actions">${book()}<a class="text-link" href="#salony">Найти свой салон</a></div>
        </div>
        <div class="hero-photo">${picture('hero', 'Стрижка и укладка в WOW FOR YOU', 'hero-image', true)}</div>
      </section>
      <section class="section wrap" id="salony">
        ${titleBlock('Четыре адреса в Петербурге', 'Ваш салон рядом')}
        ${branchCards()}
      </section>
      <section class="about section" id="about"><div class="wrap about-inner">
        <div class="about-photo">${picture('about', 'Укладка с мягкими волнами')}</div>
        <div class="about-copy"><p class="eyebrow">О WOW FOR YOU</p><h2>От новой стрижки<br>до часа на себя</h2><p>У нас можно освежить цвет волос, сделать маникюр или выделить время на массаж. Если хочется перемен, мастер поможет подобрать форму, оттенок или уход под ваш запрос.</p><p>WOW FOR YOU работает в Санкт-Петербурге более 15 лет. Наши мастера регулярно учатся и осваивают новые техники.</p><a class="text-link" href="/uslugi">Посмотреть услуги</a></div>
      </div></section>
      <section class="section wrap" id="uslugi">${titleBlock('Услуги', 'Что хочется сегодня?')}${directionCards()}</section>
      <section class="care section"><div class="wrap">
        ${titleBlock('Сервис', 'Заботимся о деталях')}
        <div class="care-grid">
          <article data-reveal>${icon('flower', 34)}<h3>Подберём уход</h3><p>Обсудим, какой результат вы хотите, и предложим подходящую процедуру.</p></article>
          <article data-reveal>${icon('sparkle', 34)}<h3>Мастера учатся</h3><p>Команда регулярно повышает квалификацию и осваивает новые техники.</p></article>
          <article data-reveal>${icon('heart', 34)}<h3>Удобное время</h3><p>Все четыре салона открыты ежедневно с 10:00 до 22:00.</p></article>
        </div>
      </div></section>
      <section class="section wrap gallery-section" id="gallery">${titleBlock('Вдохновение', 'Идеи для вашего образа')}${galleryGrid()}</section>
      <section class="section wrap gift"><div><p class="eyebrow">Подарочные сертификаты</p><h2>Подарите время для себя</h2></div><a class="button button-outline" href="/giftwowforyou">Выбрать сертификат</a></section>`,
  });
}

function catalogFallback(branch, groups) {
  if (!groups.length) {
    return '<p class="catalog-note">Цены и свободное время доступны в форме онлайн-записи.</p>' + book(branch, 'Открыть список услуг');
  }
  return groups.map((group) => '<details class="catalog-group"><summary>' + escape(group.title) +
    '</summary><div>' + group.services.map((item) => '<div class="service-row"><span>' + escape(item.title) +
    '</span><span class="price">' + escape(item.priceLabel) + '</span><a class="button button-outline" href="' +
    escape(item.booking) + '" aria-label="' + escape('Записаться: ' + item.title) + '">Записаться</a></div>').join('') +
    '</div></details>').join('');
}

export function branchPage(branch, groups = []) {
  const otherBranches = branches.filter((item) => item !== branch);
  const description = 'Салон красоты WOW FOR YOU, Санкт-Петербург, ' + branch.address + ', м. ' + branch.metro + '. Услуги и цены, мастера, часы работы и онлайн-запись.';
  return shell({
    title: 'Салон красоты, ' + branch.street + ', ' + branch.house + ' | WOW FOR YOU, Санкт-Петербург',
    description, path: branchPath(branch), image: branch.photo, branch,
    schema: { '@context': 'https://schema.org', '@graph': [localSchema(branch), {
      '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: brandName, item: origin + '/' },
        { '@type': 'ListItem', position: 2, name: branch.name, item: origin + branchPath(branch) },
      ],
    }] },
    body: `
      <div class="wrap crumb"><a href="/">Главная</a><span>/</span><a href="/#salony">Салоны</a><span>/</span><span>${branch.name}</span></div>
      <section class="hero branch-hero wrap">
        <div class="hero-copy"><p class="eyebrow">Салон красоты · м. ${branch.metro}</p><h1>${branch.name}</h1>
          <p class="hero-intro">${branch.address}<br>${branch.district} · ${hours}</p>
          <div class="hero-actions">${book(branch)}<a class="button button-outline" href="${tel(branch.phone)}">${icon('phone', 18)}Позвонить</a></div>
        </div>
        <div class="hero-photo" style="--photo-position:${branch.position}">${picture(branch.slug, 'Интерьер салона WOW FOR YOU ' + branch.name.toLowerCase(), 'hero-image', true)}</div>
      </section>
      <nav class="wrap branch-nav" aria-label="Разделы салона"><a href="#price">Услуги и цены</a><a href="#masters">Мастера</a><a href="#branch-gallery">Фото</a><a href="#location">Адрес и карта</a></nav>
      <section class="section wrap" id="price">${titleBlock('Прайс салона', 'Услуги и цены')}
        <div data-catalog="${branch.slug}" data-booking="${branch.booking}">
          <div data-services>${catalogFallback(branch, groups)}</div>
        </div>
      </section>
      <section class="section care" id="masters"><div class="wrap">
        ${titleBlock('Команда', 'Мастера салона')}
        <div data-staff="${branch.slug}"><p class="catalog-note">Администратор подскажет, кто из мастеров принимает на нужную услугу.</p><a class="button button-outline" href="${tel(branch.phone)}">${icon('phone', 18)}Позвонить в салон</a></div>
      </div></section>
      <section class="section wrap" id="branch-gallery">${titleBlock('Фото', 'Салон и идеи для образа')}<div class="gallery-grid branch-gallery">${picture(branch.slug, 'Интерьер салона ' + branch.name.toLowerCase())}${gallery.slice(0, 3).map((item) => picture(item.image, item.label)).join('')}</div></section>
      <section class="section wrap location" id="location">
        <div class="location-copy">${titleBlock('Контакты салона', 'Как нас найти')}
          <ul class="location-list"><li>${icon('pin')}<span>Санкт-Петербург, ${branch.address}<small>м. ${branch.metro}</small></span></li><li>${icon('clock')}<span>${hours}</span></li><li>${icon('phone')}<a href="${tel(branch.phone)}">${branch.phone}</a></li></ul>
          <a class="button button-outline" href="${branch.map}">Построить маршрут</a>
        </div>
        <div class="map" data-map="${branch.latitude},${branch.longitude}"><div class="map-fallback">${icon('pin', 38)}<strong>${branch.address}</strong><button class="button button-outline" type="button" data-map-open>Показать карту</button><a class="text-link" href="${branch.map}">Яндекс Карты</a></div></div>
      </section>
      <section class="section wrap others"><div><p class="eyebrow">Другие адреса</p><h2>Салоны WOW FOR YOU</h2></div><div>${otherBranches.map((item) => '<a href="' + branchPath(item) + '">' + item.name + '<small>' + item.address + '</small></a>').join('')}</div></section>`,
  });
}

export function servicePage(direction) {
  if (!direction) {
    return shell({
      title: 'Услуги и цены салонов красоты | WOW FOR YOU',
      description: 'Услуги салонов красоты WOW FOR YOU в Санкт-Петербурге. Выберите направление или салон, чтобы посмотреть цены и записаться онлайн.',
      path: '/uslugi', body: `<section class="simple-page wrap"><p class="eyebrow">WOW FOR YOU</p><h1>Услуги и цены</h1><p>Выберите направление или откройте прайс удобного салона.</p></section>
      <section class="section wrap">${directionCards()}</section><section class="section wrap">${titleBlock('Прайсы по адресам', 'Выберите салон')}${branchCards()}</section>`,
    });
  }
  return shell({
    title: direction.heading + ' в Санкт-Петербурге | WOW FOR YOU',
    description: direction.summary + ' Салоны WOW FOR YOU в Санкт-Петербурге. Цены по адресу и онлайн-запись.',
    path: '/' + direction.slug, image: '/media/' + direction.image + '.webp',
    body: `<div class="wrap crumb"><a href="/">Главная</a><span>/</span><a href="/uslugi">Услуги и цены</a></div>
    <section class="hero branch-hero wrap"><div class="hero-copy"><p class="eyebrow">Услуги WOW FOR YOU</p><h1>${direction.heading}</h1><p class="hero-intro">${direction.summary}</p><div class="hero-actions">${book()}</div></div><div class="hero-photo">${picture(direction.image, direction.title, 'hero-image', true)}</div></section>
    <section class="section wrap">${titleBlock('Услуги', 'Что можно выбрать')}<ul class="direction-list">${direction.details.map((detail) => '<li>' + detail + '</li>').join('')}</ul></section>
    <section class="section wrap">${titleBlock('Цены и свободное время', 'Выберите удобный салон')}<ul class="book-list direction-branches">${branches.map((branch) => '<li><a href="' + branchPath(branch) + '#price"><span><strong>' + branch.name + '</strong><small>' + branch.address + '</small></span>' + icon('calendar', 20) + '</a></li>').join('')}</ul></section>`,
  });
}

export function bookingPage() {
  return shell({
    title: 'Онлайн-запись | WOW FOR YOU', description: 'Онлайн-запись в салоны WOW FOR YOU в Санкт-Петербурге.',
    path: '/zapis', noindex: true,
    body: `<section class="simple-page wrap"><p class="eyebrow">Онлайн-запись</p><h1>Выберите салон</h1><p>Услуга и время выбираются в YCLIENTS.</p><ul class="book-list direction-branches">${bookingChoices()}</ul></section>`,
  });
}

export function missingPage() {
  return shell({
    title: 'Страница не найдена | WOW FOR YOU', description: 'Страница не найдена.',
    path: '/', noindex: true,
    body: '<section class="simple-page wrap"><h1>Страница не найдена</h1><p>Вы можете вернуться на главную или записаться в один из салонов.</p><div class="hero-actions"><a class="button button-outline" href="/">На главную</a>' + book() + '</div></section>',
  });
}
