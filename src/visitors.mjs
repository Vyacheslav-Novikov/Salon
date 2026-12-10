import { branches, networkBooking } from './data.mjs';
import { icon } from './icons.mjs';

export const escape = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export function salonMap(locations = branches) {
  const markerList = locations.map(b => '<li data-coordinates="' + b.latitude + ',' + b.longitude + '"><strong>' + b.name + '</strong><span>' + b.address + '</span><a href="/' + b.slug + '">О салоне</a><a href="' + b.map + '">Маршрут</a></li>').join('');
  const coords = locations.length === 1 ? locations[0].latitude + ',' + locations[0].longitude : 'all';
  return '<div class="map-block"><div class="salon-map" data-map="' + coords + '" aria-label="Расположение салонов на карте Санкт-Петербурга"></div><ul hidden data-map-markers>' + markerList + '</ul><noscript><a class="text-link" href="' + locations[0].map + '">Открыть Яндекс Карты</a></noscript></div>';
}

export function contactList() {
  return '<div class="contact-list">' + branches.map(b => `<article id="address-${b.slug}">
    <p class="metro">${icon('pin', 15)} м. ${b.metro}</p><h2><a href="/${b.slug}">${b.address}</a></h2>
    <p>Ежедневно 10:00-22:00</p><a class="contact-tel" href="tel:+${b.phone.replace(/\D/g,'')}">${b.phone}</a>
    <div class="contact-actions"><a href="${b.map}" data-locate="${b.latitude},${b.longitude}">На карте</a>
    <a href="${b.map}">Маршрут</a><a href="${b.booking}">Записаться</a></div></article>`).join('') + '</div>';
}

export function staffCards(staff, branch, showBranch = false) {
  if (!staff?.length) return '<a class="text-link" href="' + networkBooking + 'company/' + branch.company + '/personal/select-master">Выбрать мастера в YCLIENTS</a>';
  return '<div class="person-grid">' + staff.map(p => {
    const firstSentence = p.role.split(/\.\s+/u)[0].replace(/\.$/, '');
    const initials = p.name.split(/\s+/).slice(0, 2).map(part => part[0]).join('');
    const portrait = p.avatar ? '<img src="' + escape(p.avatar) + '" alt="" loading="lazy" decoding="async">' : '<span aria-hidden="true">' + escape(initials) + '</span>';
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
    <article><small>Первый визит</small><h3>100% стоимости услуги в бонусах</h3><p>Бонусами можно оплатить до 30% стоимости услуг во второй визит в течение 45 дней. Предложение действует на услуги по основному прайсу.</p><a class="text-link" href="/cashback">Условия кешбэка</a></article>
    <article><small>В этом месяце</small><h3>Календарь акций</h3><p>Салон собирает сезонные предложения по датам. В календаре указаны процедуры, скидки и сроки.</p><a class="text-link" href="/calendar">Открыть календарь</a></article>
    <article><small>Для постоянных гостей</small><h3>Предложения салонов</h3><a class="text-link" href="/salesclients">Посмотреть акции</a></article></div></div>`;
}
