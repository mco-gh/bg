// Are BG's dice fair? Rolls 1,000,000 turns with the game's own code (rollDie
// from game.js, two dice a turn, exactly as the Roll button and the computer do)
// and reports how the values, sums and doubles come out against what fair dice
// give. Exits with an error if anything is further from fair than chance
// would explain (each check fails a fair die about once in a thousand runs).
//
//   node test/dice.test.mjs            1,000,000 rolls
//   node test/dice.test.mjs 5000000    or any other number
import { rollDie, openingDice } from '../game.js';

const ROLLS = Number(process.argv[2]) || 1_000_000;

// Chi-square values that a fair process exceeds only 0.1% of the time.
const CRITICAL_001 = { 5: 20.515, 10: 29.588, 20: 45.315 };
const pct = (n, total) => `${((100 * n) / total).toFixed(3)}%`;
const chiSquare = (observed, expected) => observed.reduce((sum, o, k) => sum + (o - expected[k]) ** 2 / expected[k], 0);
const failures = [];
const check = (name, ok, detail) => {
  console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${name}: ${detail}`);
  if (!ok) failures.push(name);
};

const faces = Array(7).fill(0);          // faces[1..6]
const doubles = Array(7).fill(0);        // doubles[1..6]: 1-1 … 6-6
const sums = Array(13).fill(0);          // sums[2..12]
let doubleCount = 0;
let backToBack = 0;                      // a double straight after a double
let run = 0;
let longestRun = 0;
let previousDouble = false;

const started = performance.now();
for (let i = 0; i < ROLLS; i++) {
  const dice = [rollDie(), rollDie()];
  faces[dice[0]]++;
  faces[dice[1]]++;
  sums[dice[0] + dice[1]]++;
  const isDouble = dice[0] === dice[1];
  if (isDouble) {
    doubleCount++;
    doubles[dice[0]]++;
    if (previousDouble) backToBack++;
    run++;
    longestRun = Math.max(longestRun, run);
  } else {
    run = 0;
  }
  previousDouble = isDouble;
}
const seconds = ((performance.now() - started) / 1000).toFixed(1);

console.log(`\nBG dice: ${ROLLS.toLocaleString()} rolls of two dice (${(2 * ROLLS).toLocaleString()} dice), ${seconds}s\n`);

// ── Each die face ──
const dieCount = 2 * ROLLS;
console.log('Die faces (fair: 16.667% each)');
for (let f = 1; f <= 6; f++) console.log(`  ${f}: ${faces[f].toLocaleString().padStart(10)}  ${pct(faces[f], dieCount)}`);
const faceChi = chiSquare(faces.slice(1), Array(6).fill(dieCount / 6));
check('faces are even', faceChi < CRITICAL_001[5], `chi-square ${faceChi.toFixed(2)} (limit ${CRITICAL_001[5]})`);

// ── Doubles ──
const pDouble = 1 / 6;
const expectedDoubles = ROLLS * pDouble;
const sd = Math.sqrt(ROLLS * pDouble * (1 - pDouble));
const z = (doubleCount - expectedDoubles) / sd;
console.log(`\nDoubles (fair: 16.667% of rolls, 1 roll in 6)`);
console.log(`  ${doubleCount.toLocaleString()} of ${ROLLS.toLocaleString()} rolls = ${pct(doubleCount, ROLLS)}`);
console.log(`  expected ${Math.round(expectedDoubles).toLocaleString()}, off by ${z.toFixed(2)} standard deviations`);
check('doubles rate', Math.abs(z) < 3.3, `z = ${z.toFixed(2)} (limit ±3.3)`);

console.log('\nEach double (fair: 2.778% of rolls each, 1 in 36)');
for (let f = 1; f <= 6; f++) console.log(`  ${f}-${f}: ${doubles[f].toLocaleString().padStart(9)}  ${pct(doubles[f], ROLLS)}`);
const doubleChi = chiSquare(doubles.slice(1), Array(6).fill(doubleCount / 6));
check('doubles are spread evenly', doubleChi < CRITICAL_001[5], `chi-square ${doubleChi.toFixed(2)} (limit ${CRITICAL_001[5]})`);

// ── Back-to-back doubles ──
// Of rolls that follow a double, a sixth should be doubles again.
const afterDouble = doubleCount - (previousDouble ? 1 : 0);
const zBack = (backToBack - afterDouble * pDouble) / Math.sqrt(afterDouble * pDouble * (1 - pDouble));
console.log('\nDouble right after a double (fair: 16.667% of rolls that follow a double)');
console.log(`  ${backToBack.toLocaleString()} of ${afterDouble.toLocaleString()} = ${pct(backToBack, afterDouble)}`);
console.log(`  longest run of doubles in a row: ${longestRun}`);
check('doubles don’t cluster', Math.abs(zBack) < 3.3, `z = ${zBack.toFixed(2)} (limit ±3.3)`);

// ── Sums ──
const WAYS = [0, 0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];   // ways to make 2 … 12 from 36
console.log('\nSums of the two dice');
for (let s = 2; s <= 12; s++) {
  console.log(`  ${String(s).padStart(2)}: ${sums[s].toLocaleString().padStart(9)}  ${pct(sums[s], ROLLS).padStart(8)}  (fair ${pct(WAYS[s], 36)})`);
}
const sumChi = chiSquare(sums.slice(2), WAYS.slice(2).map((w) => (ROLLS * w) / 36));
check('sums', sumChi < CRITICAL_001[10], `chi-square ${sumChi.toFixed(2)} (limit ${CRITICAL_001[10]})`);

// ── The opening roll ──
// One die each, rerolled on a tie, so it is never a double by design.
const OPENINGS = 100_000;
let openingDoubles = 0;
let firstWins = 0;
for (let i = 0; i < OPENINGS; i++) {
  const [a, b] = openingDice();
  if (a === b) openingDoubles++;
  if (a > b) firstWins++;
}
const zFirst = (firstWins - OPENINGS / 2) / Math.sqrt(OPENINGS / 4);
console.log(`\nOpening rolls (${OPENINGS.toLocaleString()}): never a double, and either side starts half the time`);
check('opening roll is never a double', openingDoubles === 0, `${openingDoubles} doubles`);
check('either side starts', Math.abs(zFirst) < 3.3, `first side starts ${pct(firstWins, OPENINGS)}, z = ${zFirst.toFixed(2)}`);

console.log(failures.length ? `\n${failures.length} check(s) failed: ${failures.join(', ')}\n` : '\nAll checks passed: the dice behave like fair dice.\n');
process.exit(failures.length ? 1 : 0);
