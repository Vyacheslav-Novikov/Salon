import { createHash } from 'node:crypto';
import { access, mkdir, readdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { branches, bookingOrigin } from '../src/data.mjs';
import { widgetPriceGroups } from '../src/yclients.mjs';

const portraitsDirectory = new URL('../public/media/team/', import.meta.url);

async function updatePortrait(person, original, previous) {
  if (!person.avatar) return person;
  if (!original?.startsWith('https://assets.yclients.com/masters/origin/')) {
    if (previous?.avatar === person.avatar && previous.portrait) {
      return { ...person, avatar_big: previous.avatar_big, portrait: previous.portrait };
    }
    return person;
  }
  const hash = createHash('sha256').update(original).digest('hex').slice(0, 12);
  const file = person.id + '-' + hash + '.webp';
  const destination = new URL(file, portraitsDirectory);
  if (previous?.portrait?.file === file && await access(destination).then(() => true, () => false)) {
    return { ...person, avatar_big: original, portrait: previous.portrait };
  }
  const response = await fetch(original, { signal: AbortSignal.timeout(20000), redirect: 'error' });
  if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) {
    throw Error('Не удалось получить фото специалиста ' + person.id);
  }
  const { data, info } = await sharp(Buffer.from(await response.arrayBuffer())).rotate()
    .resize({ width: 800, height: 800, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 86 }).toBuffer({ resolveWithObject: true });
  await writeFile(destination, data);
  return { ...person, avatar_big: original, portrait: { file, width: info.width, height: info.height } };
}

function extractPublicPrices() {
  return [...document.querySelectorAll('app-categories-expansion[id^="category"]')].map((category) => ({
    title: category.querySelector('[slot="label"]')?.textContent.trim(),
    services: [...category.querySelectorAll('app-service-card[data-locator^="service_item_"]')].map((card) => ({
      id: Number(card.getAttribute('data-locator').slice('service_item_'.length)),
      price: card.querySelector('.price-range')?.textContent.trim(),
      title: card.querySelector('.title-block__title')?.textContent.trim(),
    })).filter((service) => Number.isSafeInteger(service.id) && service.id > 0 && service.title && service.price),
  })).filter((group) => group.title && group.services.length);
}

async function readStaff(tab, company, previousStaff) {
  const url = new URL('/company/' + company + '/personal/select-master', bookingOrigin);
  const details = tab.waitForResponse((response) => {
    const url = new URL(response.url());
    return response.ok() && url.hostname === 'platform.yclients.com' &&
      url.pathname === '/api/v1/b2c/booking/availability/book_staff/' + company;
  }, { timeout: 30000 }).then((response) => response.json()).catch(() => []);
  await tab.goto(url.href, { timeout: 35000, waitUntil: 'domcontentloaded' });
  const cards = tab.locator('[data-locator^="master_container_"]');
  await tab.waitForFunction(() => [...document.querySelectorAll('[data-locator^="master_container_"]')]
    .some((card) => /^master_container_[1-9]\d*$/.test(card.dataset.locator) &&
      card.querySelector('[data-locator="master_name"]')?.textContent.trim()), null, { timeout: 45000 });
  if (new URL(tab.url()).pathname !== url.pathname) throw Error('Открылась другая страница команды');
  const staff = await cards.evaluateAll((items) => items.map((card) => ({
    id: Number(card.dataset.locator.slice('master_container_'.length)),
    name: card.querySelector('[data-locator="master_name"]')?.textContent.trim(),
    specialization: card.querySelector('[data-locator="master_position_or_specialization"]')?.textContent.trim() || '',
    avatar: card.querySelector('img[data-locator="avatar"]')?.src || '',
  })).filter((person) => person.name && Number.isSafeInteger(person.id) && person.id > 0));
  if (!staff.length) throw Error('В форме нет распознанных специалистов');
  const records = await details;
  const originals = new Map((Array.isArray(records) ? records : []).map((p) => [Number(p.id), p.avatar_big]));
  const previousById = new Map(previousStaff.map((p) => [p.id, p]));
  const people = [];
  for (const person of staff) people.push(await updatePortrait(person, originals.get(person.id), previousById.get(person.id)));
  return people;
}

async function readBranch(browser, branch) {
  const tab = await browser.newPage({ locale: 'ru-RU' });
  try {
    const url = new URL('/company/' + branch.company + '/personal/select-services?o=m-1', branch.widgetOrigin);
    const result = await tab.goto(url.href, { timeout: 30000, waitUntil: 'domcontentloaded' });
    if (!result?.ok()) throw Error('Форма ответила с ошибкой');
    await tab.locator('app-service-card .price-range').first().waitFor({ state: 'attached', timeout: 45000 });
    if (new URL(tab.url()).pathname !== url.pathname) throw Error('Открылась другая страница формы');
    const groups = await tab.evaluate(extractPublicPrices);
    const count = widgetPriceGroups({ groups }, branch).flatMap((group) => group.services).length;
    if (!count) throw Error('В открытом прайсе нет распознанных позиций');
    const previous = JSON.parse(await readFile(new URL('../catalog/' + branch.slug + '.json', import.meta.url), 'utf8'));
    const staff = await readStaff(tab, branch.company, previous.staff || []);
    return { groups, count, staff };
  } finally {
    await tab.close();
  }
}

const browser = await chromium.launch();
try {
  await mkdir(portraitsDirectory, { recursive: true });
  const snapshots = await Promise.all(branches.map(async (branch) => ({ branch, ...await readBranch(browser, branch) })));
  for (const { branch, groups, count, staff } of snapshots) {
    const destination = new URL('../catalog/' + branch.slug + '.json', import.meta.url);
    const before = JSON.parse(await readFile(destination, 'utf8'));
    const content = JSON.stringify({ ...before, groups, staff }, null, 2) + '\n';
    const temporary = new URL(destination.href + '.tmp');
    await writeFile(temporary, content);
    await rename(temporary, destination);
    console.log(branch.slug + ': ' + count + ' услуг, ' + staff.length + ' специалистов');
  }
  const activeFiles = new Set(snapshots.flatMap(({ staff }) => staff.map((p) => p.portrait?.file)));
  for (const file of await readdir(portraitsDirectory)) {
    if (/^\d+-[0-9a-f]{12}\.webp$/.test(file) && !activeFiles.has(file)) await unlink(new URL(file, portraitsDirectory));
  }
} finally {
  await browser.close();
}
