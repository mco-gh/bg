const { test, expect } = require('@playwright/test');
const { button } = require('./players');
const { loadDice, seedEndgame, expectPoint, status, move } = require('./helpers');

test('the computer takes its turns, and the level is remembered', async ({ page }) => {
  await loadDice(page, 1, 6, 3, 1); // the computer wins the opening roll
  await page.goto('/');
  await page.getByRole('radio', { name: 'Expert' }).check();
  await button(page, 'Play the computer').click();
  await status(page, 'Your turn. Roll the dice.');
  await expectPoint(page, 18, '2 of your opponent’s checkers'); // it made its bar point, the best 6-1

  await button(page, 'Roll').click();
  await move(page, 8, 5);
  await move(page, 6, 5);
  await button(page, 'Done').click();
  await status(page, /The computer is (rolling|moving)…/);
  await expect(page.getByText(/^(Your turn\. Roll the dice\.|No legal moves.*)$/)).toBeVisible({ timeout: 15_000 });

  await page.reload();
  await expect(page.getByRole('radio', { name: 'Expert' })).toBeChecked();
});

test('the computer can win', async ({ page }) => {
  await loadDice(page, 1, 6);
  await seedEndgame(page, [{ 6: 2 }, { 1: 2 }]);
  await page.goto('/');
  await button(page, 'Play the computer').click();
  await status(page, 'The computer wins');
  await button(page, 'Play again').click();
  await expect(page.getByText('The computer wins')).toBeHidden();
});
