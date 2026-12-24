const { test, expect, button } = require('./players');
const { expectPoint, status, move, startWithFriend } = require('./helpers');

test('moves can be undone until the turn ends, and the opponent sees it', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer, { hostDice: [6, 1] });
  await expect(button(host, 'Undo')).toBeHidden();
  await move(host, 13, 7);
  await expectPoint(guest, 18, '1 of your opponent’s checkers');
  await expect(button(host, 'Done')).toBeHidden(); // the 1 still has to be played
  await move(host, 7, 6);
  await status(host, 'Happy with that? Choose Done to end your turn.');

  await button(host, 'Undo').click();
  await button(host, 'Undo').click();
  await expectPoint(host, 13, '5 of your checkers');
  await expectPoint(guest, 12, '5 of your opponent’s checkers'); // the same point, from their side
  await move(host, 24, 18);
  await move(host, 6, 5);
  await button(host, 'Done').click();
  await expect(button(host, 'Undo')).toBeHidden();
  await status(guest, 'Your turn. Roll the dice.');
});
