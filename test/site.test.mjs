import assert from 'node:assert/strict';
import test from 'node:test';
import app from '../dist/server/index.js';
import { branches } from '../src/data.mjs';
import { availableStaff, selectedBooking, serviceGroups, widgetPriceGroups } from '../src/yclients.mjs';

const preview = 'https://preview.example';
const request = (path, host = preview) => app.fetch(new Request(host + path));

test('price cards link to each price list and certificate links open the matching offer', async () => {
  const services = await (await request('/uslugi')).text();
  for (const branch of branches) {
    assert.ok(services.includes('href="/' + branch.slug + '#price">Прайс салона</a>'));
  }
  const home = await (await request('/')).text();
  assert.equal(home.match(/href="\/calendar#certificates"/g)?.length, 2);
  const calendar = await (await request('/calendar')).text();
  assert.ok(calendar.includes('id="certificates"'));
  assert.ok(calendar.includes('href="/kontakty#salon-contacts"'));
  assert.ok((await (await request('/kontakty')).text()).includes('id="salon-contacts"'));
});

test('recognises offers by category or whole word in a service name across both price sources', () => {
  const services = [
    { id: 12, title: 'Наращивание ресниц Акция', category_id: 1, price: '1 500 ₽' },
    { id: 13, title: 'Безоперационная липосакция', category_id: 1, price: '1 700 ₽' },
    { id: 14, title: 'Пилинг', category_id: 2, price: '2 000 ₽' },
  ];
  const categories = [{ id: 1, title: 'Услуги' }, { id: 2, title: 'АКЦИИ' }];
  const groups = categories.map(category => ({
    ...category, services: services.filter(item => item.category_id === category.id),
  }));
  for (const catalog of [widgetPriceGroups({ groups }, branches[0]), serviceGroups({ categories, services }, branches[0])]) {
    const offers = catalog.flatMap(group => group.services).filter(item => item.isOffer);
    assert.deepEqual(offers.map(item => item.id), [12, 14]);
  }
});

test('serves the four branch pages and their booking links', async () => {
  for (const branch of branches) {
    const result = await request('/' + branch.slug);
    assert.equal(result.status, 200);
    assert.equal(result.headers.get('X-Robots-Tag'), 'noindex');
    const html = await result.text();
    assert.ok(html.includes(branch.booking));
    assert.ok(html.includes('data-map="' + branch.latitude + ',' + branch.longitude + '"'));
    assert.ok(html.includes('"@type":"BeautySalon"'));
    assert.doesNotMatch(html, /[–—]/);
  }
});

test('serves versioned home resources with appropriate types', async () => {
  const home = await (await request('/')).text();
  assert.match(home, /site\.js\?v=[a-f0-9]{12}/);
  assert.match(home, /styles\.css\?v=[a-f0-9]{12}/);
  for (const [path, type] of [
    ['/styles.css', 'text/css'], ['/fonts.css', 'text/css'], ['/site.js', 'text/javascript'],
    ['/media/hero.webp', 'image/webp'], ['/media/hero-mobile.webp', 'image/webp'],
  ]) {
    const result = await request(path);
    assert.equal(result.status, 200);
    assert.ok(result.headers.get('Content-Type').startsWith(type));
  }
});

test('sets production canonical routes and keeps legacy documents available', async () => {
  const sitemap = await (await request('/sitemap.xml')).text();
  assert.match(sitemap, /<loc>https:\/\/artstyle4you\.ru\/peredovikov<\/loc>/);
  assert.doesNotMatch(sitemap, /example|\/zapis</);
  assert.equal((await request('/price')).headers.get('Location'), preview + '/uslugi');
  assert.equal((await request('/onlinerezerved')).headers.get('Location'), preview + '/zapis');
  assert.equal((await request('/pravila', 'https://artstyle4you.ru')).headers.get('Location'), 'https://project4327755.tilda.ws/pravila');
  assert.equal((await request('/filial-ne-sushestvuet')).status, 404);
});

test('preserves the selected service and uses prices and public avatars from YCLIENTS', () => {
  const [branch] = branches;
  const groups = serviceGroups({
    categories: [{ id: 10, title: 'Маникюр' }],
    services: [{ id: 2041000, title: 'Маникюр с покрытием', category_id: 10, price_min: '2300', price_max: 2900 }],
  }, branch);
  assert.equal(groups[0].services[0].min, 2300);
  assert.equal(groups[0].services[0].booking, 'https://n9005.yclients.com/company/28553/personal/select-time?o=m-1s2041000');
  assert.equal(selectedBooking(branch, 'staff', 42), 'https://n9005.yclients.com/company/28553/personal/select-services?o=m42');
  assert.equal(availableStaff([{ id: 42, name: 'Мастер', avatar: 'https://assets.yclients.com/master.webp' }], branch)[0].avatar,
    'https://assets.yclients.com/master.webp');
});

test('shows the public price list without a token, even if GitHub is unavailable', async (context) => {
  context.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }));
  for (const branch of branches) {
    const result = await request('/api/catalog/' + branch.slug);
    const data = await result.json();
    assert.equal(result.status, 200);
    assert.equal(data.available, true);
    const services = data.groups.flatMap((group) => group.services);
    assert.ok(services.length);
    const item = services[0];
    assert.ok(item.priceLabel);
    assert.equal(new URL(item.booking).hostname, new URL(branch.booking).hostname);
    assert.equal(new URL(item.booking).searchParams.get('o'), 'm-1s' + item.id);
    const page = await (await request('/' + branch.slug)).text();
    assert.ok(page.includes('o=m-1s' + item.id));
  }
});

test('contacts, offers, cookie information and teams have standalone pages', async () => {
  const home = await (await request('/')).text();
  for (const path of ['/kontakty', '/akcii', '/cookies', '/mastera']) {
    assert.ok(home.includes('href="' + path + '"'));
    assert.equal((await request(path)).status, 200);
  }
  assert.doesNotMatch(home, /От новой стрижки/);
  const contacts = await (await request('/kontakty')).text();
  const team = await (await request('/mastera')).text();
  const offers = await (await request('/akcii')).text();
  for (const b of branches) {
    assert.ok(contacts.includes('data-locate="' + b.latitude + ',' + b.longitude + '"'));
    assert.ok(team.includes('id="team-' + b.slug + '"'));
    assert.ok(team.includes('n9005.yclients.com/company/' + b.company + '/personal/select-services?o=m'));

  }
  assert.ok(offers.includes('href="/calendar"'));
  assert.match(team, /<img src="https:\/\/assets\.yclients\.com\/masters\//);
});

test('desktop, hero, footer and mobile booking buttons open the intended YCLIENTS screen', async () => {
  const network = 'https://n9005.yclients.com/select-city/1/select-branch?previousStepUrl=%2Fcompany%2F28553%2Fpersonal%2Fmenu%3Fo%3D&o=';
  const locations = { peredovikov: 28553, kondratevskiy: 214889, lyzhnyy: 649092, bryantseva: 881357 };
  const routes = ['/', '/akcii', '/mastera', '/kontakty', '/uslugi', '/cashback', ...Object.keys(locations).map(slug => '/' + slug)];
  for (const path of routes) {
    const html = await (await request(path)).text();
    const company = locations[path.slice(1)];
    const expected = company ? 'https://n9005.yclients.com/company/' + company + '/personal/menu?o=' : network;
    const buttons = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
      .filter(([, , content]) => ['Онлайн-запись', 'Записаться онлайн'].includes(content.replace(/<[^>]*>/g, '').trim()));
    assert.ok(buttons.length >= 3, path);
    for (const [, href] of buttons) assert.equal(href.replaceAll('&amp;', '&'), expected, path);
    assert.doesNotMatch(html, /href="https:\/\/n\d+\.yclients\.(?:ru|com)\/?"/);
  }
});

test('embeds Russian Yandex maps with the four branch points and individual branch views', async () => {
  for (const [path, points] of [['/', branches], ['/kontakty', branches], ...branches.map(branch => ['/' + branch.slug, [branch]])]) {
    const html = await (await request(path)).text();
    const iframe = html.match(/<iframe class="salon-map"[^>]+>/)?.[0];
    assert.ok(iframe, path);
    const url = new URL(iframe.match(/src="([^"]+)"/)[1].replaceAll('&amp;', '&'));
    assert.equal(url.origin + url.pathname, 'https://yandex.ru/map-widget/v1/');
    assert.equal(url.searchParams.get('lang'), 'ru_RU');
    assert.deepEqual(url.searchParams.get('pt').split('~').map(item => item.split(',').slice(0,2).join(',')), points.map(b => `${b.longitude},${b.latitude}`));
    assert.doesNotMatch(html, /OpenStreetMap|Leaflet/i);
  }
});

test('serves every promotion and the published rules for each location locally', async () => {
  for (const slug of ['cashback', 'salesandbonus', 'salesclients', 'newclients', 'calendar', 'salesmonths']) {
    const res = await request('/' + slug);
    assert.equal(res.status, 200, slug);
    const html = await res.text();
    assert.match(html, /class="offer-detail"/);
    assert.doesNotMatch(html.match(/<main[^>]*>([\s\S]+?)<\/main>/)[1], /tilda\.ws/i);
    assert.doesNotMatch(html, /[–—]/);
  }
  const rules = await (await request('/salesandbonus')).text();
  for (const branch of branches) {
    const path = '/conditions/' + branch.slug + '.pdf';
    assert.ok(rules.includes('href="' + path + '"'));
    const pdf = await request(path);
    assert.equal(pdf.headers.get('Content-Type'), 'application/pdf');
    assert.equal((await pdf.text()).slice(0,5), '%PDF-');
  }
});
