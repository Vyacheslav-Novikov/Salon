export const bookingSteps = {
  service: 'select-time',
  staff: 'select-services',
};

function displayText(value) {
  return typeof value === 'string' ? value.replace(/[\u2012-\u2015\u2212]/g, '-').replace(/\s+/g, ' ').trim() : '';
}

function isOffer(category, service) {
  return /(?:^|[^а-яё])(?:акция|акции|скидка|скидки)(?![а-яё])/iu.test(category + ' ' + service);
}

// Apply verified wording corrections only to the public labels. Booking IDs and prices come from the source.
function serviceLabel(value) {
  const text = displayText(value);
  if (text === '2часа СЧАСТЬЯ( 60мин классического массажа+пилинг тела+обертывание+чайная церемония)') {
    return '2 часа счастья (60 мин классического массажа, пилинг тела, обёртывание и чайная церемония)';
  }
  if (text === 'КОМБО лазерная эпиляция "Все тело" (руки полностью + ноги полностью + тотальное бикини + подмышки + ягодицы') {
    return 'Комбо: лазерная эпиляция «Всё тело» (руки полностью + ноги полностью + тотальное бикини + подмышки + ягодицы)';
  }
  return text
    .replace(/Топ-стилис$/, 'Топ-стилист')
    .replace(/нарощенных/gi, 'наращённых')
    .replace(/с покрытием гель лак/g, 'с покрытием гель-лаком')
    .replace(/до 3-х недель/g, 'до 3 недель')
    .replace(/(\d)мин(?=\s|$|\))/, '$1 мин')
    .replace(/(\d+)(?:р)(?=\s|$)/g, (_, n) => Number(n).toLocaleString('ru-RU') + ' ₽')
    .replace('ресниц 1 900 ₽ Вместо', 'ресниц за 1 900 ₽ вместо')
    .replace(/(?<=[а-яё])\+(?=[а-яё])/giu, ' + ')
    .replace(/^СПА[ -]+(?:уход|процедура|программа)/, label => 'Спа-' + label.split(/[ -]+/)[1])
    .replaceAll('СПА уход', 'спа-уход')
    .replaceAll('Смарт педикюр', 'Смарт-педикюр')
    .replaceAll('К18', 'K18')
    .replaceAll('СТИЛИСТ', 'Стилист')
    .replaceAll('ЭКСПЕРТ', 'Эксперт')
    .replace(/\s+,\s*(?=[а-яё])/giu, ', ')
    .replace(/^Комплекс Комбинированная чистка лица \+ пилинг BioRePeel (\d+) вместо (\d+)$/,
      (_, price, regular) => 'Комбинированная чистка лица + пилинг BioRePeel за ' +
        Number(price).toLocaleString('ru-RU') + ' ₽ вместо ' + Number(regular).toLocaleString('ru-RU') + ' ₽')
    .replace(/ресниц объем ([123])\.5\s*D/g, 'ресниц, объём $1,5D')
    .replaceAll('Бикини дизайн', 'Бикини-дизайн')
    .replaceAll('лифтинг процедура', 'лифтинг-процедура')
    .replaceAll('Топ-Стилист', 'Топ-стилист')
    .replaceAll('Стажер', 'Стажёр')
    .replaceAll('уход Клеточное дыхание', 'уход «Клеточное дыхание»')
    .replaceAll('лица Фарфоровая куколка', 'лица «Фарфоровая куколка»')
    .replaceAll('для рук Загадай желание', 'для рук «Загадай желание»')
    .replace(/"\s*([^"]+?)\s*"/g, '«$1»');
}

function roleLabel(value) {
  return displayText(value)
    .replace(/^Cтилист/, 'Стилист')
    .replace(/^ТОП-/, 'Топ-')
    .replaceAll('Топ- стилист', 'Топ-стилист')
    .replaceAll('Эксперт- массажист', 'Эксперт-массажист')
    .replace(/^(Мастер|Стилист) парикмахер(?=,|$)/, '$1-парикмахер')
    .replace('Мастер маникюра и педикюру', 'Мастер маникюра и педикюра')
    .replace('Массажист ручные техники массажа', 'Массажист, ручные техники массажа')
    .replace('Топ-специалист Массажист', 'Топ-специалист по массажу')
    .replace(/ с опытом с (\d{4}) года/, ', в профессии с $1 года')
    .replace('С 2005 года в обучение в центре GOLDWELL и на десятках профильных семинаров.', 'Прошла обучение в центре GOLDWELL и на профильных семинарах.');
}

function numericId(value) {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function cost(value) {
  if (value === '' || value == null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

export function selectedBooking(branch, kind, id) {
  const choice = kind === 'service' ? 'm-1s' + id : 'm' + id;
  return new URL('/company/' + branch.company + '/personal/' + bookingSteps[kind] + '?o=' + choice, branch.booking).href;
}

function avatarSource(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    const cdn = /(^|\.)yclients\.(com|ru)$/.test(url.hostname);
    return cdn && url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

export function serviceGroups(data, branch) {
  const categories = new Map();
  const groupLists = new Map();
  for (const category of data.category || data.categories || []) {
    const id = numericId(category.id);
    const title = displayText(category.title);
    if (id && title) categories.set(id, title);
  }
  for (const service of data.services || []) {
    const id = numericId(service.id);
    const title = serviceLabel(service.title);
    if (!id || !title || service.bookable === false || service.is_bookable === false) continue;
    const category = numericId(service.category_id) || 0;
    if (!groupLists.has(category)) groupLists.set(category, []);
    groupLists.get(category).push({
      id,
      title,
      isOffer: isOffer(categories.get(category) || '', title),
      min: cost(service.price_min),
      max: cost(service.price_max),
      booking: selectedBooking(branch, 'service', id),
    });
  }
  const ordered = new Set([...categories.keys(), ...groupLists.keys()]);
  return [...ordered].filter((id) => groupLists.has(id)).map((id) => ({
    title: categories.get(id) || 'Другие услуги',
    services: groupLists.get(id),
  }));
}

export function availableStaff(data, branch) {
  const entries = Array.isArray(data) ? data : data.staff || [];
  return entries.flatMap((item) => {
    const id = numericId(item.id);
    const name = displayText(item.name).replace(/^Лапшина Илона алексеевна$/, 'Лапшина Илона Алексеевна');
    if (!id || !name || item.bookable === false || item.is_bookable === false) return [];
    const portrait = item.portrait;
    const hasLocalPhoto = portrait && new RegExp('^' + id + '-[a-f0-9]{12}\\.webp$').test(portrait.file) &&
      numericId(portrait.width) && numericId(portrait.height);
    return [{
      id,
      name,
      role: roleLabel(item.specialization) || roleLabel(item.position?.title),
      avatar: avatarSource(item.avatar_big) || avatarSource(item.avatar),
      ...(hasLocalPhoto ? { portrait: { url: '/media/team/' + portrait.file, width: portrait.width, height: portrait.height } } : {}),
      booking: selectedBooking(branch, 'staff', id),
    }];
  });
}

export function widgetPriceGroups(data, branch) {
  if (!Array.isArray(data?.groups)) return [];
  return data.groups.flatMap((group) => {
    const category = displayText(group.title);
    if (!category || !Array.isArray(group.services)) return [];
    const services = group.services.flatMap((item) => {
      const id = numericId(item.id);
      const title = serviceLabel(item.title);
      const price = displayText(item.price).replace(/\s+/g, ' ');
      if (!id || !title || !price || price.length > 44) return [];
      return [{ id, title, isOffer: isOffer(category, title), priceLabel: price, booking: selectedBooking(branch, 'service', id) }];
    });
    return services.length ? [{ title: category, services }] : [];
  });
}

async function yclients(endpoint, partnerToken) {
  const response = await fetch('https://api.yclients.ru/api/v1/' + endpoint, {
    headers: {
      Accept: 'application/vnd.yclients.v2+json',
      Authorization: 'Bearer ' + partnerToken,
    },
    signal: AbortSignal.timeout(6500),
    redirect: 'error',
  });
  if (!response.ok) throw new Error('YCLIENTS HTTP ' + response.status);
  const result = await response.json();
  if (!result.success || !result.data) throw new Error('YCLIENTS response unavailable');
  return result.data;
}

export async function readCatalog(branch, partnerToken) {
  if (!partnerToken) return null;
  const result = await Promise.allSettled([
    yclients('book_services/' + branch.company + '?without_seances=1', partnerToken)
      .then((data) => serviceGroups(data, branch)),
    yclients('book_staff/' + branch.company + '?without_seances=1', partnerToken)
      .then((data) => availableStaff(data, branch)),
  ]);
  if (result.every(({ status }) => status === 'rejected')) return null;
  const [services, staff] = result;
  return { groups: services.value || [], staff: staff.value || [], complete: result.every(({ status }) => status === 'fulfilled') };
}
