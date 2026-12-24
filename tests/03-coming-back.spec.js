const { test, expect, button, joinWith } = require('./players');
const { expectPoint, status, move, startWithFriend } = require('./helpers');

test('a player who drops out comes back to the same game', async ({ newPlayer }) => {
  const { host, guest, code } = await startWithFriend(newPlayer, { hostDice: [6, 1] });
  await move(host, 13, 7);
  await guest.goto('about:blank'); // their tab goes away
  await status(host, `Away. They can rejoin with ${code}`);
  await move(host, 8, 7); // the host carries on meanwhile
  await button(host, 'Done').click();
  await guest.goto('/');
  await joinWith(guest, code);

  await expect(host.getByText('Connected', { exact: true })).toBeVisible();
  await expectPoint(guest, 18, '2 of your opponent’s checkers');
  await status(guest, 'Your turn. Roll the dice.');
  await button(guest, 'Roll').click();
  await status(host, 'Your opponent is moving…');
});

test('when the host leaves, the guest is told and goes back to the start', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer);
  await button(host, 'Leave game').click();
  await host.getByRole('dialog', { name: 'Leave this game?' }).getByRole('button', { name: 'Leave' }).click();
  await expect(guest.getByText('Your opponent left the game.')).toBeVisible();
  await expect(button(guest, 'Start a game')).toBeVisible();
});
