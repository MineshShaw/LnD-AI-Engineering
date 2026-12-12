const expenses = [
  { id: 1, category: 'food', amount: 450 },
  { id: 2, category: 'travel', amount: 1200 },
  { id: 3, category: 'shopping', amount: 2500 },
  { id: 4, category: 'food', amount: 800 },
  { id: 5, category: 'entertainment', amount: 1500 },
  { id: 6, category: 'travel', amount: 600 },
  { id: 7, category: 'food', amount: 950 },
  { id: 8, category: 'shopping', amount: 3000 },
  { id: 9, category: 'utilities', amount: 1800 },
  { id: 10, category: 'entertainment', amount: 700 },
];

const monthlyBudget = 20000;

export function calculateTotalExpenses() {
  const totalExpenses = expenses.reduce(
    (total, expense) => total + expense.amount,
    0,
  );

  return {
    currency: 'INR',
    totalExpenses,
    transactionCount: expenses.length,
  };
}

export function calculateCategoryExpenses(category) {
  const normalizedCategory = category.trim().toLowerCase();
  const categoryExpenses = expenses.filter(
    (expense) => expense.category === normalizedCategory,
  );

  if (categoryExpenses.length === 0) {
    return {
      found: false,
      currency: 'INR',
      category: normalizedCategory,
      availableCategories: [...new Set(expenses.map((item) => item.category))],
      message: 'No recorded expenses found for this category.',
    };
  }

  return {
    found: true,
    currency: 'INR',
    category: normalizedCategory,
    totalAmount: categoryExpenses.reduce(
      (total, expense) => total + expense.amount,
      0,
    ),
    transactionCount: categoryExpenses.length,
  };
}

export function calculateExpenseBreakdown() {
  const totalExpenses = expenses.reduce(
    (total, expense) => total + expense.amount,
    0,
  );
  const totalsByCategory = expenses.reduce((totals, expense) => {
    totals.set(
      expense.category,
      (totals.get(expense.category) ?? 0) + expense.amount,
    );
    return totals;
  }, new Map());
  const breakdown = Object.fromEntries(totalsByCategory);
  const highestEntry = Object.entries(breakdown).reduce(
    (highest, entry) =>
      highest === null || entry[1] > highest[1] ? entry : highest,
    null,
  );

  return {
    currency: 'INR',
    totalExpenses,
    breakdown,
    highestCategory: highestEntry?.[0] ?? null,
    highestAmount: highestEntry?.[1] ?? null,
  };
}

export function calculateBudgetStatus(proposedAmount) {
  const totalSpent = expenses.reduce(
    (total, expense) => total + expense.amount,
    0,
  );
  const remainingBudget = monthlyBudget - totalSpent;
  const status = {
    currency: 'INR',
    totalSpent,
    remainingBudget,
    isOverBudget: remainingBudget < 0,
    overBudgetBy: remainingBudget < 0 ? Math.abs(remainingBudget) : 0,
  };

  if (
    typeof proposedAmount === 'number' &&
    Number.isFinite(proposedAmount) &&
    proposedAmount >= 0
  ) {
    Object.assign(status, {
      proposedAmount,
      canAfford: proposedAmount <= remainingBudget,
      remainingAfterProposed: remainingBudget - proposedAmount,
      exceedsBudgetBy:
        proposedAmount > remainingBudget ? proposedAmount - remainingBudget : 0,
    });
  }

  return status;
}

export function addExpenseRecord({ category, amount }) {
  const normalizedCategory =
    typeof category === 'string' ? category.trim().toLowerCase() : '';

  if (!normalizedCategory) {
    throw new Error('category must be a non-empty string.');
  }

  if (
    typeof amount !== 'number' ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    throw new Error('amount must be a finite number greater than zero.');
  }

  const nextId =
    expenses.reduce((highestId, expense) => Math.max(highestId, expense.id), 0) +
    1;
  const expense = { id: nextId, category: normalizedCategory, amount };
  expenses.push(expense);

  return {
    added: true,
    currency: 'INR',
    expense,
    note: 'Added to in-memory data only; changes reset when the server restarts.',
  };
}
