import { readFile, rename, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { branches } from '../src/data.mjs';
import { widgetPriceGroups } from '../src/yclients.mjs';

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

async function readBranch(browser, branch) {
  const tab = await browser.newPage({ locale: 'ru-RU' });
  try {
    const url = new URL('company/' + branch.company + '/personal/select-services?o=m-1', branch.booking);
    const result = await tab.goto(url.href, { timeout: 30000, waitUntil: 'domcontentloaded' });
    if (!result?.ok()) throw Error('Форма ответила с ошибкой');
    await tab.locator('app-service-card .price-range').first().waitFor({ state: 'attached', timeout: 45000 });
    if (new URL(tab.url()).pathname !== url.pathname) throw Error('Открылась другая страница формы');
    const groups = await tab.evaluate(extractPublicPrices);
    const count = widgetPriceGroups({ groups }, branch).flatMap((group) => group.services).length;
    if (!count) throw Error('В открытом прайсе нет распознанных позиций');
    return { groups, count };
  } finally {
    await tab.close();
  }
}

const browser = await chromium.launch();
try {
  const snapshots = await Promise.all(branches.map(async (branch) => ({ branch, ...await readBranch(browser, branch) })));
  for (const { branch, groups, count } of snapshots) {
    const destination = new URL('../catalog/' + branch.slug + '.json', import.meta.url);
    const before = JSON.parse(await readFile(destination, 'utf8'));
    const content = JSON.stringify({ ...before, groups }, null, 2) + '\n';
    const temporary = new URL(destination.href + '.tmp');
    await writeFile(temporary, content);
    await rename(temporary, destination);
    console.log(branch.slug + ': ' + count + ' позиций из открытой формы');
  }
} finally {
  await browser.close();
}
