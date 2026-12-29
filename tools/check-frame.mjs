// Optional check for the offline studio. The pointer is 20 px wide on the 2x export.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

async function downloadExport(page, selector, name) {
  const download = page.waitForEvent('download');
  await page.click(selector);
  const file = await download;
  assert.equal(file.suggestedFilename(), name);
  const bytes = [];
  for await (const chunk of await file.createReadStream()) bytes.push(chunk);
  return Buffer.concat(bytes);
}

async function checkTicket(page) {
  await page.setViewportSize({ width: 320, height: 780 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  const svg = await downloadExport(page, '#ticketSvg', 'rail-ticket.svg');
  assert.match(svg.toString(), /227 ACTIVE DAYS · 17 BEST RUN .* 51 ACTIVE WEEKS/);
  assert.match(svg.toString(), /animation:travel/);
  await page.locator('[data-dialog="guide"]').first().click();
  assert.match(await page.textContent('#recipe'), /ticket: 'false'/);
  await page.check('#dailyTicket');
  const recipe = await downloadExport(page, '#saveWorkflow', 'rail.yml');
  assert.match(recipe.toString(), /ticket: 'true'/);
}

async function checkFrame(page, week) {
  await page.locator('#weeks button').nth(week - 1).click();
  await page.click('#speed');
  assert.equal(await page.locator('#weeks .selected').count(), 1);
  const png = await downloadExport(page, '#png', 'git-by-rail.png');
  const limits = await page.evaluate(async base64 => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + base64;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 534, image.width, 1).data;
    const xs = [];
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i] !== pixels[0]) xs.push(i / 4);
    }
    return [image.width, image.height, xs[0], xs.at(-1)];
  }, png.toString('base64'));
  const start = 56 + (week - 1) * 20;
  assert.deepEqual(limits, [1152, 550, start, start + 19]);
}

const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', offline: true });
  await page.goto(pathToFileURL('dist/git-by-rail.html') + '?lang=en&theme=aurora&strip=1');
  for (const week of [1, 35, 52]) await checkFrame(page, week);
  await checkTicket(page);
} finally {
  await browser.close();
}
