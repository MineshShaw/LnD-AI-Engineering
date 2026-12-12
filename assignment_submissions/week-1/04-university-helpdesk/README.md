# University Helpdesk API

## Setup

Copy `.env.example` to `.env` and set `GEMINI_API_KEY` and `GEMINI_MODEL` to your credentials and chosen Gemini model. `PORT` is optional and defaults to `3004`.

Start the server with:

```sh
npm start
```

## Available topics

The internal university records cover: attendance, examination, fees, library, assignments, and scholarship.

## `POST /helpdesk/chat`

Send a JSON body with a non-empty string `prompt`. The helpdesk answers university-specific questions using the internal records.

Example request:

```json
{
  "prompt": "What are the library opening hours?"
}
```

Successful response (`200 OK`):

```json
{
  "response": "The library is open from 8 AM to 10 PM."
}
```

Invalid prompts return `400` with a JSON error. Agent failures or empty output return `502` with a generic JSON error.
