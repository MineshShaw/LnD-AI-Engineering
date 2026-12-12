# Interview Evaluator API

## Setup

Copy `.env.example` to `.env` and set `GEMINI_API_KEY` to your Gemini API key. `GEMINI_MODEL` selects the Gemini model. `PORT` is optional and defaults to `3002`.

Start the server with:

```sh
npm start
```

## `POST /interview/evaluate`

Send a JSON request with non-empty string values for `topic`, `difficulty`, `question`, and `candidateAnswer`. The optional `referenceAnswer` must also be a non-empty string when included.

Example request:

```json
{
  "topic": "JavaScript",
  "difficulty": "intermediate",
  "question": "What is a closure?",
  "candidateAnswer": "A closure is a function that remembers its lexical scope.",
  "referenceAnswer": "A closure combines a function with access to its lexical environment."
}
```

Successful response (`200 OK`):

```json
{
  "response": "Score: 8/10\nVerdict: Mostly correct\nStrengths: Correctly identifies that a closure retains lexical scope.\nMissing concepts: Could explain that the function retains access even after the outer function returns.\nImproved answer: A closure is a function together with access to its lexical environment, allowing it to use variables from an enclosing scope.\nFollow-up: How might a closure be used to create private state?"
}
```

Invalid requests return `400` with a JSON error. Model failures or empty output return `502` with a generic JSON error.
