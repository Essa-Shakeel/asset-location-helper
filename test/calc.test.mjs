import { test } from 'node:test';
import assert from 'node:assert/strict';
import { place } from '../js/calc.js';

const sum = (rows) => rows.reduce((s, p) => s + p.amount, 0);
const find = (r, asset) => r.placements.filter((p) => p.asset === asset).map((p) => [p.account, p.amount]);

test('worked example: 200000 RRSP, 100000 TFSA, 100000 non-registered fills every dollar', () => {
  const r = place(
    { rrsp: 200000, tfsa: 100000, nonreg: 100000 },
    { bonds: 80000, reits: 20000, us: 120000, intl: 60000, cdn: 100000, cash: 20000 },
  );
  // Bonds and REITs take 100000 of RRSP room, then US equity takes the last 100000 of RRSP and 20000 of TFSA.
  // International equity takes 60000 of TFSA. Canadian equity fills non-registered. Cash takes the last 20000 of TFSA.
  assert.deepEqual(find(r, 'bonds'), [['rrsp', 80000]]);
  assert.deepEqual(find(r, 'us'), [['rrsp', 100000], ['tfsa', 20000]]);
  assert.deepEqual(find(r, 'cdn'), [['nonreg', 100000]]);
  assert.deepEqual(find(r, 'cash'), [['tfsa', 20000]]);
  assert.equal(r.accounts.find((a) => a.key === 'rrsp').placed, 200000);
  assert.equal(r.accounts.find((a) => a.key === 'tfsa').placed, 100000);
  assert.equal(r.accounts.find((a) => a.key === 'nonreg').placed, 100000);
  assert.equal(r.balanced, true);
});

test('placements in each account sum to that account balance', () => {
  const balances = { rrsp: 112300, tfsa: 41600, nonreg: 32500 };
  const r = place(balances, { bonds: 37280, reits: 9320, us: 51600, intl: 27960, cdn: 41210, cash: 19030 });
  for (const a of r.accounts) {
    assert.equal(a.placed, balances[a.key], `${a.key} should hold exactly ${balances[a.key]}`);
    assert.equal(sum(r.placements.filter((p) => p.account === a.key)), balances[a.key]);
  }
  assert.equal(r.unplacedAssets, 0);
  assert.equal(r.balanced, true);
});

test('sample person: Canadian equity spills from non-registered into TFSA, cash fills the last RRSP room then TFSA', () => {
  // RRSP: 37280 + 9320 + 51600 = 98200 for bonds, REITs and US, leaving 14100 for cash.
  // TFSA: 27960 intl; non-registered 32500 of Canadian equity is full, so 8710 more goes to TFSA (13640 left).
  // Cash: RRSP 14100, then 4930 to TFSA.
  const r = place({ rrsp: 112300, tfsa: 41600, nonreg: 32500 }, { bonds: 37280, reits: 9320, us: 51600, intl: 27960, cdn: 41210, cash: 19030 });
  assert.deepEqual(find(r, 'cdn'), [['nonreg', 32500], ['tfsa', 8710]]);
  assert.deepEqual(find(r, 'cash'), [['rrsp', 14100], ['tfsa', 4930]]);
  assert.equal(r.placements.find((p) => p.asset === 'cash' && p.account === 'tfsa').fallback, true);
});

test('targets short of the balances leave room unused, with nothing unplaced', () => {
  // Only 100000 of bonds: it fills RRSP. 300000 of room is left (TFSA 100000, non-registered 100000, RRSP 100000).
  const r = place({ rrsp: 200000, tfsa: 100000, nonreg: 100000 }, { bonds: 100000 });
  assert.equal(r.unplacedAssets, 0);
  assert.equal(r.unusedRoom, 300000);
  assert.equal(r.balanced, false);
});

test('targets above the balances leave the excess unplaced (Canadian equity can use all three accounts)', () => {
  // 500000 of Canadian equity: 100000 non-registered, 100000 TFSA, 100000 RRSP. 200000 left over.
  const r = place({ rrsp: 100000, tfsa: 100000, nonreg: 100000 }, { cdn: 500000 });
  assert.equal(sum(r.placements), 300000);
  assert.equal(r.unplacedAssets, 200000);
  assert.equal(r.balanced, false);
});

test('empty inputs give no placements and no NaN', () => {
  const r = place({}, {});
  assert.deepEqual(r.placements, []);
  assert.equal(r.unplacedAssets, 0);
  assert.equal(r.unusedRoom, 0);
});
