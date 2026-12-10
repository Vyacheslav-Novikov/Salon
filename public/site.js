const dialog = document.querySelector('.booking-dialog');
const mobileMenu = document.querySelector('#mobile-nav');
const menuToggle = document.querySelector('.menu-toggle');

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-book-open]');
  if (!button || !dialog || typeof dialog.showModal !== 'function') return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
  event.preventDefault();
  if (!dialog.open) dialog.showModal();
});

dialog?.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
    dialog.close();
  }
});

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  mobileMenu.hidden = !open;
}

menuToggle?.addEventListener('click', () => setMenu(mobileMenu.hidden));
mobileMenu?.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (!mobileMenu.hidden && !dialog?.open) {
    setMenu(false);
    menuToggle.focus();
  }
  const branchesMenu = document.querySelector('.nav-branches[open]');
  if (branchesMenu) {
    branchesMenu.open = false;
    branchesMenu.querySelector('summary').focus();
  }
});

const cookieNotice = document.querySelector('[data-cookie-notice]');
if (cookieNotice && !document.cookie.split('; ').includes('wow_notice=1')) {
  cookieNotice.hidden = false;
  cookieNotice.querySelector('button').addEventListener('click', () => {
    const base = new URL('.', import.meta.url).pathname;
    document.cookie = 'wow_notice=1; Max-Age=15552000; Path=' + base + '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    cookieNotice.hidden = true;
  });
}

const cover = document.querySelector('.cover, .salon-cover');
if (cover && 'IntersectionObserver' in window) {
  const dock = document.querySelector('.mobile-book');
  new IntersectionObserver(([entry]) => {
    dock.hidden = entry.isIntersecting;
    document.body.classList.toggle('dock-hidden', entry.isIntersecting);
  }).observe(cover);
}

const mapFrame = document.querySelector('iframe[data-map]');
if (mapFrame) {
  const mapLink = mapFrame.parentElement.querySelector('.map-external');
  const views = document.querySelectorAll('[data-map-view]');
  for (const link of views) {
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (mapFrame.src !== link.dataset.mapView) mapFrame.src = link.dataset.mapView;
      mapFrame.title = 'Яндекс Карты. ' + link.dataset.mapLabel;
      mapLink.href = link.href;
      for (const filter of document.querySelectorAll('.map-filters a')) {
        if (filter.dataset.mapView === link.dataset.mapView) filter.setAttribute('aria-current', 'true');
        else filter.removeAttribute('aria-current');
      }
      if (link.hasAttribute('data-locate')) mapFrame.scrollIntoView({block: 'center', behavior: 'instant'});
    });
  }
}

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

const rubles = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
function price(min, max) {
  if (!Number.isFinite(min)) return 'Уточнить цену';
  if (Number.isFinite(max) && max > min) return rubles.format(min) + ' - ' + rubles.format(max) + ' ₽';
  return rubles.format(min) + ' ₽';
}

function bookingLink(href, text, spokenLabel) {
  const link = node('a', 'button button-outline', text);
  link.href = href;
  if (spokenLabel) link.setAttribute('aria-label', spokenLabel);
  return link;
}

function normalized(text) {
  return text.toLocaleLowerCase('ru-RU').replaceAll('ё', 'е').trim();
}

function serviceDirection(label) {
  const title = normalized(label);
  if (/эпиляц|депиляц|шугаринг/.test(title)) return 'Эпиляция';
  if (/бров|ресниц|перманент/.test(title)) return 'Брови и ресницы';
  if (/маникюр|педикюр|ногт|подолог/.test(title)) return 'Маникюр и педикюр';
  if (/волос|стрижк|окрашиван|прическ|укладк|завивк|головы/.test(title)) return 'Волосы';
  if (/косметолог|лица|лицо|пилинги|инъекц|биоревитал/.test(title)) return 'Косметология';
  if (/массаж|обертыван|тел[оау]/.test(title)) return 'Массаж';
  return '';
}

function renderServices(container, groups) {
  const controls = node('div', 'catalog-controls');
  const label = node('label', 'catalog-search');
  const search = node('input');
  search.type = 'search';
  search.placeholder = 'Например, маникюр';
  search.setAttribute('aria-label', 'Найти услугу');
  label.append(search);
  const filters = node('div', 'catalog-filter');
  filters.setAttribute('role', 'group');
  filters.setAttribute('aria-label', 'Фильтр по направлениям');
  const results = node('div', 'catalog-results');
  const noMatches = node('p', 'catalog-note');
  noMatches.setAttribute('role', 'status');
  const sections = [];
  const availableDirections = new Set();
  for (const group of groups) {
    const section = node('details', 'catalog-group');
    const isOffer = /акци|скидк/i.test(group.title);
    const groupDirection = serviceDirection(group.title);
    if (isOffer) availableDirections.add('Акции');
    const heading = node('summary', '', group.title);
    const list = node('div');
    const rows = [];
    for (const item of group.services) {
      const row = node('div', 'service-row');
      row.append(node('span', '', item.title), node('span', 'price', item.priceLabel || price(item.min, item.max)),
        bookingLink(item.booking, 'Записаться', 'Записаться на услугу «' + item.title + '»'));
      list.append(row);
      const direction = groupDirection || serviceDirection(item.title) || 'Другие услуги';
      availableDirections.add(direction);
      rows.push({ element: row, name: normalized(item.title), direction });
    }
    section.append(heading, list);
    results.append(section);
    sections.push({ section, title: normalized(group.title), isOffer, rows });
  }

  let selected = 'Все услуги';
  const requested = { pricevolosy: 'Волосы', pricenogti: 'Маникюр и педикюр', pricekosmetolog: 'Косметология',
    pricevzglyad: 'Брови и ресницы', pricelazer: 'Эпиляция', pricemassage: 'Массаж' }[new URLSearchParams(location.search).get('direction')];
  if (typeof requested === 'string') {
    selected = requested;
    availableDirections.add(requested);
  }
  const filterNames = ['Все услуги', ...availableDirections];
  function applyFilter() {
    const query = normalized(search.value);
    let visible = 0;
    noMatches.textContent = query ? 'По этому запросу ничего не найдено. Попробуйте изменить поиск.' : 'В этом салоне сейчас нет доступных услуг выбранного направления.';
    for (const { section, title, isOffer, rows } of sections) {
      const labelsMatch = title.includes(query);
      let hasRows = false;
      for (const row of rows) {
        const category = selected === 'Все услуги' || row.direction === selected || (selected === 'Акции' && isOffer);
        const matches = category && (!query || labelsMatch || row.name.includes(query));
        row.element.hidden = !matches;
        hasRows ||= matches;
      }
      section.hidden = !hasRows;
      if (!section.hidden) {
        visible += 1;
        if (query || selected !== 'Все услуги') section.open = true;
      }
    }
    noMatches.hidden = visible > 0;
  }

  for (const name of filterNames) {
    const button = node('button', '', name);
    button.type = 'button';
    button.setAttribute('aria-pressed', String(name === selected));
    button.addEventListener('click', () => {
      selected = name;
      for (const entry of filters.children) entry.setAttribute('aria-pressed', String(entry === button));
      if (selected === 'Все услуги' && !search.value) {
        for (const { section } of sections) section.open = false;
      }
      applyFilter();
    });
    filters.append(button);
  }
  search.addEventListener('input', applyFilter);
  controls.append(label, filters);
  container.replaceChildren(controls, results, noMatches);
  applyFilter();
}

function renderStaff(container, staff) {
  const cards = node('div', 'staff-grid');
  for (const master of staff) {
    const card = node('article', 'staff-card');
    if (master.avatar) {
      const photo = node('div', 'staff-photo');
      const img = node('img');
      img.loading = 'lazy';
      img.decoding = 'async';
      if (master.portrait) {
        img.srcset = master.portrait.url + ' 1x';
        img.style.maxWidth = Math.floor(master.portrait.width / 2) + 'px';
        img.style.maxHeight = Math.floor(master.portrait.height / 2) + 'px';
      } else {
        img.addEventListener('load', () => {
          img.style.maxWidth = Math.floor(img.naturalWidth / 2) + 'px';
          img.style.maxHeight = Math.floor(img.naturalHeight / 2) + 'px';
        }, { once: true });
      }
      img.src = master.avatar;
      img.alt = '';
      photo.append(img);
      card.append(photo);
    }
    const info = node('div', 'staff-info');
    info.append(node('h3', '', master.name));
    if (master.role) info.append(node('p', '', master.role));
    info.append(bookingLink(master.booking, 'Записаться', 'Выбрать мастера: ' + master.name));
    card.append(info);
    cards.append(card);
  }
  container.replaceChildren(cards);
}

const catalog = document.querySelector('[data-catalog]');
if (catalog) {
  const staff = document.querySelector('[data-staff]');
  const services = catalog.querySelector('[data-services]');
  const catalogUrl = catalog.dataset.catalogUrl || '/api/catalog/' + encodeURIComponent(catalog.dataset.catalog);
  fetch(catalogUrl, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(9500),
  }).then((response) => {
    if (!response.ok) throw new Error('Catalog unavailable');
    return response.json();
  }).then((data) => {
    if (data.groups?.length) renderServices(services, data.groups);
    if (data.staff?.length && !catalog.dataset.catalogUrl) renderStaff(staff, data.staff);
  }).catch(() => {
    // Direct links to YCLIENTS stay available during an upstream outage.
  });
}
