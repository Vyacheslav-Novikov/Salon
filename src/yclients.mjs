export const bookingSteps = {
  service: 'select-time',
  staff: 'select-services',
};

function displayText(value) {
  return typeof value === 'string' ? value.replace(/[–—]/g, '-').trim() : '';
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
  return new URL('company/' + branch.company + '/personal/' + bookingSteps[kind] + '?o=' + choice, branch.booking).href;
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
    const title = displayText(service.title);
    if (!id || !title || service.bookable === false || service.is_bookable === false) continue;
    const category = numericId(service.category_id) || 0;
    if (!groupLists.has(category)) groupLists.set(category, []);
    groupLists.get(category).push({
      id,
      title,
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
    const name = displayText(item.name);
    if (!id || !name || item.bookable === false || item.is_bookable === false) return [];
    const portrait = item.portrait;
    const hasLocalPhoto = portrait && new RegExp('^' + id + '-[a-f0-9]{12}\\.webp$').test(portrait.file) &&
      numericId(portrait.width) && numericId(portrait.height);
    return [{
      id,
      name,
      role: displayText(item.specialization) || displayText(item.position?.title),
      avatar: avatarSource(item.avatar_big) || avatarSource(item.avatar),
      ...(hasLocalPhoto ? { portrait: { url: '/media/team/' + portrait.file, width: portrait.width, height: portrait.height } } : {}),
      booking: selectedBooking(branch, 'staff', id),
    }];
  });
}

export function widgetPriceGroups(data, branch) {
  if (!Array.isArray(data?.groups)) return [];
  return data.groups.flatMap((group) => {
    const title = displayText(group.title);
    if (!title || !Array.isArray(group.services)) return [];
    const services = group.services.flatMap((item) => {
      const id = numericId(item.id);
      const title = displayText(item.title);
      const price = displayText(item.price).replace(/\s+/g, ' ');
      if (!id || !title || !price || price.length > 44) return [];
      return [{ id, title, priceLabel: price, booking: selectedBooking(branch, 'service', id) }];
    });
    return services.length ? [{ title, services }] : [];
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
