// data.js — the household's money: seed figures, storage, and the sums the pages read.
// Everything is local: the household's data lives in this browser's localStorage and
// nothing is ever sent anywhere. The seed figures are a realistic November 2026 for
// the Rivera household (Maya and Tom, with Leo, 9, and June, 6).

export const MONTH_LABEL = 'November 2026';

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#b4552d' },
  { id: 'groceries', name: 'Groceries', color: '#3f7d4e' },
  { id: 'utilities', name: 'Utilities', color: '#2e6f8e' },
  { id: 'transport', name: 'Transport', color: '#7a5ea3' },
  { id: 'dining', name: 'Dining out', color: '#c98a2b' },
  { id: 'kids', name: 'Kids & school', color: '#d1607a' },
  { id: 'health', name: 'Health', color: '#4a9b8e' },
  { id: 'fun', name: 'Fun & leisure', color: '#8a6d3b' },
  { id: 'subscriptions', name: 'Subscriptions', color: '#5b7fa6' },
  { id: 'savings', name: 'Savings', color: '#3f7d4e' },
  { id: 'other', name: 'Other', color: '#8c8c8c' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export const PRIOR_MONTHS = [
  { label: 'Jun', income: 6400, spent: 4120, saved: 1200 },
  { label: 'Jul', income: 6850, spent: 3985, saved: 1500 },
  { label: 'Aug', income: 6850, spent: 4310, saved: 1300 },
  { label: 'Sep', income: 7100, spent: 4025, saved: 1600 },
  { label: 'Oct', income: 6850, spent: 3890, saved: 1500 },
];

// [day, description, category, amount, type] — type defaults to 'expense'.
const SEED_TX = [
  [1, 'Salary — Maya', 'other', 3850, 'income'],
  [1, 'Rent — November', 'housing', 1450],
  [1, 'Transfer — emergency fund', 'savings', 500, 'savings'],
  [2, 'Weekly shop — GreenMart', 'groceries', 86.4],
  [2, 'Netflix', 'subscriptions', 15.49],
  [2, 'Spotify', 'subscriptions', 11.99],
  [3, 'Pizza night — Tony’s', 'dining', 28.5],
  [3, 'Cloud storage', 'subscriptions', 9.99],
  [4, 'Fuel — Shell', 'transport', 45],
  [5, 'Weekly shop — GreenMart', 'groceries', 74.25],
  [5, 'Pharmacy — prescriptions', 'health', 28.75],
  [6, 'School lunch money — Leo', 'kids', 25],
  [6, 'Bus passes — Leo & June', 'transport', 32],
  [7, 'Farmers market', 'groceries', 32.1],
  [7, 'Cinema — family night', 'fun', 46],
  [8, 'Electricity — City Power', 'utilities', 132],
  [8, 'Lunch — Maya & Tom', 'dining', 34],
  [9, 'Weekly shop — GreenMart', 'groceries', 91.8],
  [9, 'Postage & stationery', 'other', 12.5],
  [10, 'School supplies', 'kids', 38.4],
  [10, 'Meal kit — weekly box', 'subscriptions', 59.99],
  [11, 'Fuel — Shell', 'transport', 48.5],
  [12, 'Weekly shop — GreenMart', 'groceries', 68.55],
  [12, 'Water — City Water', 'utilities', 48],
  [13, 'Dentist check-up — Tom', 'health', 65],
  [14, 'Takeaway Thai', 'dining', 42.75],
  [15, 'Salary — Tom', 'other', 2600, 'income'],
  [15, 'Internet — FiberLink', 'utilities', 65],
  [15, 'Transfer — holiday fund', 'savings', 500, 'savings'],
  [15, 'Transfer — car fund', 'savings', 500, 'savings'],
  [15, 'Parking — downtown', 'transport', 12],
  [15, 'Board game — Catan', 'fun', 39.99],
  [16, 'Weekly shop — GreenMart', 'groceries', 79.3],
  [17, 'June’s ballet shoes', 'kids', 42],
  [18, 'Fuel — Shell', 'transport', 44],
  [18, 'Phone — MobilePlus', 'utilities', 90],
  [19, 'Corner store top-up', 'groceries', 24.75],
  [19, 'Gift — Aunt Rosa', 'other', 40],
  [20, 'Freelance — Maya (design)', 'other', 400, 'income'],
  [20, 'Vitamins', 'health', 18.5],
  [21, 'Coffee & pastries', 'dining', 18.25],
  [21, 'Streaming rental', 'fun', 5.99],
  [22, 'School trip — Leo', 'kids', 55],
  [23, 'Weekly shop — GreenMart', 'groceries', 83.6],
  [24, 'Kids’ haircuts', 'kids', 32],
  [25, 'Car wash', 'transport', 15],
  [25, 'Household repairs — tap washer', 'other', 22],
  [26, 'Thanksgiving groceries', 'groceries', 96.4],
  [26, 'Mini golf', 'fun', 28],
  [27, 'Dinner out — Bistro Verde', 'dining', 61],
  [28, 'Books — June', 'fun', 22.5],
];

const SEED_BUDGETS = {
  housing: 1450, groceries: 700, utilities: 350, transport: 280, dining: 220,
  kids: 260, health: 180, fun: 200, subscriptions: 98, savings: 1500, other: 120,
};

const SEED_BILLS = [
  { id: 'bill-rent', name: 'Rent', amount: 1450, dueDay: 1, category: 'housing', match: 'rent', note: 'Bank transfer to landlord' },
  { id: 'bill-electric', name: 'Electricity — City Power', amount: 132, dueDay: 8, category: 'utilities', match: 'electricity', note: 'Direct debit' },
  { id: 'bill-water', name: 'Water — City Water', amount: 48, dueDay: 12, category: 'utilities', match: 'water', note: 'Direct debit' },
  { id: 'bill-internet', name: 'Internet — FiberLink', amount: 65, dueDay: 15, category: 'utilities', match: 'internet', note: 'Direct debit' },
  { id: 'bill-phone', name: 'Phone — MobilePlus', amount: 90, dueDay: 18, category: 'utilities', match: 'phone', note: 'Direct debit' },
  { id: 'bill-insurance', name: 'Car insurance', amount: 118, dueDay: 28, category: 'transport', match: 'car insurance', note: 'Annual policy, monthly instalment' },
  { id: 'bill-gym', name: 'Gym — Riverside Fitness', amount: 35, dueDay: 30, category: 'health', match: 'gym', note: 'Family membership' },
];

const SEED_GOALS = [
  { id: 'goal-emergency', name: 'Emergency fund', target: 10000, saved: 6400, note: 'Six months of essentials, for peace of mind.' },
  { id: 'goal-holiday', name: 'Summer holiday', target: 3000, saved: 1250, note: 'Two weeks by the coast in July.' },
  { id: 'goal-car', name: 'New family car', target: 8000, saved: 2100, note: 'Replace the old hatchback next year.' },
  { id: 'goal-college', name: 'Kids’ college fund', target: 25000, saved: 4750, note: 'A little each month, for Leo and June.' },
];

const STORE_KEY = 'kitchentable.v1';

function seedState() {
  return {
    settings: { household: 'The Rivera Household', currency: 'USD', symbol: '$' },
    budgets: { ...SEED_BUDGETS },
    bills: SEED_BILLS.map((b) => ({ ...b })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    transactions: SEED_TX.map(([day, description, category, amount, type], i) => ({
      id: `tx${String(i + 1).padStart(3, '0')}`,
      date: `2026-11-${String(day).padStart(2, '0')}`,
      description,
      category,
      amount,
      type: type || 'expense',
    })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return seedState();
    const state = JSON.parse(raw);
    if (!state || !Array.isArray(state.transactions)) return seedState();
    return state;
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

export function resetState() {
  const state = seedState();
  saveState(state);
  return state;
}

export function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
}

// ---- sums the pages read ----

export function sumByType(state, type) {
  return state.transactions
    .filter((t) => t.type === type)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function spentByCategory(state) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of state.transactions) {
    if (t.type === 'expense') out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export function monthTotals(state) {
  const income = sumByType(state, 'income');
  const spent = sumByType(state, 'expense');
  const saved = sumByType(state, 'savings');
  return { income, spent, saved, left: income - spent - saved };
}

export function totalPlanned(state) {
  return Object.values(state.budgets).reduce((sum, v) => sum + v, 0);
}

export function money(state, amount) {
  const symbol = state.settings.symbol || '$';
  return `${symbol}${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function moneyWhole(state, amount) {
  const symbol = state.settings.symbol || '$';
  return `${symbol}${Math.round(amount).toLocaleString('en-US')}`;
}

export function prettyDate(iso) {
  const [, month, day] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[month - 1]} ${day}`;
}

/** A bill counts as paid when a matching expense transaction exists this month. */
export function billPaid(state, bill) {
  return state.transactions.some(
    (t) =>
      t.type === 'expense' &&
      t.description.toLowerCase().includes(bill.match) &&
      Math.abs(t.amount - bill.amount) < 0.01,
  );
}

export function billTransaction(state, bill) {
  return state.transactions.find(
    (t) =>
      t.type === 'expense' &&
      t.description.toLowerCase().includes(bill.match) &&
      Math.abs(t.amount - bill.amount) < 0.01,
  );
}
