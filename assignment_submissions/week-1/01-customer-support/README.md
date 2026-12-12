# Customer Support Reply API

## Setup

Copy `.env.example` to `.env` and set `GEMINI_API_KEY` to your Gemini API key. Set `GEMINI_MODEL` to the model to use; `PORT` is optional and defaults to `3001`.

Start the server with:

```sh
npm start
```

## `POST /support/reply`

Send a JSON request with non-empty `customerName`, `complaint`, and `tone` values. `tone` must be `professional`, `friendly`, or `apologetic` (case-insensitive).

Example request:

```json
{
  "customerName": "Jordan",
  "complaint": "My order arrived damaged.",
  "tone": "friendly"
}
```

Successful response (`200 OK`):

```json
{
  "response": "Hi Jordan, I'm sorry your order arrived damaged. We can verify the damage to determine whether a replacement is available."
}
```

Invalid requests return `400` with a JSON error. Model failures or an empty model response return `502` with a generic JSON error.
