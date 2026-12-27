// Optional check for the offline studio. The pointer is 20 px wide on the 2x export.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

async function checkFrame(page, week) {
  await page.locator('#weeks button').nth(week - 1).click();
  await page.click('#speed');
  assert.equal(await page.locator('#weeks .selected').count(), 1);
  const download = page.waitForEvent('download');
  await page.click('#png');
  const file = await download;
  assert.equal(file.suggestedFilename(), 'git-by-rail.png');
  const bytes = [];
  for await (const chunk of await file.createReadStream()) bytes.push(chunk);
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
  }, Buffer.concat(bytes).toString('base64'));
  const start = 56 + (week - 1) * 20;
  assert.deepEqual(limits, [1152, 550, start, start + 19]);
}

const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', offline: true });
  await page.goto(pathToFileURL('dist/git-by-rail.html') + '?theme=aurora&strip=1');
  for (const week of [1, 35, 52]) await checkFrame(page, week);
} finally {
  await browser.close();
}
