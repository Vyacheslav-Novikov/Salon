const dialog = document.querySelector('.booking-dialog');
const mobileMenu = document.querySelector('#mobile-nav');
const menuToggle = document.querySelector('.menu-toggle');
const branchesMenu = document.querySelector('.nav-branches');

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

function closeOutsideMenu(event) {
  const link = event.type === 'click' && event.target.closest('a');
  if (branchesMenu.open && (link || !branchesMenu.contains(event.target))) branchesMenu.open = false;
  if (!mobileMenu.hidden && (link || (!mobileMenu.contains(event.target) && !menuToggle.contains(event.target)))) {
    setMenu(false);
  }
}

document.addEventListener('click', closeOutsideMenu);
document.addEventListener('focusin', closeOutsideMenu);
matchMedia('(max-width: 860px)').addEventListener('change', () => {
  setMenu(false);
  branchesMenu.open = false;
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (!mobileMenu.hidden && !dialog?.open) {
    setMenu(false);
    menuToggle.focus();
  }
  if (branchesMenu.open) {
    branchesMenu.open = false;
    branchesMenu.querySelector('summary').focus();
  }
});

const bookingButton = document.querySelector('.editorial-actions .button, .cover-actions .button, .hero-actions .button-primary');
if (bookingButton && 'IntersectionObserver' in window) {
  const dock = document.querySelector('.mobile-book');
  new IntersectionObserver(([entry]) => {
    const visible = entry.intersectionRatio >= 0.5;
    dock.hidden = visible;
    document.body.classList.toggle('dock-hidden', visible);
  }, { rootMargin: '-61px 0px 0px', threshold: 0.5 }).observe(bookingButton);
}

function prepareMap(template) {
  // Keep the iframe outside the live document until a choice or a one-time request.
  const mapFrame = template.content.querySelector('iframe[data-map]');
  const mapLink = template.parentElement.querySelector('.map-external');
  const prompt = template.parentElement.querySelector('[data-map-prompt]');
  const once = prompt.querySelector('[data-map-once]');
  function showMap(enabled) {
    if (enabled && !mapFrame.isConnected) prompt.replaceWith(mapFrame);
    if (!enabled && mapFrame.isConnected) mapFrame.replaceWith(prompt);
  }
  once.hidden = false;
  once.addEventListener('click', () => {
    showMap(true);
    mapFrame.focus({ preventScroll: true });
  });
  const views = document.querySelectorAll('[data-map-view]');
  for (const link of views) {
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (mapFrame.src !== link.dataset.mapView) mapFrame.src = link.dataset.mapView;
      mapFrame.title = 'Яндекс Карты. ' + link.dataset.mapLabel;
      prompt.querySelector('[data-map-title]').textContent = link.dataset.mapLabel;
      mapLink.href = link.href;
      for (const filter of document.querySelectorAll('.map-filters a')) {
        if (filter.dataset.mapView === link.dataset.mapView) filter.setAttribute('aria-current', 'true');
        else filter.removeAttribute('aria-current');
      }
      if (link.hasAttribute('data-locate')) {
        (mapFrame.isConnected ? mapFrame : once).scrollIntoView({block: 'center', behavior: 'instant'});
      }
    });
  }
  return showMap;
}

function setupCookiePreferences() {
  const notice = document.querySelector('[data-cookie-notice]');
  const settings = document.querySelector('.cookie-dialog');
  const maps = Array.from(document.querySelectorAll('[data-map-template]'), prepareMap);
  const statuses = document.querySelectorAll('[data-cookie-status]');
  const base = new URL('.', import.meta.url).pathname;
  let lastSaved;

  function readChoice() {
    try {
      // The old value 1 only meant that the visitor had dismissed the notice.
      return document.cookie.match(/(?:^|;\s*)wow_notice=(maps-on|maps-off)(?:;|$)/)?.[1] ?? null;
    } catch {
      return null;
    }
  }

  function apply(next, saved = next) {
    lastSaved = saved;
    notice.hidden = next !== null;
    const message = next === 'maps-on' ? 'Автоматическая загрузка карт разрешена.'
      : next === 'maps-off' ? 'Карты загружаются только по запросу.' : 'Вы ещё не выбрали настройки cookie.';
    for (const status of statuses) {
      status.textContent = message + (saved !== next ? ' Браузер не сохранил выбор. Он действует только на этой странице.' : '');
    }
    for (const showMap of maps) showMap(next === 'maps-on');
  }

  for (const link of document.querySelectorAll('[data-cookie-settings]')) {
    if (typeof settings.showModal !== 'function') continue;
    link.hidden = false;
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      settings.showModal();
    });
  }
  for (const button of document.querySelectorAll('[data-cookie-choice]')) {
    button.addEventListener('click', () => {
      const next = button.dataset.cookieChoice;
      try {
        document.cookie = 'wow_notice=' + next + '; Max-Age=15552000; Path=' + base + '; SameSite=Lax' +
          (location.protocol === 'https:' ? '; Secure' : '');
      } catch { /* Apply this choice on the current page when storage is blocked. */ }
      if (settings.open) settings.close();
      apply(next, readChoice());
    });
  }
  function refresh() {
    const saved = readChoice();
    if (saved !== lastSaved) apply(saved);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) apply(readChoice());
  });
  apply(readChoice());
}

setupCookiePreferences();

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
  if (/косметолог|лица|лицо|сияния кожи|пилинги|инъекц|биоревитал/.test(title)) return 'Косметология';
  if (/массаж|шейно-воротник|обертыван|тел[оау]/.test(title)) return 'Массаж';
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
    const groupDirection = serviceDirection(group.title);
    const heading = node('summary', '', group.title);
    const list = node('div');
    const rows = [];
    for (const item of group.services) {
      const row = node('div', 'service-row');
      row.append(node('span', '', item.title), node('span', 'price', item.priceLabel || price(item.min, item.max)),
        bookingLink(item.booking, 'Записаться', 'Записаться на услугу «' + item.title + '»'));
      list.append(row);
      const direction = groupDirection || serviceDirection(item.title) || 'Другие услуги';
      if (item.isOffer) availableDirections.add('Акции');
      availableDirections.add(direction);
      rows.push({ element: row, name: normalized(item.title), direction, isOffer: item.isOffer });
    }
    section.append(heading, list);
    results.append(section);
    sections.push({ section, title: normalized(group.title), rows });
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
    const inCategory = row => selected === 'Все услуги' || row.direction === selected || (selected === 'Акции' && row.isOffer);
    const foundByName = query && sections.some(({ rows }) =>
      rows.some(row => inCategory(row) && row.name.includes(query)));
    let visible = 0;
    noMatches.textContent = query ? 'По этому запросу ничего не найдено. Попробуйте изменить поиск.' : 'В этом салоне сейчас нет доступных услуг выбранного направления.';
    for (const { section, title, rows } of sections) {
      const groupMatch = !foundByName && title.includes(query);
      let hasRows = false;
      for (const row of rows) {
        const matches = inCategory(row) && (groupMatch || row.name.includes(query));
        row.element.hidden = !matches;
        hasRows ||= matches;
      }
      section.hidden = !hasRows;
      section.open = hasRows && (query !== '' || selected !== 'Все услуги');
      if (hasRows) visible += 1;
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
      applyFilter();
    });
    filters.append(button);
  }
  search.addEventListener('input', applyFilter);
  controls.append(label, filters);
  container.replaceChildren(controls, results, noMatches);
  applyFilter();
}

const catalog = document.querySelector('[data-catalog]');
if (catalog) {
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
  }).catch(() => {
    // Direct links to YCLIENTS stay available during an upstream outage.
  });
}

// The link on each cover is also the fallback for browsers without dialog support.
const reels = document.querySelector('.reels');
if (reels) setupReels(reels);

function setupReels(section) {
  const strip = section.querySelector('.reel-strip');
  const cards = [...strip.querySelectorAll('.reel-card')];
  const tools = section.querySelector('.reel-tools');
  const player = section.querySelector('.reel-player');
  const video = player.querySelector('video');
  const error = player.querySelector('[role=status]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;

  // Native lazy loading skips fully clipped images until the first comparison.
  if ('IntersectionObserver' in window) {
    const covers = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      covers.disconnect();
      for (const image of strip.querySelectorAll('.reel-before')) image.loading = 'eager';
    }, { rootMargin: '600px 0px' });
    covers.observe(strip);
  }

  tools.hidden = false;
  const modes = tools.querySelectorAll('[data-look]');
  for (const mode of modes) {
    mode.addEventListener('click', () => {
      for (const button of modes) button.setAttribute('aria-pressed', String(button === mode));
      strip.classList.toggle('show-before', mode.dataset.look === 'before');
    });
  }

  const distance = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const scrollToCard = index => {
    strip.scrollTo({ left: index * distance(), behavior: motion.matches ? 'instant' : 'smooth' });
  };
  const arrows = tools.querySelectorAll('[data-step]');
  function updateArrows() {
    arrows[0].disabled = strip.scrollLeft < 2;
    arrows[1].disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;
  }
  for (const button of arrows) {
    button.addEventListener('click', () => {
      const first = Math.round(strip.scrollLeft / distance());
      scrollToCard(first + Number(button.dataset.step));
    });
  }
  strip.addEventListener('scroll', updateArrows, { passive: true });
  new ResizeObserver(updateArrows).observe(strip);
  updateArrows();

  if (typeof player.showModal !== 'function') return;
  function play(index) {
    current = (index + cards.length) % cards.length;
    const card = cards[current];
    error.hidden = true;
    player.querySelector('.film-index').textContent = (current + 1) + ' / ' + cards.length;
    player.querySelector('#film-name').textContent = card.querySelector('strong').textContent;
    error.querySelector('a').href = card.href;
    video.poster = card.querySelector('img').src;
    video.src = card.href;
    if (!player.open) player.showModal();
    // Autoplay restrictions can still apply in low power mode. Keep native controls.
    video.play().catch(() => {});
  }
  cards.forEach((card, index) => {
    card.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
      event.preventDefault();
      play(index);
    });
  });
  video.addEventListener('error', () => {
    if (player.open && video.hasAttribute('src')) error.hidden = false;
  });
  for (const button of player.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => play(current + Number(button.dataset.step)));
  }
  player.addEventListener('keydown', event => {
    if (event.target === video || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      play(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  let startTouch;
  player.addEventListener('touchstart', event => {
    const point = event.touches[0];
    const frame = video.getBoundingClientRect();
    startTouch = event.touches.length === 1 && point.clientY > frame.top && point.clientY < frame.bottom - 75 ? point : null;
  }, { passive: true });
  player.addEventListener('touchend', event => {
    if (!startTouch || event.touches.length) return;
    const point = event.changedTouches[0];
    const dx = point.clientX - startTouch.clientX;
    if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(point.clientY - startTouch.clientY)) play(current + (dx < 0 ? 1 : -1));
    startTouch = null;
  }, { passive: true });
  function stop() {
    video.pause();
    video.removeAttribute('src');
    video.removeAttribute('poster');
    video.load();
  }
  player.querySelector('.icon-button').addEventListener('click', () => player.close());
  player.querySelector('.film-actions a').addEventListener('click', () => {
    stop();
    player.close();
  });
  player.addEventListener('click', event => {
    if (event.target !== player) return;
    const box = player.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) player.close();
  });
  player.addEventListener('close', () => {
    if (!player.open && video.hasAttribute('src')) stop();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && player.open) video.pause();
  });
}
