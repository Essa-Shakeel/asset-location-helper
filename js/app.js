// UI wiring for Asset Location Helper (Canada).
import { $, readForm, onInput, money, kpis, table, ready } from './ui.js';
import { barChart } from './chart.js';
import { place, ACCOUNTS, CLASSES } from './calc.js';

const ACCOUNT_LABEL = Object.fromEntries(ACCOUNTS.map((a) => [a.key, a.label]));

function render() {
  const x = readForm($('#inputs'));
  const r = place(
    { rrsp: x.rrsp, tfsa: x.tfsa, nonreg: x.nonreg },
    { cdn: x.cdn, us: x.us, intl: x.intl, bonds: x.bonds, reits: x.reits, cash: x.cash },
  );
  const totalBalance = r.accounts.reduce((s, a) => s + a.balance, 0);
  const totalPlaced = r.placements.reduce((s, p) => s + p.amount, 0);
  const fallbacks = r.placements.filter((p) => p.fallback).length;

  kpis($('#kpis'), [
    { label: 'Invested across accounts', value: money(totalBalance, 0), tone: 'main' },
    { label: 'Dollars placed', value: money(totalPlaced, 0) },
    { label: 'Not placed', value: money(r.unplacedAssets + r.unusedRoom, 0), tone: r.balanced ? 'good' : 'warn' },
    { label: 'Fallback placements', value: String(fallbacks) },
  ]);

  $('#verdict').textContent = r.balanced
    ? `All ${money(totalBalance, 0)} is placed. ${fallbacks ? `${fallbacks} placement${fallbacks > 1 ? 's' : ''} went to a second-choice account because the first was full.` : 'Every asset class landed in its first-choice account.'}`
    : r.unplacedAssets > 0
      ? `${money(r.unplacedAssets, 0)} of target assets has no account room. Raise the balances or lower the targets.`
      : `${money(r.unusedRoom, 0)} of account room is unused. Add more to the targets so every account is full.`;

  table($('#table'), ['Asset class', 'Account', 'Amount', 'Why'],
    r.placements.map((p) => [
      p.label,
      ACCOUNT_LABEL[p.account],
      money(p.amount, 0),
      p.fallback ? `${p.why} The first choice was full, so it went here.` : p.why,
    ]),
    { num: [2] });

  barChart($('#chart'), {
    labels: ACCOUNTS.map((a) => a.label),
    stacked: true,
    series: CLASSES
      .map((c) => ({ name: c.label, data: ACCOUNTS.map((a) => r.placements.filter((p) => p.asset === c.key && p.account === a.key).reduce((s, p) => s + p.amount, 0)) }))
      .filter((s) => s.data.some((v) => v > 0)),
    y: (v) => money(v, 0),
  });
}

onInput($('#inputs'), render);
render();
ready();
