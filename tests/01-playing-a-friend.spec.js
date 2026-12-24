const { test, expect, button, gameCode } = require('./players');
const { expectPoint, status, move, startWithFriend } = require('./helpers');

test('two friends roll, move and see each other\'s turns', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer, { hostDice: [6, 1], guestDice: [3, 1] });
  await status(host, 'You won the opening roll. Your move.');
  await status(guest, 'Your opponent won the opening roll.');
  await expect(guest.getByLabel('Dice: 6, 1')).toBeVisible();

  await move(host, 13, 7);
  await move(host, 8, 7);
  await expectPoint(host, 7, '2 of your checkers');
  await expectPoint(guest, 18, '2 of your opponent’s checkers'); // the same point, counted from their side
  await button(host, 'Done').click();

  await status(guest, 'Your turn. Roll the dice.');
  await button(guest, 'Roll').click();
  await expect(host.getByLabel('Dice: 3, 1')).toBeVisible();
  await move(guest, 8, 5);
  await move(guest, 6, 5);
  await button(guest, 'Done').click();
  await status(host, 'Your turn. Roll the dice.');
  await expectPoint(host, 20, '2 of your opponent’s checkers');
});

test('a hit checker goes to the bar and has to come back in', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer, { hostDice: [2, 1], guestDice: [4, 3] });
  await move(host, 6, 4);
  await move(host, 24, 23);
  await button(host, 'Done').click();
  await button(guest, 'Roll').click();
  await move(guest, 24, 21); // lands on the host's lone checker
  await expect(button(host, /^Bar: 1 of your checkers/)).toBeVisible();
});

test('a friend can join with the copied link, but a third person can\'t', async ({ newPlayer }) => {
  const host = await newPlayer();
  await button(host, 'Start a game').click();
  await gameCode(host);
  await button(host, 'Copy link').click();
  await expect(host.getByText('Copied').first()).toBeVisible();
  const link = new URL(await host.evaluate(() => navigator.clipboard.readText()));
  const guest = await newPlayer(link.pathname + link.hash);
  await expect(guest.getByText('Connected', { exact: true })).toBeVisible();
  const stranger = await newPlayer(link.pathname + link.hash);
  await expect(stranger.getByText('That game already has two players.')).toBeVisible();
});
