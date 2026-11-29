// app.js — the router and the wiring: hash routes to pages, and one delegated
// listener for every control, so every button and form on the site does its job.

import {
  MONTH_LABEL, billTransaction, loadState, newId, prettyDate, resetState, saveState,
} from './data.js';
import {
  renderBills, renderBudget, renderDashboard, renderGoals, renderReports,
  renderSettings, renderTransactions,
} from './views.js';

let state = loadState();
const view = document.getElementById('view');
const toast = document.getElementById('toast');

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2600);
}

function parseQuery(hash) {
  const out = {};
  const q = hash.split('?')[1];
  if (!q) return out;
  for (const pair of q.split('&')) {
    const [k, v] = pair.split('=');
    if (k) out[decodeURIComponent(k)] = decodeURIComponent(v || '');
  }
  return out;
}

const ROUTES = {
  '/': renderDashboard,
  '/transactions': (s, q) => renderTransactions(s, q),
  '/budget': renderBudget,
  '/bills': renderBills,
  '/goals': renderGoals,
  '/reports': renderReports,
  '/settings': renderSettings,
};

function render() {
  const hash = window.location.hash || '#/';
  const [pathPart] = hash.slice(1).split('?');
  const path = pathPart || '/';
  const query = parseQuery(hash);
  const page = ROUTES[path] || renderDashboard;
  view.innerHTML = page(state, query);
  document.querySelectorAll('.nav-link').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === `#${path}`);
  });
  document.getElementById('month-label').textContent = MONTH_LABEL;
  document.getElementById('household-name').textContent = state.settings.household;
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  render();
}

// ---- delegated clicks ----

view.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;

  if (action === 'delete-tx') {
    const tx = state.transactions.find((t) => t.id === button.dataset.id);
    state.transactions = state.transactions.filter((t) => t.id !== button.dataset.id);
    rerender();
    showToast(tx ? `Deleted “${tx.description}”.` : 'Transaction deleted.');
  }

  if (action === 'edit-tx') {
    const tx = state.transactions.find((t) => t.id === button.dataset.id);
    if (!tx) return;
    const slot = document.getElementById('edit-slot');
    slot.innerHTML = `<form class="card form-card" id="edit-tx-form">
      <h2>Edit transaction</h2>
      <div class="form-grid">
        <label>Date <input type="date" name="date" value="${tx.date}" required></label>
        <label>Description <input type="text" name="description" value="${tx.description.replace(/"/g, '&quot;')}" required></label>
        <label>Category <select name="category">${[['housing', 'Housing'], ['groceries', 'Groceries'], ['utilities', 'Utilities'], ['transport', 'Transport'], ['dining', 'Dining out'], ['kids', 'Kids & school'], ['health', 'Health'], ['fun', 'Fun & leisure'], ['subscriptions', 'Subscriptions'], ['savings', 'Savings'], ['other', 'Other']].map(([id, name]) => `<option value="${id}" ${tx.category === id ? 'selected' : ''}>${name}</option>`).join('')}</select></label>
        <label>Type <select name="type"><option value="expense" ${tx.type === 'expense' ? 'selected' : ''}>Expense</option><option value="income" ${tx.type === 'income' ? 'selected' : ''}>Income</option><option value="savings" ${tx.type === 'savings' ? 'selected' : ''}>Savings transfer</option></select></label>
        <label>Amount <input type="number" name="amount" min="0.01" step="0.01" value="${tx.amount}" required></label>
      </div>
      <p><button class="btn primary" type="submit">Save changes</button>
      <button class="btn" type="button" data-action="cancel-edit">Cancel</button></p>
    </form>`;
    slot.scrollIntoView({ behavior: 'smooth', block: 'center' });
    slot.querySelector('#edit-tx-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(e.target);
      tx.date = data.get('date');
      tx.description = data.get('description').trim();
      tx.category = data.get('category');
      tx.type = data.get('type');
      tx.amount = Math.round(Number(data.get('amount')) * 100) / 100;
      rerender();
      showToast('Transaction updated.');
    });
  }

  if (action === 'cancel-edit') {
    const slot = document.getElementById('edit-slot');
    if (slot) slot.innerHTML = '';
  }

  if (action === 'toggle-bill') {
    const bill = state.bills.find((b) => b.id === button.dataset.id);
    if (!bill) return;
    const existing = billTransaction(state, bill);
    if (existing) {
      state.transactions = state.transactions.filter((t) => t.id !== existing.id);
      rerender();
      showToast(`${bill.name} marked unpaid.`);
    } else {
      state.transactions.push({
        id: newId('tx'),
        date: `2026-11-${String(Math.min(bill.dueDay, 29)).padStart(2, '0')}`,
        description: `${bill.name} — November`,
        category: bill.category,
        amount: bill.amount,
        type: 'expense',
      });
      rerender();
      showToast(`${bill.name} marked paid.`);
    }
  }

  if (action === 'delete-goal') {
    const goal = state.goals.find((g) => g.id === button.dataset.id);
    state.goals = state.goals.filter((g) => g.id !== button.dataset.id);
    rerender();
    showToast(goal ? `Deleted the “${goal.name}” goal.` : 'Goal deleted.');
  }

  if (action === 'export-data') {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kitchen-table-data.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Your data downloaded as JSON.');
  }

  if (action === 'reset-data') {
    if (window.confirm('Replace everything with the sample Rivera household data?')) {
      state = resetState();
      rerender();
      showToast('Sample data restored.');
    }
  }
});

// ---- delegated input changes (budget planner) ----

view.addEventListener('change', (event) => {
  const input = event.target.closest('[data-action="set-budget"]');
  if (!input) return;
  const value = Math.max(0, Math.round(Number(input.value) || 0));
  state.budgets[input.dataset.category] = value;
  rerender();
  showToast('Budget updated.');
});

// ---- delegated form submits ----

view.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;

  if (form.id === 'add-tx-form') {
    const data = new FormData(form);
    state.transactions.push({
      id: newId('tx'),
      date: data.get('date'),
      description: data.get('description').trim(),
      category: data.get('category'),
      amount: Math.round(Number(data.get('amount')) * 100) / 100,
      type: data.get('type'),
    });
    rerender();
    showToast('Transaction added.');
  }

  if (form.id === 'tx-filters') {
    const data = new FormData(form);
    const params = new URLSearchParams();
    if (data.get('category')) params.set('category', data.get('category'));
    if (data.get('type')) params.set('type', data.get('type'));
    if (data.get('q')) params.set('q', data.get('q'));
    const suffix = params.toString();
    window.location.hash = `#/transactions${suffix ? `?${suffix}` : ''}`;
  }

  if (form.id === 'add-bill-form') {
    const data = new FormData(form);
    const name = data.get('name').trim();
    state.bills.push({
      id: newId('bill'),
      name,
      amount: Math.round(Number(data.get('amount')) * 100) / 100,
      dueDay: Math.min(31, Math.max(1, Number(data.get('dueDay')) || 15)),
      category: data.get('category'),
      match: name.split('—')[0].trim().toLowerCase(),
      note: 'Added by you',
    });
    rerender();
    showToast('Bill added.');
  }

  if (form.id === 'add-goal-form') {
    const data = new FormData(form);
    state.goals.push({
      id: newId('goal'),
      name: data.get('name').trim(),
      target: Math.max(1, Math.round(Number(data.get('target')) || 0)),
      saved: Math.max(0, Math.round(Number(data.get('saved')) || 0)),
      note: data.get('note').trim() || 'A goal the household set together.',
    });
    rerender();
    showToast('Goal created.');
  }

  if (form.classList.contains('add-funds')) {
    const data = new FormData(form);
    const goal = state.goals.find((g) => g.id === form.dataset.goal);
    if (goal) {
      goal.saved += Math.max(0, Math.round(Number(data.get('amount')) || 0));
      rerender();
      showToast(`Added to “${goal.name}”.`);
    }
  }

  if (form.id === 'settings-form') {
    const data = new FormData(form);
    const symbols = { USD: '$', EUR: '€', GBP: '£' };
    state.settings.household = data.get('household').trim() || 'Our Household';
    state.settings.currency = data.get('currency');
    state.settings.symbol = symbols[state.settings.currency] || '$';
    rerender();
    showToast('Settings saved.');
  }
});

window.addEventListener('hashchange', render);
render();
