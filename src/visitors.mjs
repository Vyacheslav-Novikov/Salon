import { branches, bookingOrigin } from './data.mjs';
import { icon } from './icons.mjs';

export const escape = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

function yandexMapUrl(locations, widget = true) {
  const points = locations.map((branch, index) => `${branch.longitude},${branch.latitude},pm2grm${index + 1}`);
  const single = locations.length === 1;
  const center = single ? `${locations[0].longitude},${locations[0].latitude}` : '30.33508,59.98757';
  const url = new URL(widget ? 'https://yandex.ru/map-widget/v1/' : 'https://yandex.ru/maps/');
  url.search = new URLSearchParams({lang: 'ru_RU', ll: center, z: single ? '16' : '10', pt: points.join('~')});
  return url.href;
}

export function salonMap(locations = branches) {
  const single = locations.length === 1;
  const coords = single ? `${locations[0].latitude},${locations[0].longitude}` : 'all';
  const title = single ? `Салон, ${locations[0].address}` : 'Четыре салона WOW FOR YOU в Санкт-Петербурге';
  const viewLink = (label, group, active = false) => `<a href="${escape(yandexMapUrl(group, false))}" data-map-view="${escape(yandexMapUrl(group))}" data-map-label="${escape(label)}"${active ? ' aria-current="true"' : ''}>${label}</a>`;
  const filters = single ? '' : `<nav class="map-filters" aria-label="Показать на карте">${viewLink('Все салоны', locations, true)}${locations.map(b => viewLink(b.name, [b])).join('')}</nav>`;
  return `<div class="map-block">${filters}<iframe class="salon-map" data-map="${coords}" title="Яндекс Карты. ${escape(title)}" src="${escape(yandexMapUrl(locations))}" loading="lazy" allowfullscreen></iframe>
    <a class="map-external text-link" href="${escape(single ? locations[0].map : yandexMapUrl(locations, false))}">Открыть в Яндекс Картах</a></div>`;
}

export function contactList() {
  return '<div class="contact-list" id="salon-contacts">' + branches.map(b => `<article id="address-${b.slug}">
    <p class="metro">${icon('pin', 15)} м. ${b.metro}</p><h2><a href="/${b.slug}">${b.address}</a></h2>
    <p>Ежедневно 10:00-22:00</p><a class="contact-tel" href="tel:+${b.phone.replace(/\D/g,'')}">${b.phone}</a>
    <div class="contact-actions"><a href="${b.map}" data-locate="${b.latitude},${b.longitude}" data-map-view="${escape(yandexMapUrl([b]))}" data-map-label="${b.name}">На карте</a>
    <a href="${escape(b.route)}">Маршрут</a><a href="${b.booking}">Записаться</a></div></article>`).join('') + '</div>';
}

export function staffCards(staff, branch, showBranch = false) {
  if (!staff?.length) return '<a class="text-link" href="' + bookingOrigin + '/company/' + branch.company + '/personal/select-master">Выбрать мастера в YCLIENTS</a>';
  return '<div class="person-grid">' + staff.map(p => {
    const firstSentence = p.role.split(/\.\s+/u)[0].replace(/\.$/, '');
    const initials = p.name.split(/\s+/).slice(0, 2).map(part => part[0]).join('');
    const preferred = p.portrait ? ' srcset="' + escape(p.portrait.url) + ' 1x" style="max-width:' + Math.floor(p.portrait.width / 2) + 'px;max-height:' + Math.floor(p.portrait.height / 2) + 'px"' : '';
    const portrait = p.avatar ? '<img src="' + escape(p.avatar) + '"' + preferred + ' alt="" loading="lazy" decoding="async">' : '<span aria-hidden="true">' + escape(initials) + '</span>';
    return `<article class="person"><a class="person-photo" href="${escape(p.booking)}" aria-label="Записаться к мастеру ${escape(p.name)}">${portrait}</a>
      <div class="person-info">${showBranch ? '<small>' + branch.name + '</small>' : ''}<h3>${escape(p.name)}</h3><p>${escape(firstSentence)}</p>
      <a class="text-link" href="${escape(p.booking)}">Записаться к мастеру</a></div></article>`;
  }).join('') + '</div>';
}

export function branchTeam(staff, branch) {
  if (!staff?.length) return staffCards([], branch);
  const more = staff.slice(4);
  return staffCards(staff.slice(0, 4), branch) + (more.length ? '<details class="team-more"><summary>Все мастера салона (' + staff.length + ')</summary>' + staffCards(more, branch) + '</details>' : '');
}

export function offerList() {
  return `<div class="offers-layout"><div class="offer-photo"><img src="/media/offers.webp" alt="" loading="lazy"></div><div class="offer-list">
    <article><small>Первый визит</small><h3>100% стоимости услуги в бонусах</h3><p>В течение 45 дней после первого визита бонусами можно оплатить до 30% стоимости другой услуги при втором посещении. Предложение действует на услуги по основному прайсу.</p><a class="text-link" href="/cashback">Условия кешбэка</a></article>
    <article><h3>Календарь акций</h3><p>Сезонные цены на уход за волосами, массаж и косметологию. В календаре можно посмотреть, в какие дни действует каждое предложение.</p><a class="text-link" href="/calendar">Открыть календарь</a></article>
    <article><small>Для постоянных гостей</small><h3>Предложения салонов</h3><a class="text-link" href="/salesclients">Посмотреть акции</a></article></div></div>`;
}
