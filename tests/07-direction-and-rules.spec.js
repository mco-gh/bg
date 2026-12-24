const { test, expect, button } = require('./players');
const { point, status, move, startWithFriend } = require('./helpers');

const setting = (page, name) => page.getByRole('dialog', { name: 'Settings' }).getByLabel(name);
const left = async (page, n) => (await point(page, n).boundingBox()).x;

test('each player picks which way round the board they move', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer, { hostDice: [6, 1] });
  expect(await left(host, 1)).toBeGreaterThan(await left(host, 6)); // home at the bottom right
  await button(host, 'Settings').click();
  await host.getByRole('radio', { name: /^Clockwise/ }).check();
  await host.getByRole('dialog', { name: 'Settings' }).getByRole('button', { name: 'Done' }).click();
  await expect.poll(async () => await left(host, 1) < await left(host, 6)).toBe(true);
  expect(await left(guest, 1)).toBeGreaterThan(await left(guest, 6)); // theirs hasn't changed
  await move(host, 13, 7); // and play goes on
});

for (const [rule, moves] of [['four times', 4], ['twice', 2]]) {
  test(`the host's rule that a double is played ${rule} applies to both players`, async ({ newPlayer }) => {
    const { host, guest } = await startWithFriend(newPlayer, {
      hostDice: [6, 1],
      guestDice: [2, 2],
      setUp: async (page) => {
        await button(page, 'Settings').click();
        await setting(page, 'Doubles are played four times').setChecked(moves === 4);
        await page.getByRole('dialog', { name: 'Settings' }).getByRole('button', { name: 'Done' }).click();
      },
    });
    await move(host, 13, 7);
    await move(host, 8, 7);
    await button(host, 'Done').click();
    await button(guest, 'Roll').click();
    for (let i = 0; i < moves; i++) {
      await expect(button(guest, 'Done')).toBeHidden();
      await move(guest, 13, 11);
    }
    await status(guest, 'Happy with that? Choose Done to end your turn.');
    await expect(guest.getByText('Doubles ×2')).toBeVisible({ visible: moves === 2 }); // a reminder on the board
  });
}
