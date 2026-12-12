import { tool } from 'langchain';
import { z } from 'zod';
import {
  addExpenseRecord,
  calculateBudgetStatus,
  calculateCategoryExpenses,
  calculateExpenseBreakdown,
  calculateTotalExpenses,
} from './data.js';

const noInputSchema = z
  .object({
    unused: z
      .boolean()
      .optional()
      .describe('This tool takes no input; omit this field.'),
  })
  .strict();

export const getTotalExpensesTool = tool(
  async () => {
    console.log('[get_total_expenses] Input: {}');
    return JSON.stringify(calculateTotalExpenses());
  },
  {
    name: 'get_total_expenses',
    description: 'Returns the total recorded expenses and transaction count in INR.',
    schema: noInputSchema,
  },
);

export const getCategoryExpensesTool = tool(
  async ({ category }) => {
    console.log(
      `[get_category_expenses] Input: ${JSON.stringify({ category })}`,
    );
    return JSON.stringify(calculateCategoryExpenses(category));
  },
  {
    name: 'get_category_expenses',
    description: 'Returns recorded expenses for a category in INR.',
    schema: z.object({
      category: z
        .string()
        .trim()
        .min(1)
        .describe(
          'Expense category name, e.g., food, travel, shopping, entertainment, utilities.',
        ),
    }),
  },
);

export const getExpenseBreakdownTool = tool(
  async () => {
    console.log('[get_expense_breakdown] Input: {}');
    return JSON.stringify(calculateExpenseBreakdown());
  },
  {
    name: 'get_expense_breakdown',
    description:
      'Returns total INR expenses grouped by category and identifies the highest-spend category.',
    schema: noInputSchema,
  },
);

export const getBudgetStatusTool = tool(
  async ({ proposedAmount }) => {
    console.log(
      `[get_budget_status] Input: ${JSON.stringify({ proposedAmount })}`,
    );
    return JSON.stringify(calculateBudgetStatus(proposedAmount));
  },
  {
    name: 'get_budget_status',
    description:
      'Returns current monthly budget status and optionally checks a proposed additional expense in INR.',
    schema: z.object({
      proposedAmount: z
        .number()
        .min(0)
        .optional()
        .describe(
          'Optional proposed additional expense amount in INR to check deterministically against remaining budget.',
        ),
    }),
  },
);

export const addExpenseTool = tool(
  async (input, config) => {
    console.log(`[add_expense] Input: ${JSON.stringify(input)}`);
    const authorized = config?.configurable?.authorizeAddExpense === true;

    if (!authorized) {
      console.log('[add_expense] Mutation denied: explicit authorization missing.');
      return JSON.stringify({
        added: false,
        authorizationRequired: true,
        message:
          'Explicit user authorization is required in the request (set authorizeAddExpense: true) before modifying in-memory expenses.',
      });
    }

    return JSON.stringify(addExpenseRecord(input));
  },
  {
    name: 'add_expense',
    description:
      'Adds an expense to in-memory data only when explicitly authorized in the request configuration.',
    schema: z.object({
      category: z.string().trim().min(1).describe('Expense category name.'),
      amount: z
        .number()
        .min(Number.MIN_VALUE)
        .describe('Positive expense amount in INR.'),
    }),
  },
);

export const expenseTools = [
  getTotalExpensesTool,
  getCategoryExpensesTool,
  getExpenseBreakdownTool,
  getBudgetStatusTool,
  addExpenseTool,
];
