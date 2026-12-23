import { brandName, branches, directions, gallery, origin, stories } from './data.mjs';
import { icon } from './icons.mjs';

import { contactList, escape, offerList, salonMap } from './visitors.mjs';

const branchPath = (branch) => '/' + branch.slug;
const tel = (phone) => 'tel:+' + phone.replace(/\D/g, '');
const wordmark = '<span class="wordmark" aria-label="WOW FOR YOU"><span>WOW</span><small>FOR YOU</small></span>';
const hours = 'Ежедневно, 10:00-22:00';

function book(branch, text = 'Записаться онлайн', css = 'button button-primary') {
  const target = branch ? 'href="' + escape(branch.booking) + '"' : 'href="/zapis" data-book-open aria-haspopup="dialog"';
  return '<a class="' + css + '" ' + target + '>' + icon('calendar', 19) + escape(text) + '</a>';
}

function picture(name, alt, css = '', priority = false) {
  const responsive = name === 'beauty-editorial-1536' ? ' width="1536" height="1024" srcset="/media/beauty-editorial-720.webp 720w, /media/beauty-editorial-1536.webp 1536w" sizes="(max-width: 700px) 95vw, (max-width: 1200px) 51vw, 620px"' : '';
  return '<img class="' + css + '" src="/media/' + name + '.webp"' + responsive + ' alt="' + escape(alt) + '" decoding="async"' + (priority ? ' fetchpriority="high"' : ' loading="lazy"') + '>';
}

function titleBlock(kicker, heading, text = '') {
  return '<div class="section-heading"><p class="eyebrow">' + kicker + '</p><h2>' + heading + '</h2>' + (text ? '<p class="section-intro">' + text + '</p>' : '') + '</div>';
}

function header(branch, path) {
  const videos = branch || path === '/' || path === '/pricevolosy' ? '#video' : '/#video';
  return `<header class="header">
  <div class="wrap header-inner">
    <a href="/" class="logo">${wordmark}</a>
    <nav class="nav" aria-label="Основная навигация">
      <details class="nav-branches"><summary>Салоны ${icon('chevron', 14)}</summary>
        <div class="nav-dropdown"><a href="/#salony">Все салоны</a>${branches.map((item) => '<a href="' + branchPath(item) + '">' + item.name + '</a>').join('')}</div>
      </details>
      <a href="${branch ? '#price' : '/uslugi'}">Услуги и цены</a>
      <a href="${videos}">Видео</a>
      <a href="/akcii">Акции</a>
      <a href="/kontakty">Контакты</a>
    </nav>
    ${book(branch, 'Онлайн-запись', 'button button-outline header-cta')}
    <button class="menu-toggle icon-button" aria-label="Открыть меню" aria-expanded="false" aria-controls="mobile-nav">${icon('menu')}</button>
  </div>
  <nav class="mobile-nav" id="mobile-nav" aria-label="Меню" hidden>
    <a href="/#salony">Все салоны</a>
    ${branches.map((item) => '<a class="mobile-branch" href="' + branchPath(item) + '">' + item.name + '</a>').join('')}
    <a href="${branch ? '#price' : '/uslugi'}">Услуги и цены</a>
    <a href="${videos}">Видео</a>
    <a href="/akcii">Акции</a>
    <a href="/kontakty">Контакты</a>
  </nav>
</header>`;
}

function footer(branch) {
  return `<footer id="contacts" class="footer"><div class="wrap footer-inner">
    <div class="footer-brand"><a href="/" class="logo">${wordmark}</a><p>Салоны красоты в Санкт-Петербурге</p></div>
    <div><h2>Салоны</h2>${branches.map((branch) => '<a href="' + branchPath(branch) + '">' + branch.address + '</a>').join('')}</div>
    <div><h2>Посетителям</h2><a href="/uslugi">Услуги и цены</a><a href="/calendar#certificates">Подарочные сертификаты</a><a href="/akcii">Акции и бонусы</a><a href="/kontakty">Контакты и карта</a><a href="/cookies">Файлы cookie</a><a href="/pravila">Правила посещения</a><a href="/politica">Политика конфиденциальности</a></div>
    <div><h2>Мы на связи</h2><p>${hours}</p><a href="https://vk.me/artstyle4you">Написать во ВКонтакте</a>${book(branch, 'Записаться онлайн', 'button button-light')}</div>
  </div><div class="wrap footer-bottom">© WOW FOR YOU<a href="/cookies" data-cookie-settings aria-haspopup="dialog">Настройки cookie</a></div></footer>`;
}

function cookiePreferences() {
  const actions = `<div class="cookie-actions">
    <button type="button" class="button button-outline" data-cookie-choice="maps-off">Отклонить</button>
    <button type="button" class="button button-primary" data-cookie-choice="maps-on">Принять</button>
  </div>`;
  return `<aside class="cookie-note" data-cookie-notice data-nosnippet hidden aria-label="Файлы cookie">
    <svg class="cookie-mark" width="34" height="34" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">
      <path d="M19 3a15 15 0 1 0 14 15 6 6 0 0 1-8-6 7 7 0 0 1-6-9Z" fill="var(--rose)"/>
      <g fill="currentColor" stroke="none"><circle cx="12" cy="12" r="2"/><circle cx="10" cy="22" r="1.6"/><circle cx="19" cy="19" r="2.2"/><circle cx="22" cy="27" r="1.5"/><circle cx="26" cy="5" r="1.8"/><circle cx="32" cy="11" r="1.3"/></g>
    </svg>
    <p>Яндекс Карты могут использовать файлы cookie. <a href="/cookies" data-cookie-settings aria-haspopup="dialog">Подробнее</a></p>
    ${actions}
  </aside>
  <dialog class="cookie-dialog" aria-labelledby="cookie-title" data-nosnippet>
    <div class="dialog-top"><h2 id="cookie-title">Настройки cookie</h2><form method="dialog"><button class="icon-button" aria-label="Закрыть" autofocus>${icon('close')}</button></form></div>
    <p>При загрузке карты Яндекс получит ваш IP-адрес и сможет сохранить cookie.</p>
    <p>Разрешите автоматическую загрузку или открывайте карту разово. Запись и звонки доступны всегда.</p>
    <p>Запомним выбор на 180 дней. Его можно изменить внизу любой страницы.</p>
    <p data-cookie-status></p>
    <a class="text-link" href="/cookies">Как работают файлы cookie</a>
    ${actions}
  </dialog>`;
}

function bookingChoices() {
  return branches.map(branch => {
    const address = branch.address.replace(' проспект,', ' пр-т,').replace('к. ', 'к. ');
    return `<li><a href="${branch.booking}"><span><strong>${address}</strong><small>м. ${branch.metro}</small></span>${icon('calendar', 20)}</a></li>`;
  }).join('');
}

function dialog() {
  return `<dialog class="booking-dialog" aria-labelledby="book-title"><div class="dialog-top"><h2 id="book-title">Выберите салон</h2><form method="dialog"><button class="icon-button" aria-label="Закрыть">${icon('close')}</button></form></div><ul class="book-list">${bookingChoices()}</ul></dialog>`;
}

function shell({ title, description, path, body, branch, image = '/media/beauty-editorial-1536.webp', schema, noindex = false }) {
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
  <link rel="stylesheet" href="/photography.css">
  ${structured}
  <script defer src="/vendor/gsap/gsap.min.js"></script>
  <script defer src="/vendor/gsap/ScrollTrigger.min.js"></script>
  <script defer src="/scroll-motion.js"></script>
  <script type="module" src="/site.js"></script>
</head>
<body>
  <a class="skip" href="#main">Перейти к содержанию</a>
  ${header(branch, path)}
  ${cookiePreferences()}
  <main id="main">${body}</main>
  ${footer(branch)}
  <div class="mobile-book">${book(branch)}</div>
  ${branch ? '' : dialog()}
</body>
</html>`;
}

const roomWidths = { peredovikov: 1110, kondratevskiy: 1536, lyzhnyy: 1223, bryantseva: 1536 };

function branchPicture(branch, hero = false) {
  const path = '/media/' + branch.slug;
  const width = roomWidths[branch.slug];
  const original = path + '.webp?v=' + width;
  const sizes = hero ? '(max-width: 719px) 100vw, min(54vw, ' + Math.floor(width / 2) + 'px)' : '(max-width: 900px) 48vw, 25vw';
  return '<img src="' + original + '" srcset="' + path + '-680.webp 680w, ' + original + ' ' + width + 'w" sizes="' + sizes +
    '" alt="Интерьер салона ' + escape(branch.locationName) + '" decoding="async"' + (hero ? ' fetchpriority="high"' : ' loading="lazy"') + '>';
}

function branchCards({ showPrices = false } = {}) {
  const target = branch => branchPath(branch) + (showPrices ? '#price' : '');
  return `<div class="branch-grid">${branches.map((branch) => `<article class="branch-card" data-reveal>
    <a class="branch-photo" href="${target(branch)}" aria-label="${showPrices ? 'Прайс салона' : 'Салон'} ${branch.locationName}">${branchPicture(branch)}</a>
    <div class="branch-info"><p class="metro">${icon('pin', 15)} м. ${branch.metro}</p><h3><a href="${target(branch)}">${branch.name}</a></h3>
    <p>${branch.address}</p><div class="card-actions"><a class="text-link" href="${target(branch)}">${showPrices ? 'Прайс салона' : 'О салоне'}</a>
    <a class="quick-book" href="${branch.booking}" aria-label="Записаться: ${branch.address}">${icon('calendar', 17)} Записаться</a></div></div>
  </article>`).join('')}</div>`;
}

function directionCards() {
  return `<div class="direction-grid">${directions.map((service) => `<a class="direction-tile" data-reveal href="/${service.slug}"><div class="direction-photo">${picture(service.image, '')}</div><div class="direction-caption"><h3>${service.label || service.heading}</h3><span class="direction-arrow" aria-hidden="true">↗</span></div><p>${service.summary}</p><span class="sr-only">Подробнее</span></a>`).join('')}</div>`;
}

function videoGallery(branch) {
  const step = (direction, label) => `<button class="reel-step" type="button" data-step="${direction}" aria-label="${label}">${icon('arrow', 21)}</button>`;
  const cards = stories.map(({slug, title, duration}) => `
    <a class="reel-card" href="/media/stories/${slug}.mp4" data-reveal aria-label="Смотреть видео «${title}», ${duration}" aria-haspopup="dialog">
      <img src="/media/stories/${slug}.webp" width="500" height="700" alt="" loading="lazy" decoding="async">
      <img class="reel-before" src="/media/stories/${slug}-before.webp" width="500" height="700" alt="" loading="lazy" decoding="async">
      <span class="reel-caption"><span class="reel-play">${icon('play',19)}</span>
        <span><strong>${title}</strong><span class="reel-duration">${duration}</span></span>
      </span>
    </a>`).join('');
  return `<section id="video" class="section wrap reels" aria-labelledby="reels-title">
    <div class="section-bar reel-header">
      <h2 id="reels-title">Истории <em>преображений</em></h2>
      <div class="reel-tools" hidden>
        <div class="reel-switch" role="group" aria-label="Сравнить образы">
          <button type="button" data-look="before" aria-pressed="false">До</button>
          <button type="button" data-look="after" aria-pressed="true">После</button>
        </div>
        <div class="reel-nav">${step(-1,'Назад по галерее')}${step(1,'Вперёд по галерее')}</div>
      </div>
    </div>
    <div class="reel-strip">${cards}</div>
    <dialog class="reel-player" aria-labelledby="film-name">
      <div class="film-head"><div aria-live="polite"><span class="film-index"></span><strong id="film-name"></strong></div>
        <button class="icon-button" type="button" aria-label="Закрыть видео">${icon('close',24)}</button>
      </div>
      <div class="film-frame">
        <video controls playsinline preload="none" aria-labelledby="film-name"></video>
        <p role="status" hidden>Не удалось загрузить видео. <a>Открыть отдельно</a></p>
      </div>
      <div class="film-actions">${step(-1,'Предыдущее видео')}${book(branch,'Записаться онлайн','button button-light')}${step(1,'Следующее видео')}</div>
    </dialog>
  </section>`;
}

function galleryGrid() {
  return `<div class="gallery-grid">${gallery.map((item) => picture(item.image, item.label)).join('')}</div>`;
}

function localSchema(branch) {
  return {
    '@type': 'BeautySalon',
    '@id': origin + branchPath(branch) + '#salon',
    name: brandName + ' ' + branch.locationName,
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
    path: '/', image: '/media/beauty-editorial-1536.webp',
    schema: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'Organization', '@id': origin + '/#organization', name: brandName, url: origin + '/', logo: origin + '/media/brand.webp', department: branches.map((branch) => ({ '@id': origin + branchPath(branch) + '#salon' })) },
      ...branches.map(localSchema),
    ] },
    body: `
      <section class="cover editorial-cover">
        <div class="wrap editorial-inner">
          <div class="editorial-copy">
            <p class="editorial-city">Санкт-Петербург</p>
            <h1><span>Салоны</span> <em>красоты</em><span class="sr-only"> WOW FOR YOU</span></h1>
            <p class="editorial-intro">Стрижки, окрашивание, маникюр и уход в четырёх салонах WOW FOR YOU.</p>
            <div class="editorial-actions">${book()}<a href="#salony">Выбрать салон <span aria-hidden="true">↓</span></a></div>
          </div>
          <div class="editorial-art">
            <div class="editorial-portrait">${picture('beauty-editorial-1536','Светлое каре с мягкой укладкой', '', true)}</div>
            <div class="editorial-detail" aria-hidden="true">${picture('atelier','')}</div>
          </div>
        </div>
        <div class="wrap editorial-foot"><span>WOW FOR YOU</span><span>Ежедневно, 10:00-22:00</span></div>
      </section>
      <section class="section wrap" id="salony"><div class="section-bar"><h2>Наши салоны</h2><a class="text-link" href="/kontakty">Адреса на карте</a></div>${branchCards()}</section>
      <section class="about section" id="about"><div class="wrap">
        <div class="studio-story">
          <div class="studio-images" data-reveal>${picture('wash','Уход за волосами в салоне')}${picture('atelier','Средства для домашнего ухода за волосами')}</div>
          <div data-reveal><h2>О салонах<br><em>WOW FOR YOU</em></h2><p>Больше 15 лет мы работаем в Петербурге. В наших салонах можно обновить цвет волос, заглянуть на маникюр или оставить вечер для массажа.</p><a class="text-link" href="/uslugi">Посмотреть услуги и цены</a></div>
        </div>
        <dl class="studio-numbers">
          <div><dt><span aria-hidden="true"><span data-count="100">100</span>%</span><span class="sr-only">100 процентов</span></dt><dd>суммы, уплаченной за первую услугу картой или наличными, возвращаем бонусами. <a href="/cashback">Условия</a></dd></div>
          <div><dt><span data-count="4" aria-hidden="true">4</span><span class="sr-only">4</span></dt><dd>салона красоты<br>в Санкт-Петербурге</dd></div>
          <div><dt><span aria-hidden="true"><span data-count="20000">20 000</span>+</span><span class="sr-only">Больше 20 тысяч</span></dt><dd>гостей за 15 с лишним лет работы</dd></div>
        </dl></div></section>
      <section class="section wrap" id="uslugi"><div class="section-bar" id="price"><h2>Услуги и цены</h2></div>${directionCards()}</section>
      <section class="section wrap" id="offers"><div class="section-bar" id="sale"><h2>Акции</h2><a class="text-link" href="/akcii">Все предложения</a></div>${offerList()}</section>
      ${videoGallery()}
      <section class="care section"><div class="wrap"><div class="section-bar"><h2>Для гостей</h2></div><div class="care-grid">
        <article data-reveal>${icon('calendar', 42)}<h3>Онлайн-запись</h3><p>Выберите салон, услугу и время.</p><a class="text-link" href="/zapis" data-book-open aria-haspopup="dialog">Записаться</a></article>
        <article data-reveal>${icon('clock', 42)}<h3>До десяти вечера</h3><p>Все четыре салона открыты ежедневно с 10:00 до 22:00.</p></article>
        <article data-reveal>${icon('heart', 42)}<h3>Подарочные сертификаты</h3><p>Можно выбрать номинал и подарить визит в салон.</p><a class="text-link" href="/calendar#certificates">Номиналы и условия</a></article>
      </div></div></section>
      <section class="section wrap gallery-section" id="gallery"><div class="section-bar"><h2>Наши работы</h2></div>${galleryGrid()}</section>
      <section class="section wrap" id="addresses"><div class="section-bar"><h2>Салоны на карте</h2><a class="text-link" href="/kontakty">Все контакты</a></div>${salonMap()}</section>`,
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
  const description = 'Салон красоты WOW FOR YOU, Санкт-Петербург, ' + branch.address + ', м. ' + branch.metro + '. Услуги и цены, часы работы и онлайн-запись.';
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
      <section class="salon-cover" style="--room-limit:${Math.floor(roomWidths[branch.slug] / 2)}px"><div class="salon-cover-photo">${branchPicture(branch, true)}</div>
        <div class="wrap salon-cover-content"><a class="back-salons" href="/#salony">← Все салоны</a><div>
          <p>Салон WOW FOR YOU</p><h1>${branch.name}</h1><p class="salon-address">${branch.address} · м. ${branch.metro}</p>
          <div class="cover-actions">${book(branch)}<a href="${tel(branch.phone)}">${icon('phone', 17)} Позвонить</a></div></div></div></section>
      <nav class="wrap branch-nav" aria-label="Разделы салона"><a href="#price">Услуги и цены</a><a href="#branch-gallery">Фото</a><a href="#location">Адрес и карта</a></nav>
      <section class="section wrap location" id="location">
        <div class="location-copy">${titleBlock('Контакты салона', 'Как нас найти')}
          <ul class="location-list"><li>${icon('pin')}<span>Санкт-Петербург, ${branch.address}<small>м. ${branch.metro}</small></span></li><li>${icon('clock')}<span>${hours}</span></li><li>${icon('phone')}<a href="${tel(branch.phone)}">${branch.phone}</a></li></ul>
          <a class="button button-outline" href="${escape(branch.route)}">Построить маршрут</a>
        </div>
        ${salonMap([branch])}
      </section>
      ${videoGallery(branch)}
      <section class="section wrap" id="price">${'<div class="section-bar"><h2>Услуги и цены</h2></div>'}
        <div data-catalog="${branch.slug}" data-booking="${branch.booking}">
          <div data-services>${catalogFallback(branch, groups)}</div>
        </div>
      </section>
      <section class="section wrap" id="branch-gallery">${titleBlock('Фото', 'Салон и идеи для образа')}<div class="gallery-grid branch-gallery">${branchPicture(branch)}${gallery.slice(0, 3).map((item) => picture(item.image, item.label)).join('')}</div></section>
      <section class="section wrap others"><div><p class="eyebrow">Другие адреса</p><h2>Салоны WOW FOR YOU</h2></div><div>${otherBranches.map((item) => '<a href="' + branchPath(item) + '">' + item.name + '<small>' + item.address + '</small></a>').join('')}</div></section>`,
  });
}

export function servicePage(direction) {
  if (!direction) {
    return shell({
      title: 'Услуги и цены салонов красоты | WOW FOR YOU',
      description: 'Услуги салонов красоты WOW FOR YOU в Санкт-Петербурге. Выберите направление или салон, чтобы посмотреть цены и записаться онлайн.',
      path: '/uslugi', body: `<section class="simple-page wrap"><p class="eyebrow">WOW FOR YOU</p><h1>Услуги и цены</h1><p>Выберите направление или откройте прайс удобного салона.</p></section>
      <section class="section wrap" aria-label="Направления услуг">${directionCards()}</section><section class="section wrap">${titleBlock('Прайсы по адресам', 'Выберите салон')}${branchCards({ showPrices: true })}</section>`,
    });
  }
  return shell({
    title: direction.heading + ' в Санкт-Петербурге | WOW FOR YOU',
    description: direction.summary + ' Салоны WOW FOR YOU в Санкт-Петербурге. Цены по адресу и онлайн-запись.',
    path: '/' + direction.slug, image: '/media/' + direction.image + '.webp',
    body: `<div class="wrap crumb"><a href="/">Главная</a><span>/</span><a href="/uslugi">Услуги и цены</a></div>
    <section class="hero branch-hero wrap"><div class="hero-copy"><p class="eyebrow">Услуги WOW FOR YOU</p><h1>${direction.heading}</h1><p class="hero-intro">${direction.summary}</p><div class="hero-actions">${book()}</div></div><div class="hero-photo">${picture(direction.image, direction.title, 'hero-image', true)}</div></section>
    <section class="section wrap">${titleBlock('Услуги', 'Что можно выбрать')}<ul class="direction-list">${direction.details.map((detail) => '<li>' + detail + '</li>').join('')}</ul></section>
    ${direction.slug === 'pricevolosy' ? videoGallery() : ''}
    <section class="section wrap">${titleBlock('Цены и свободное время', 'Выберите удобный салон')}<ul class="book-list direction-branches">${branches.map((branch) => '<li><a href="' + branchPath(branch) + '?direction=' + direction.slug + '#price"><span><strong>' + branch.name + '</strong><small>' + branch.address + '</small></span>' + icon('calendar', 20) + '</a></li>').join('')}</ul></section>`,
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
    path: '/404', noindex: true,
    body: '<section class="simple-page wrap"><h1>Страница не найдена</h1><p>Вы можете вернуться на главную или записаться в один из салонов.</p><div class="hero-actions"><a class="button button-outline" href="/">На главную</a>' + book() + '</div></section>',
  });
}

export function contactsPage() {
  return shell({title: 'Контакты и адреса салонов | WOW FOR YOU', path: '/kontakty', description: 'Четыре салона WOW FOR YOU в Санкт-Петербурге на карте. Телефоны, станции метро, часы работы и маршруты.',
    body: `<section class="simple-page wrap"><p class="eyebrow">Санкт-Петербург</p><h1>Контакты</h1></section><section class="wrap contacts-layout">${salonMap()}${contactList()}</section>`});
}

export function offersPage(prices = {}) {
  const byBranch = branches.map(b => {
    const items = (prices[b.slug] || []).flatMap(group => group.services).filter(item => item.isOffer);
    if (!items.length) return '';
    return '<section class="section wrap" id="offers-' + b.slug + '"><div class="section-bar"><h2>' + b.name + '</h2></div>' +
      items.map(item => '<div class="service-row"><span>' + escape(item.title) + '</span><span class="price">' + escape(item.priceLabel) +
      '</span><a class="button button-outline" href="' + escape(item.booking) + '" aria-label="' + escape('Записаться: ' + item.title) + '">Записаться</a></div>').join('') + '</section>';
  }).join('');

  return shell({title:'Акции и бонусы | WOW FOR YOU', path:'/akcii', description:'Предложения для новых и постоянных гостей салонов WOW FOR YOU. Кешбэк, календарь акций и условия участия.',
    body:`<section class="simple-page wrap"><h1>Акции и бонусы</h1></section><section class="section wrap">${offerList()}<div class="offer-more"><a class="text-link" href="/newclients">Все предложения для новых гостей</a><a class="text-link" href="/salesandbonus">Правила акций и бонусов</a></div></section>${byBranch}`});
}

export function promotionDetailPage(slug, detail) {
  const rules = slug === 'salesandbonus' ? '' : '<a class="text-link" href="/salesandbonus">Правила акций по филиалам</a>';
  return shell({title: detail.title + ' | WOW FOR YOU', path: '/' + slug, description: detail.description,
    body: `<article class="offer-page wrap"><a class="offer-back text-link" href="/akcii">Все акции</a><h1>${detail.title}</h1>
      <p class="offer-intro">${detail.description}</p><div class="hero-actions">${book()}</div>${detail.body}${rules}</article>`});
}

export function cookiesPage() {
  return shell({title:'Файлы cookie | WOW FOR YOU', path:'/cookies', description:'Как сайт салонов WOW FOR YOU запоминает выбор посетителя и какие внешние сервисы использует.',
    body:`<section class="simple-page wrap cookie-policy"><h1>Файлы cookie</h1>
      <p data-cookie-status role="status"></p>
      <button type="button" class="button button-outline" data-cookie-settings aria-haspopup="dialog" hidden>Изменить выбор</button>
      <p>Когда вы нажимаете «Принять» или «Отклонить», мы сохраняем ваш выбор в одном техническом файле cookie <strong>wow_notice</strong> на 180 дней. В нём нет имени, телефона или сведений о записи.</p>
      <p>С вашего согласия на сайте загружаются Яндекс Карты. При отказе можно показать карту один раз. В обоих случаях при загрузке карты Яндекс получит ваш IP-адрес и данные браузера и может сохранить собственные cookie. <a href="https://yandex.ru/legal/cookies_policy/ru/">Политика Яндекса</a></p>
      <p>Изменить решение можно в разделе «Настройки cookie» внизу любой страницы. Если вы отключите карты, сайт перестанет загружать их автоматически. Уже сохранённые cookie можно удалить в настройках браузера.</p>
      <p>Телефоны, ссылки на маршруты и онлайн-запись доступны при любом выборе. При переходе в Яндекс Карты или YCLIENTS действуют правила этих сервисов.</p>
      <a class="text-link" href="/politica">Политика конфиденциальности салона</a></section>`});
}
