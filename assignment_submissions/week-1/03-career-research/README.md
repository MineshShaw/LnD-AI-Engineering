# Career Research API

## Setup

Copy `.env.example` to `.env` and set `GEMINI_API_KEY`, `GEMINI_MODEL`, and `TAVILY_API_KEY`. `PORT` is optional and defaults to `3003`.

Start the server with:

```sh
npm start
```

## `POST /career/analyze`

Send non-empty strings for `targetRole`, `experienceLevel`, and `location`, plus `currentSkills` as an array of non-empty strings. An empty `currentSkills` array is allowed and represents a beginner profile. Optional `weeksAvailable` must be a positive integer; if omitted, the roadmap defaults to four weeks.

Example request:

```json
{
  "targetRole": "Frontend Developer",
  "experienceLevel": "Junior",
  "location": "Toronto, Canada",
  "currentSkills": ["HTML", "CSS", "JavaScript"],
  "weeksAvailable": 6
}
```

Successful response (`200 OK`):

```json
{
  "response": "1. Current market requirements from search\n[Observed requirements and retrieved evidence]\n\n2. Existing strengths\n[Relevant strengths]\n\n3. Skill gaps and priorities\n[Prioritized gaps]\n\n4. Learning roadmap\n[Six-week roadmap]\n\n5. Project recommendations\n[Suggested projects]\n\n6. Relevant source URLs actually retrieved through search\n[URLs returned by search]"
}
```

Invalid requests return `400` with a JSON error. Search, model, or empty-output failures return `502` with a generic JSON error.
