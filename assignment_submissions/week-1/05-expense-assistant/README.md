# Expense Assistant API

## Setup

Copy `.env.example` to `.env` and set `GEMINI_API_KEY` and `GEMINI_MODEL`. `PORT` is optional and defaults to `3005`.

Start the server with:

```sh
npm start
```

## Tools

The assistant uses four read-only tools: `get_total_expenses`, `get_category_expenses`, `get_expense_breakdown`, and `get_budget_status`. The bonus `add_expense` tool can add an expense to in-memory data only.

To explicitly authorize an addition, set `authorizeAddExpense` to `true` in the `POST /expenses/chat` request. Without authorization, the addition is denied. Added records and changes to totals reset when the server restarts.

## `POST /expenses/chat`

Send a JSON body with a non-empty string `prompt`. The optional `authorizeAddExpense` field must be a boolean and defaults to `false`.

Example request:

```json
{
  "prompt": "Can I afford another INR 8,000?",
  "authorizeAddExpense": false
}
```

Successful response (`200 OK`):

```json
{
  "response": "Your current remaining budget is INR 6,500, so an additional INR 8,000 would exceed it by INR 1,500."
}
```

Invalid requests return `400` with a JSON error. Agent failures or empty output return `502` with a generic JSON error.
