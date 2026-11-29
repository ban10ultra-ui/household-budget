// views.js — the pages: each one returns the HTML for a route, reading the state.
// Dashboard, Transactions, Budget, Bills, Goals, Reports and Settings.

import {
  CATEGORIES, MONTH_LABEL, PRIOR_MONTHS, billPaid, categoryById,
  money, moneyWhole, monthTotals, prettyDate, spentByCategory, sumByType, totalPlanned,
} from './data.js';
import { barsSVG, donutSVG, escapeXml, trendSVG } from './charts.js';

function txRow(state, t) {
  const cat = categoryById(t.category);
  const sign = t.type === 'income' ? '+' : t.type === 'savings' ? '→' : '−';
  const cls = t.type === 'income' ? 'amt-in' : t.type === 'savings' ? 'amt-sav' : 'amt-out';
  return `<tr>
    <td>${prettyDate(t.date)}</td>
    <td>${escapeXml(t.description)}</td>
    <td><span class="dot" style="background:${cat.color}"></span>${cat.name}</td>
    <td class="${cls}">${sign}${money(state, t.amount)}</td>
    <td class="row-actions">
      <button type="button" class="mini" data-action="edit-tx" data-id="${t.id}">Edit</button>
      <button type="button" class="mini danger" data-action="delete-tx" data-id="${t.id}">Delete</button>
    </td>
  </tr>`;
}

export function renderDashboard(state) {
  const totals = monthTotals(state);
  const spent = spentByCategory(state);
  const rate = totals.income > 0 ? Math.round(((totals.saved / totals.income) * 100)) : 0;
  const byCat = CATEGORIES.filter((c) => c.id !== 'savings' && spent[c.id] > 0)
    .map((c) => ({ label: c.name, value: spent[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
  const topBudgets = CATEGORIES.filter((c) => state.budgets[c.id] > 0 && c.id !== 'savings')
    .map((c) => ({ ...c, spent: spent[c.id] || 0, planned: state.budgets[c.id] }))
    .sort((a, b) => b.spent / b.planned - a.spent / a.planned)
    .slice(0, 4);
  const upcoming = state.bills
    .filter((b) => !billPaid(state, b))
    .sort((a, b) => a.dueDay - b.dueDay);
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const daysLeft = 30 - 29; // today is Nov 29

  return `
  <section class="hero">
    <div>
      <p class="kicker">November 2026 · ${escapeXml(state.settings.household)}</p>
      <h1>Good morning, Rivera family.</h1>
      <p class="lede">Here is where the household stands: what came in, what went out, and what is left for the last day of the month.</p>
    </div>
    <div class="hero-card">
      <p class="card-label">Left to spend</p>
      <p class="big-number">${moneyWhole(state, totals.left)}</p>
      <p class="muted">${money(state, totals.left / Math.max(daysLeft, 1))} a day for the rest of the month</p>
    </div>
  </section>

  <section class="stat-grid">
    <div class="stat"><p class="card-label">Income</p><p class="stat-num in">${moneyWhole(state, totals.income)}</p><p class="muted">3 paydays this month</p></div>
    <div class="stat"><p class="card-label">Spent</p><p class="stat-num out">${moneyWhole(state, totals.spent)}</p><p class="muted">${state.transactions.filter((t) => t.type === 'expense').length} expenses</p></div>
    <div class="stat"><p class="card-label">Saved</p><p class="stat-num sav">${moneyWhole(state, totals.saved)}</p><p class="muted">${rate}% of income</p></div>
    <div class="stat"><p class="card-label">Planned</p><p class="stat-num">${moneyWhole(state, totalPlanned(state))}</p><p class="muted">${moneyWhole(state, totals.income - totalPlanned(state))} left to assign</p></div>
  </section>

  <section class="two-col">
    <div class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">${donutSVG(byCat)}
        <ul class="legend-list">${byCat.slice(0, 6).map((c) => `<li><span class="swatch" style="background:${c.color}"></span>${c.label}<b>${moneyWhole(state, c.value)}</b></li>`).join('')}</ul>
      </div>
      <p><a class="btn" href="#/reports">See the full report →</a></p>
    </div>
    <div class="card">
      <h2>Budget health</h2>
      ${topBudgets.map((c) => {
        const pct = Math.min(100, Math.round((c.spent / c.planned) * 100));
        const over = c.spent > c.planned;
        return `<div class="budget-line">
          <div class="budget-line-head"><span><span class="dot" style="background:${c.color}"></span>${c.name}</span><span>${moneyWhole(state, c.spent)} of ${moneyWhole(state, c.planned)}</span></div>
          <div class="bar"><span style="width:${pct}%;background:${over ? '#a33b2e' : c.color}"></span></div>
          <p class="muted small">${over ? `Over by ${money(state, c.spent - c.planned)}` : `${pct}% used · ${money(state, c.planned - c.spent)} left`}</p>
        </div>`;
      }).join('')}
      <p><a class="btn" href="#/budget">Open the budget planner →</a></p>
    </div>
  </section>

  <section class="two-col">
    <div class="card">
      <h2>Bills still to pay</h2>
      ${upcoming.length === 0 ? '<p>All bills are paid for November. Nicely done.</p>' : `<ul class="bill-list">${upcoming.map((b) => `<li><span><b>${escapeXml(b.name)}</b><br><span class="muted small">Due Nov ${b.dueDay}</span></span><b>${money(state, b.amount)}</b></li>`).join('')}</ul>`}
      <p><a class="btn" href="#/bills">All bills →</a></p>
    </div>
    <div class="card">
      <h2>Recent spending</h2>
      <table class="tx-table"><tbody>${recent.map((t) => txRow(state, t)).join('')}</tbody></table>
      <p><a class="btn" href="#/transactions">All transactions →</a></p>
    </div>
  </section>`;
}

export function renderTransactions(state, query = {}) {
  const cats = CATEGORIES;
  let list = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date));
  if (query.category) list = list.filter((t) => t.category === query.category);
  if (query.type) list = list.filter((t) => t.type === query.type);
  if (query.q) list = list.filter((t) => t.description.toLowerCase().includes(query.q.toLowerCase()));
  const shownSpent = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const shownIncome = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);

  return `
  <h1>Transactions</h1>
  <p class="lede">Every dollar in and out in ${MONTH_LABEL}. Add one below, or filter the list to find it.</p>

  <form class="card form-card" id="add-tx-form">
    <h2>Add a transaction</h2>
    <div class="form-grid">
      <label>Date <input type="date" name="date" value="2026-11-29" required></label>
      <label>Description <input type="text" name="description" placeholder="e.g. Weekly shop — GreenMart" required></label>
      <label>Category <select name="category">${cats.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select></label>
      <label>Type <select name="type"><option value="expense">Expense</option><option value="income">Income</option><option value="savings">Savings transfer</option></select></label>
      <label>Amount <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
    </div>
    <p><button class="btn primary" type="submit">Add transaction</button></p>
  </form>

  <form class="filters" id="tx-filters">
    <label>Category <select name="category"><option value="">All categories</option>${cats.map((c) => `<option value="${c.id}" ${query.category === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></label>
    <label>Type <select name="type"><option value="">All types</option><option value="expense" ${query.type === 'expense' ? 'selected' : ''}>Expenses</option><option value="income" ${query.type === 'income' ? 'selected' : ''}>Income</option><option value="savings" ${query.type === 'savings' ? 'selected' : ''}>Savings</option></select></label>
    <label>Search <input type="search" name="q" value="${escapeXml(query.q || '')}" placeholder="Search descriptions"></label>
    <button class="btn" type="submit">Filter</button>
    <a class="btn" href="#/transactions">Clear</a>
  </form>

  <p class="muted">Showing ${list.length} transactions · Spent ${money(state, shownSpent)} · Income ${money(state, shownIncome)}</p>
  <div class="card table-card">
  <table class="tx-table">
    <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th></th></tr></thead>
    <tbody>${list.length ? list.map((t) => txRow(state, t)).join('') : '<tr><td colspan="5">Nothing matches those filters.</td></tr>'}</tbody>
  </table>
  </div>

  <div id="edit-slot"></div>`;
}

export function renderBudget(state) {
  const spent = spentByCategory(state);
  const planned = totalPlanned(state);
  const totals = monthTotals(state);
  const rows = CATEGORIES.filter((c) => c.id !== 'savings').map((c) => {
    const p = state.budgets[c.id] || 0;
    const s = spent[c.id] || 0;
    const pct = p > 0 ? Math.round((s / p) * 100) : 0;
    const over = s > p;
    return `<div class="card envelope">
      <div class="envelope-head"><span><span class="dot" style="background:${c.color}"></span><b>${c.name}</b></span><span class="muted small">${pct}% used</span></div>
      <div class="bar big"><span style="width:${Math.min(100, pct)}%;background:${over ? '#a33b2e' : c.color}"></span></div>
      <p class="envelope-nums"><span>Spent <b>${money(state, s)}</b></span><span>Left <b class="${over ? 'over' : ''}">${over ? '−' : ''}${money(state, Math.abs(p - s))}</b></span></p>
      <label class="plan-label">Planned for November
        <span class="plan-input">$<input type="number" min="0" step="1" value="${p}" data-action="set-budget" data-category="${c.id}" aria-label="Planned amount for ${c.name}"></span>
      </label>
      ${over ? '<p class="warn">Over budget — move money from another envelope or raise the plan.</p>' : ''}
    </div>`;
  }).join('');

  return `
  <h1>Budget planner</h1>
  <p class="lede">Give every dollar a job before the month begins. Change any planned amount and the totals update at once.</p>
  <section class="stat-grid">
    <div class="stat"><p class="card-label">Income</p><p class="stat-num in">${moneyWhole(state, totals.income)}</p></div>
    <div class="stat"><p class="card-label">Planned</p><p class="stat-num">${moneyWhole(state, planned)}</p></div>
    <div class="stat"><p class="card-label">Left to assign</p><p class="stat-num ${totals.income - planned < 0 ? 'out' : 'sav'}">${moneyWhole(state, totals.income - planned)}</p><p class="muted">${totals.income - planned < 0 ? 'You planned more than the income — trim an envelope.' : 'Assign it to savings or an envelope.'}</p></div>
    <div class="stat"><p class="card-label">Spent so far</p><p class="stat-num out">${moneyWhole(state, totals.spent)}</p><p class="muted">${Math.round((totals.spent / planned) * 100)}% of the plan used</p></div>
  </section>
  <section class="envelope-grid">${rows}</section>
  <div class="card">
    <h2>Savings envelope</h2>
    <p>Planned <b>${money(state, state.budgets.savings)}</b> · Moved so far <b>${money(state, sumByType(state, 'savings'))}</b> — change the plan in the Goals page or here:</p>
    <label class="plan-label">Planned savings for November
      <span class="plan-input">$<input type="number" min="0" step="1" value="${state.budgets.savings}" data-action="set-budget" data-category="savings" aria-label="Planned savings"></span>
    </label>
  </div>`;
}

export function renderBills(state) {
  const today = 29; // Nov 29, 2026
  const monthly = state.bills.reduce((s, b) => s + b.amount, 0);
  const paidCount = state.bills.filter((b) => billPaid(state, b)).length;
  const rows = [...state.bills].sort((a, b) => a.dueDay - b.dueDay).map((b) => {
    const paid = billPaid(state, b);
    const status = paid ? 'Paid' : b.dueDay < today ? 'Overdue' : b.dueDay === today ? 'Due today' : `Due Nov ${b.dueDay}`;
    const cls = paid ? 'ok' : b.dueDay < today ? 'warn' : 'muted';
    return `<li class="bill-row">
      <span><b>${escapeXml(b.name)}</b><br><span class="muted small">${escapeXml(b.note)} · Due Nov ${b.dueDay}</span></span>
      <span class="bill-right"><b>${money(state, b.amount)}</b><br><span class="${cls} small">${status}</span></span>
      <button type="button" class="btn ${paid ? '' : 'primary'}" data-action="toggle-bill" data-id="${b.id}">${paid ? 'Mark unpaid' : 'Mark paid'}</button>
    </li>`;
  }).join('');

  return `
  <h1>Bills &amp; subscriptions</h1>
  <p class="lede">Everything the household owes in ${MONTH_LABEL}, in one place. Mark a bill paid and it lands in Transactions automatically.</p>
  <section class="stat-grid">
    <div class="stat"><p class="card-label">Bills this month</p><p class="stat-num">${moneyWhole(state, monthly)}</p><p class="muted">${paidCount} of ${state.bills.length} paid</p></div>
    <div class="stat"><p class="card-label">Still to pay</p><p class="stat-num out">${moneyWhole(state, state.bills.filter((b) => !billPaid(state, b)).reduce((s, b) => s + b.amount, 0))}</p></div>
    <div class="stat"><p class="card-label">Next due</p><p class="stat-num">${state.bills.filter((b) => !billPaid(state, b)).sort((a, b) => a.dueDay - b.dueDay)[0] ? escapeXml(state.bills.filter((b) => !billPaid(state, b)).sort((a, b) => a.dueDay - b.dueDay)[0].name) : 'None'}</p><p class="muted">${state.bills.filter((b) => !billPaid(state, b)).sort((a, b) => a.dueDay - b.dueDay)[0] ? `Nov ${state.bills.filter((b) => !billPaid(state, b)).sort((a, b) => a.dueDay - b.dueDay)[0].dueDay}` : 'All paid'}</p></div>
  </section>
  <div class="card">
    <h2>Monthly bills</h2>
    <ul class="bill-list">${rows}</ul>
  </div>
  <div class="card">
    <h2>Add a bill</h2>
    <form id="add-bill-form" class="form-grid">
      <label>Name <input type="text" name="name" placeholder="e.g. Water — City Water" required></label>
      <label>Amount <input type="number" name="amount" min="0.01" step="0.01" required></label>
      <label>Due day <input type="number" name="dueDay" min="1" max="31" value="15" required></label>
      <label>Category <select name="category">${CATEGORIES.filter((c) => c.id !== 'savings').map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select></label>
      <p><button class="btn primary" type="submit">Add bill</button></p>
    </form>
  </div>`;
}

export function renderGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const cards = state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    return `<div class="card goal-card">
      <h2>${escapeXml(g.name)}</h2>
      <p class="muted">${escapeXml(g.note)}</p>
      <div class="bar big"><span style="width:${pct}%;background:#3f7d4e"></span></div>
      <p class="goal-nums"><b>${moneyWhole(state, g.saved)}</b> of ${moneyWhole(state, g.target)} · ${pct}%</p>
      <p class="muted small">${money(state, g.target - g.saved)} to go</p>
      <form class="add-funds" data-goal="${g.id}">
        <label>Add funds $<input type="number" name="amount" min="1" step="1" value="50" required></label>
        <button class="btn primary" type="submit">Add</button>
      </form>
      <p><button type="button" class="mini danger" data-action="delete-goal" data-id="${g.id}">Delete goal</button></p>
    </div>`;
  }).join('');

  return `
  <h1>Savings goals</h1>
  <p class="lede">What the household is saving for, and how close each goal is. Add funds and watch the bars move.</p>
  <section class="stat-grid">
    <div class="stat"><p class="card-label">Saved across goals</p><p class="stat-num sav">${moneyWhole(state, totalSaved)}</p></div>
    <div class="stat"><p class="card-label">Total targets</p><p class="stat-num">${moneyWhole(state, totalTarget)}</p></div>
    <div class="stat"><p class="card-label">Overall progress</p><p class="stat-num">${Math.round((totalSaved / totalTarget) * 100)}%</p></div>
  </section>
  <section class="goal-grid">${cards}</section>
  <div class="card">
    <h2>Start a new goal</h2>
    <form id="add-goal-form" class="form-grid">
      <label>Goal name <input type="text" name="name" placeholder="e.g. Christmas presents" required></label>
      <label>Target amount <input type="number" name="target" min="1" step="1" placeholder="1000" required></label>
      <label>Already saved <input type="number" name="saved" min="0" step="1" value="0"></label>
      <label>Why it matters <input type="text" name="note" placeholder="e.g. For the whole family"></label>
      <p><button class="btn primary" type="submit">Create goal</button></p>
    </form>
  </div>`;
}

export function renderReports(state) {
  const totals = monthTotals(state);
  const spent = spentByCategory(state);
  const months = [...PRIOR_MONTHS, { label: 'Nov', income: totals.income, spent: totals.spent, saved: totals.saved }];
  const byCat = CATEGORIES.filter((c) => c.id !== 'savings' && spent[c.id] > 0)
    .map((c) => ({ label: c.name, value: spent[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
  const top = byCat[0];
  const biggest = [...state.transactions].filter((t) => t.type === 'expense').sort((a, b) => b.amount - a.amount)[0];
  const daily = totals.spent / 29;
  const prev = PRIOR_MONTHS[PRIOR_MONTHS.length - 1];
  const savedRate = Math.round((totals.saved / totals.income) * 100);
  const prevRate = Math.round((prev.saved / prev.income) * 100);

  return `
  <h1>Reports</h1>
  <p class="lede">Six months of the household's money at a glance — income against spending, and where November's money went.</p>
  <div class="card">
    <h2>Income vs spending — last 6 months</h2>
    ${trendSVG(months)}
  </div>
  <section class="two-col">
    <div class="card">
      <h2>November by category</h2>
      ${barsSVG(byCat.map((c) => ({ ...c, max: byCat[0].value })))}
    </div>
    <div class="card">
      <h2>What November says</h2>
      <ul class="insights">
        <li><b>Biggest category:</b> ${top.label} at ${money(state, top.value)} — ${Math.round((top.value / totals.spent) * 100)}% of all spending.</li>
        <li><b>Biggest single expense:</b> ${escapeXml(biggest.description)} at ${money(state, biggest.amount)} on ${prettyDate(biggest.date)}.</li>
        <li><b>Daily average:</b> ${money(state, daily)} a day across 29 days — ${daily < 130 ? 'under' : 'over'} the ${money(state, 130)} a day the household aims for.</li>
        <li><b>Savings rate:</b> ${savedRate}% of income, ${savedRate >= prevRate ? 'up' : 'down'} from ${prevRate}% in October.</li>
        <li><b>Versus October:</b> spending is ${totals.spent < prev.spent ? 'down' : 'up'} ${money(state, Math.abs(totals.spent - prev.spent))} on last month.</li>
      </ul>
      <p><a class="btn" href="#/budget">Adjust the budget →</a></p>
    </div>
  </section>`;
}

export function renderSettings(state) {
  return `
  <h1>Settings</h1>
  <p class="lede">Your household, your currency, your data. Everything stays in this browser — nothing leaves the device.</p>
  <div class="card">
    <h2>Household</h2>
    <form id="settings-form" class="form-grid">
      <label>Household name <input type="text" name="household" value="${escapeXml(state.settings.household)}" required></label>
      <label>Currency
        <select name="currency">
          <option value="USD" ${state.settings.currency === 'USD' ? 'selected' : ''}>US dollar ($)</option>
          <option value="EUR" ${state.settings.currency === 'EUR' ? 'selected' : ''}>Euro (€)</option>
          <option value="GBP" ${state.settings.currency === 'GBP' ? 'selected' : ''}>British pound (£)</option>
        </select>
      </label>
      <p><button class="btn primary" type="submit">Save settings</button></p>
    </form>
  </div>
  <div class="card">
    <h2>Your data</h2>
    <p>${state.transactions.length} transactions, ${state.bills.length} bills and ${state.goals.length} goals are stored in this browser only.</p>
    <p>
      <button type="button" class="btn" data-action="export-data">Download my data (JSON)</button>
      <button type="button" class="btn danger-btn" data-action="reset-data">Reset to the sample household</button>
    </p>
    <p class="muted small">Resetting replaces everything with the Rivera household's November figures. Download first if you want to keep your entries.</p>
  </div>
  <div class="card">
    <h2>About this site</h2>
    <p>The Kitchen Table is a household budget site that runs entirely offline, from its own files. No account, no tracking, no network requests: add a transaction, plan an envelope, mark a bill paid, grow a savings goal — it all works in this browser.</p>
  </div>`;
}
