# Shopping Advisor API

## Setup

Copy `.env.example` to `.env` and set `GEMINI_API_KEY`, `GEMINI_MODEL`, and `TAVILY_API_KEY`. `PORT` is optional and defaults to `3006`.

Start the server with:

```sh
npm start
```

## Tools

Internal store questions use the deterministic catalogue tools: `search_product`, `filter_products`, and `check_stock`. Bundle pricing and stock verification use the bonus `calculate_bundle_cost` tool.

The external Tavily Search tool is used only for external market research, online price comparisons, or external product specifications. Routine store lookups use internal catalogue data, not web search.

## `POST /shopping/chat`

Send a JSON body with a non-empty string `prompt`.

Example request:

```json
{
  "prompt": "Can I buy a Dell Inspiron today, and what is its store price?"
}
```

Successful response (`200 OK`):

```json
{
  "response": "The Dell Inspiron is listed at INR 60,000, but it is currently out of stock and is not immediately purchasable."
}
```

Invalid prompts return `400` with a JSON error. Agent or upstream failures and empty output return `502` with a generic JSON error.
