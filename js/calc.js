// Asset location (Canada): which account should hold each asset class. Pure math, no DOM: unit-tested in Node.
// Greedy fill: each asset class, in priority order, takes room in its preferred account first, then the next.
// Every dollar is placed to the cent, so per-account totals match the balances when the targets add up.
import { round2 } from './fin.js';

export const ACCOUNTS = [
  { key: 'rrsp', label: 'RRSP' },
  { key: 'tfsa', label: 'TFSA' },
  { key: 'nonreg', label: 'Non-registered' },
];

// Classes in placement order. `prefer` lists accounts best first.
export const CLASSES = [
  { key: 'bonds', label: 'Bonds', prefer: ['rrsp', 'tfsa', 'nonreg'],
    why: 'Interest is taxed as ordinary income outside a registered account, so bonds shelter best.' },
  { key: 'reits', label: 'REITs', prefer: ['rrsp', 'tfsa', 'nonreg'],
    why: 'REIT distributions are mostly taxed as income, so they shelter the same way as bonds.' },
  { key: 'us', label: 'US equity', prefer: ['rrsp', 'tfsa', 'nonreg'],
    why: 'US dividends lose 15% to withholding tax in a TFSA or taxable account. The treaty waives it in an RRSP.' },
  { key: 'intl', label: 'International equity', prefer: ['tfsa', 'rrsp', 'nonreg'],
    why: 'Growth is never taxed in a TFSA, so the holdings expected to grow most go there first.' },
  { key: 'cdn', label: 'Canadian equity', prefer: ['nonreg', 'tfsa', 'rrsp'],
    why: 'Eligible Canadian dividends get the dividend tax credit outside a registered account.' },
  { key: 'cash', label: 'Cash', prefer: ['rrsp', 'tfsa', 'nonreg'],
    why: 'Cash interest is taxed as income, so it takes whatever sheltered room is left.' },
];

/**
 * balances: { rrsp, tfsa, nonreg } in dollars. targets: { bonds, reits, us, intl, cdn, cash } in dollars.
 * Returns placements (one per asset class and account used), per-account totals, and any dollars left over.
 */
export function place(balances, targets) {
  const room = {};
  for (const a of ACCOUNTS) room[a.key] = Math.max(0, round2(Number(balances[a.key]) || 0));

  const placements = [];
  let unplacedAssets = 0;
  for (const c of CLASSES) {
    let need = Math.max(0, round2(Number(targets[c.key]) || 0));
    c.prefer.forEach((acct, rank) => {
      const take = round2(Math.min(need, room[acct]));
      if (take <= 0) return;
      room[acct] = round2(room[acct] - take);
      need = round2(need - take);
      placements.push({ asset: c.key, label: c.label, account: acct, amount: take, fallback: rank > 0, why: c.why });
    });
    unplacedAssets = round2(unplacedAssets + need);
  }

  const accounts = ACCOUNTS.map((a) => {
    const balance = Math.max(0, round2(Number(balances[a.key]) || 0));
    const placed = round2(placements.filter((p) => p.account === a.key).reduce((s, p) => s + p.amount, 0));
    return { key: a.key, label: a.label, balance, placed, unused: round2(balance - placed) };
  });

  return {
    placements,
    accounts,
    unplacedAssets,
    unusedRoom: round2(accounts.reduce((s, a) => s + a.unused, 0)),
    balanced: unplacedAssets === 0 && accounts.every((a) => a.unused === 0),
  };
}
