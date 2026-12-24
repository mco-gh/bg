const { test, expect } = require('@playwright/test');
const { button } = require('./players');
const { loadDice, expectPoint, status, move } = require('./helpers');

test('the language changes during a game and is remembered', async ({ page }) => {
  await loadDice(page, 6, 1);
  await page.goto('/');
  await button(page, 'Play the computer').click();
  await status(page, 'You won the opening roll. Your move.');
  await move(page, 13, 7);
  await expectPoint(page, 7, '1 of your checkers');

  await button(page, 'Settings').click();
  await page.getByLabel('Language').selectOption('Français');
  await page.getByRole('dialog').getByRole('button', { name: 'Terminé' }).click();
  await expect(button(page, 'Flèche 7 : 1 de vos pions')).toBeVisible(); // the same game

  await page.reload();
  await expect(button(page, 'Lancer une partie')).toBeVisible();
});
