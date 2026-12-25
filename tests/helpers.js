// Shared helpers for playing BG, including loaded dice, so tests know every roll.
// Changes to this file need the user's approval (see .claude/hooks).
const { expect, button, gameCode, joinWith } = require('./players');

/** Make this player's next dice come up as these. Call before the app opens. */
const loadDice = (page, ...dice) => page.addInitScript((faces) => {
  const real = crypto.getRandomValues.bind(crypto);
  crypto.getRandomValues = (numbers) => {
    if (numbers.length !== 1 || !(numbers instanceof Uint8Array) || !faces.length) return real(numbers);
    numbers[0] = faces.shift() - 1;
    return numbers;
  };
}, dice);

/** Start every game near its end: each player's checkers as { point: how many }, the rest borne off. */
const seedEndgame = (page, [hostHas, guestHas]) => page.route('**/game.js', async (route) => {
  const pts = Array(24).fill(0);
  for (const [point, n] of Object.entries(hostHas)) pts[point - 1] = n;
  for (const [point, n] of Object.entries(guestHas)) pts[24 - point] = -n;
  const off = [hostHas, guestHas].map((has) => 15 - Object.values(has).reduce((a, b) => a + b, 0));
  const board = JSON.stringify({ pts, bar: [0, 0], off });
  const response = await route.fetch();
  const body = (await response.text()).replace('export function startingBoard() {', `$&\n  return ${board};`);
  await route.fulfill({ response, body });
});

/** A point by its number, counted from the player's own home, like "Point 6: 5 of your checkers". */
const point = (page, n) => button(page, new RegExp(`^Point ${n}:`));
const expectPoint = (page, n, text) => expect(point(page, n)).toHaveAccessibleName(`Point ${n}: ${text}`);
const status = (page, text) => expect(page.getByText(text)).toBeVisible();

/** Move a checker by tapping it and then where it should land. The board ignores taps while dice tumble. */
async function move(page, from, to) {
  const before = await point(page, from).getAttribute('aria-label');
  await expect(async () => {
    // On a busy computer the last try may only show now, and another would move a second checker.
    if (await point(page, from).getAttribute('aria-label') !== before) return;
    await point(page, from).click();
    await (to === 'off' ? button(page, /^Home tray/) : point(page, to)).click();
    await expect(point(page, from)).not.toHaveAccessibleName(before, { timeout: 300 });
  }).toPass();
}

/** Two friends start a game. The host plays the first color and rolls the opening dice. */
async function startWithFriend(newPlayer, { hostDice = [], guestDice = [], endgame, setUp = async () => {} } = {}) {
  const prepare = (dice) => async (page) => {
    await loadDice(page, ...dice);
    if (endgame) await seedEndgame(page, endgame);
  };
  const host = await newPlayer('/', prepare(hostDice));
  await setUp(host);
  await button(host, 'Start a game').click();
  const code = await gameCode(host);
  const guest = await newPlayer('/', prepare(guestDice));
  await joinWith(guest, code);
  for (const page of [host, guest]) await expect(page.getByText('Connected', { exact: true })).toBeVisible();
  return { host, guest, code };
}

module.exports = { loadDice, seedEndgame, point, expectPoint, status, move, startWithFriend };
