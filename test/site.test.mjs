import assert from 'node:assert/strict';
import test from 'node:test';
import app from '../dist/server/index.js';
import { branches, stories } from '../src/data.mjs';
import { serviceGroups, widgetPriceGroups } from '../src/yclients.mjs';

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

test('preserves the service and opens the branch calendar without a chosen staff member', () => {
  const [branch] = branches;
  const groups = serviceGroups({
    categories: [{ id: 10, title: 'Маникюр' }],
    services: [{ id: 2041000, title: 'Маникюр с покрытием', category_id: 10, price_min: '2300', price_max: 2900 }],
  }, branch);
  assert.equal(groups[0].services[0].min, 2300);
  assert.equal(groups[0].services[0].booking, 'https://n1938485.yclients.ru/company/28553/personal/select-time?o=m-1s2041000');
});

test('retired staff URLs redirect to services and staff profiles stay out of the site', async () => {
  for (const path of ['/mastera', '/mastera/']) {
    const result = await request(path);
    assert.equal(result.status, 301);
    assert.equal(result.headers.get('Location'), preview + '/uslugi');
  }
  const sitemap = await (await request('/sitemap.xml')).text();
  assert.doesNotMatch(sitemap, /mastera/);
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]).pathname);
  assert.ok(paths.length > 0);
  for (const path of [...paths, '/zapis', '/404', '/site.js']) {
    const text = await (await request(path)).text();
    assert.doesNotMatch(text, /\/mastera|#masters|data-staff|\/media\/team|\/masters\/|id="(?:masters|team)"|select-master|[?&]o=m\d|выбрать мастера|к (?:выбранному )?мастеру|>Мастера<|Вся команда/i, path);
  }
});

test('the connected catalog only fetches services and only returns service data', async (context) => {
  const calls = [];
  context.mock.method(globalThis, 'fetch', async url => {
    calls.push(url);
    return Response.json({ success: true, data: { services: [{ id: 45, title: 'Стрижка', price_min: 1200 }] } });
  });
  const response = await app.fetch(new Request(preview + '/api/catalog/peredovikov'), { YCLIENTS_PARTNER_TOKEN: 'test' });
  assert.deepEqual(calls, ['https://api.yclients.ru/api/v1/book_services/28553?without_seances=1']);
  const data = await response.json();
  assert.deepEqual(Object.keys(data).sort(), ['available', 'groups']);
  assert.equal(data.groups[0].services[0].booking, 'https://n1938485.yclients.ru/company/28553/personal/select-time?o=m-1s45');
});

test('shows the public price list without a token, even if GitHub is unavailable', async (context) => {
  context.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }));
  for (const branch of branches) {
    const result = await request('/api/catalog/' + branch.slug);
    const data = await result.json();
    assert.equal(result.status, 200);
    assert.equal(data.available, true);
    assert.equal('staff' in data, false);
    const services = data.groups.flatMap((group) => group.services);
    assert.ok(services.length);
    for (const service of services) {
      assert.equal(new URL(service.booking).searchParams.get('o'), 'm-1s' + service.id);
    }
    const item = services[0];
    assert.ok(item.priceLabel);
    assert.equal(new URL(item.booking).hostname, new URL(branch.booking).hostname);
    assert.equal(new URL(item.booking).searchParams.get('o'), 'm-1s' + item.id);
    const page = await (await request('/' + branch.slug)).text();
    assert.ok(page.includes('o=m-1s' + item.id));
  }
});

test('contacts, offers and cookie information have standalone pages', async () => {
  const home = await (await request('/')).text();
  for (const path of ['/kontakty', '/akcii', '/cookies']) {
    assert.ok(home.includes('href="' + path + '"'));
    assert.equal((await request(path)).status, 200);
  }
  assert.doesNotMatch(home, /От новой стрижки/);
  const contacts = await (await request('/kontakty')).text();
  const offers = await (await request('/akcii')).text();
  for (const b of branches) {
    assert.ok(contacts.includes('data-locate="' + b.latitude + ',' + b.longitude + '"'));
  }
  assert.ok(offers.includes('href="/calendar"'));
});

test('general booking opens four salons, each branch goes straight to its own services', async () => {
  const locations = { peredovikov: [1938485,28553], kondratevskiy: [1938486,214889], lyzhnyy: [1938621,649092], bryantseva: [1938624,881357] };
  const urls = Object.fromEntries(Object.entries(locations).map(([slug, [widget, company]]) =>
    [slug, 'https://n' + widget + '.yclients.ru/company/' + company + '/personal/select-services?o=m-1']));
  const routes = ['/', '/akcii', '/kontakty', '/uslugi', '/cashback', '/pricevolosy', '/zapis', ...Object.keys(locations).map(slug => '/' + slug)];
  for (const path of routes) {
    const html = await (await request(path)).text();
    const direct = urls[path.slice(1)];
    const buttons = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
      .filter(([, , content]) => ['Онлайн-запись', 'Записаться онлайн'].includes(content.replace(/<[^>]*>/g, '').trim()));
    assert.ok(buttons.length >= 3, path);
    for (const [button, href] of buttons) {
      assert.equal(href, direct || '/zapis', path);
      assert.equal(button.includes('data-book-open'), !direct);
    }
    if (direct) {
      assert.doesNotMatch(html, /data-book-open|<dialog class="booking-dialog"/);
    } else {
      const dialog = html.match(/<dialog class="booking-dialog"[^>]*>([\s\S]+?)<\/dialog>/)?.[1];
      assert.ok(dialog, path);
      assert.deepEqual([...dialog.matchAll(/href="([^"]+)"/g)].map(m=>m[1]), Object.values(urls));
    }
    assert.doesNotMatch(html, /n9005\.yclients|personal\/menu|select-master/);
  }
});

test('the video gallery keeps the booking context without preloading movies', async () => {
  const videos = stories.map(story => story.slug);
  assert.equal(new Set(videos).size, 7);
  for (const path of ['/', '/pricevolosy', ...branches.map(branch => '/' + branch.slug)]) {
    const html = await (await request(path)).text();
    const gallery = html.match(/<section id="video"[^>]*>([\s\S]+?)<\/section>/)?.[1];
    assert.ok(gallery, path);
    assert.equal(html.match(/href="#video"/g)?.length, 2, path);
    assert.deepEqual([...gallery.matchAll(/href="\/media\/stories\/([\w-]+)\.mp4"/g)].map(match => match[1]), videos);
    assert.deepEqual([...gallery.matchAll(/src="\/media\/stories\/([\w-]+)\.webp"/g)].map(match => match[1]),
      videos.flatMap(slug => [slug, slug + '-before']));
    assert.match(gallery, /<video [^>]*controls playsinline preload="none"/);
    assert.doesNotMatch(gallery, /<video [^>]*(src=|autoplay)|<source /);
    const target = branches.find(branch => '/' + branch.slug === path)?.booking || '/zapis';
    assert.equal(gallery.match(/class="film-actions"[\s\S]*?<a [^>]*href="([^"]+)"/)?.[1], target, path);
  }
  const otherPage = await (await request('/akcii')).text();
  assert.equal(otherPage.match(/href="\/#video"/g)?.length, 2);
  assert.doesNotMatch(otherPage, /<video\b/);
});

test('keeps the Russian Yandex maps inert before a choice, including individual branch views', async () => {
  for (const [path, points] of [['/', branches], ['/kontakty', branches], ...branches.map(branch => ['/' + branch.slug, [branch]])]) {
    const html = await (await request(path)).text();
    const iframe = html.match(/<template data-map-template>(<iframe class="salon-map"[^>]+>)<\/iframe><\/template>/)?.[1];
    assert.ok(iframe, path);
    const visible = html.replace(/<template data-map-template>.*?<\/template>/g, '');
    assert.doesNotMatch(visible, /<iframe|(?:\ssrc|preconnect)="https:\/\/yandex\./);
    assert.match(visible, /data-map-once/);
    assert.match(visible, /class="map-external text-link"/);
    const url = new URL(iframe.match(/\ssrc="([^"]+)"/)[1].replaceAll('&amp;', '&'));
    assert.equal(url.origin + url.pathname, 'https://yandex.ru/map-widget/v1/');
    assert.equal(url.searchParams.get('lang'), 'ru_RU');
    assert.deepEqual(url.searchParams.get('pt').split('~').map(item => item.split(',').slice(0,2).join(',')), points.map(b => `${b.longitude},${b.latitude}`));
    assert.doesNotMatch(html, /OpenStreetMap|Leaflet/i);
  }
});

test('offers a reversible cookie choice and explains its duration on the policy page', async () => {
  for (const path of ['/', '/kontakty', '/calendar', '/cookies', '/uslugi', '/zapis', ...branches.map(b => '/' + b.slug)]) {
    const res = await request(path);
    const html = await res.text();
    assert.equal(res.headers.get('set-cookie'), null);
    assert.match(html, /<footer[\s\S]*data-cookie-settings[\s\S]*<\/footer>/);
    const notice = html.match(/<aside [^>]*data-cookie-notice[\s\S]*?<\/aside>/)?.[0] ?? '';
    assert.match(notice, /<p>Мы используем файлы cookie\. /);
    assert.match(notice, /data-cookie-choice="maps-on">Принять<\/button>/);
    assert.match(notice, /data-cookie-choice="maps-off">Отклонить<\/button>/);
    assert.equal(html.match(/data-cookie-choice="maps-on"/g)?.length, 2);
    assert.equal(html.match(/data-cookie-choice="maps-off"/g)?.length, 2);
    assert.match(html, /<dialog class="cookie-dialog" aria-labelledby="cookie-title"/);
    assert.doesNotMatch(html, /wow_notice=1|нажимаете «Понятно»|mc\.yandex|googletagmanager/);
  }
  const policy = await (await request('/cookies')).text();
  assert.match(policy, /wow_notice/);
  assert.match(policy, /180 дней/);
  assert.match(policy, /Изменить выбор/);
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

test('keeps old advertising routes, anchors and parameters on the production domain', async () => {
  const base = 'https://artstyle4you.ru';
  for (const alternate of ['http://artstyle4you.ru', 'https://www.artstyle4you.ru', 'http://www.artstyle4you.ru']) {
    const redirect = await request('/peredovikov?utm_source=vk', alternate);
    assert.equal(redirect.status, 301);
    assert.equal(redirect.headers.get('location'), base + '/peredovikov?utm_source=vk');
  }
  const home = await request('/', base);
  assert.equal(home.headers.has('x-robots-tag'), false);
  const html = await home.text();
  for (const id of ['price','sale','uslugi','offers']) assert.ok(html.includes('id="' + id + '"'));
  for (const path of ['/tvhair', '/tvmanicur', '/tvmassage', '/threadshair']) {
    const redirect = await request(path + '?utm_source=tv', base);
    assert.equal(redirect.status, 302);
    assert.equal(redirect.headers.get('location'), 'https://project4327755.tilda.ws' + path + '?utm_source=tv');
  }
});

test('missing pages point to the home video gallery and stay out of search', async () => {
  for (const path of ['/404', '/not-found']) {
    const response = await request(path, 'https://artstyle4you.ru');
    assert.equal(response.status, 404);
    const html = await response.text();
    assert.ok(html.includes('href="/#video"'));
    assert.ok(!html.includes('href="#video"'));
    assert.ok(html.includes('noindex,follow'));
  }
});
