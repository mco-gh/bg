const { test, expect, button } = require('./players');
const { status, move, startWithFriend } = require('./helpers');

test('bearing off the last checker wins, and a rematch can start', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer, { hostDice: [6, 5], endgame: [{ 1: 2 }, { 1: 2 }] });
  await move(host, 1, 'off');
  await expect(button(host, 'Home tray: 14 of your checkers borne off')).toBeVisible();
  await move(host, 1, 'off');
  await status(host, 'You win!');
  await status(guest, 'Your opponent wins');

  await button(guest, 'Play again').click();
  for (const page of [host, guest]) await expect(page.getByText(/won the opening roll/)).toBeVisible();
});

test('winning before the other player bears any off is a gammon', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer, { hostDice: [6, 5], endgame: [{ 1: 2 }, { 6: 15 }] });
  await move(host, 1, 'off');
  await move(host, 1, 'off');
  await status(host, 'That’s a gammon!');
  await status(guest, 'That’s a gammon. Ouch.');
});
