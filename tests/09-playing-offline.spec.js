const { test, expect } = require('@playwright/test');
const { button } = require('./players');
const { loadDice, status, move } = require('./helpers');

test.use({ serviceWorkers: 'allow' });

test('after one visit the computer can be played without a network', async ({ page, context }) => {
  await loadDice(page, 6, 1);
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready); // the offline copy is saved
  await context.setOffline(true);
  await page.reload();
  await button(page, 'Play the computer').click();
  await move(page, 13, 7);
  await move(page, 8, 7);
  await button(page, 'Done').click();
  await expect(page.getByText(/^(Your turn\. Roll the dice\.|No legal moves.*)$/)).toBeVisible({ timeout: 15_000 });
});
