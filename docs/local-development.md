# Local development

## Requirements
- Node.js 20 or newer
- npm
- An OpenAI API key for live AI drafting
- A Supabase project for persistence (not yet wired into the API service)

## Run locally
1. Clone this repository.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Add your OpenAI API key to `.env`.
5. Run `npm run dev`.
6. Check `http://localhost:3000/health`.

## Draft a reply
Send a POST request to `http://localhost:3000/v1/drafts/sales-reply`:

```json
{
  "customerMessage": "I'm interested. How much is it and how quickly can I get it?",
  "channel": "web",
  "businessName": "Example Business",
  "knowledge": [
    {
      "title": "Product price",
      "content": "The approved listed price is $49 CAD."
    },
    {
      "title": "Delivery",
      "content": "Delivery timing is not yet confirmed. Ask the team before promising a date."
    }
  ]
}
```

The endpoint returns a draft and never sends a message. The API currently accepts knowledge facts in the request body for development/testing; production must load approved facts from the authenticated workspace in Supabase.

## Tests
Run `npm test`, then `npm run build`.

## Current limitations
- No social platform integration is implemented.
- No authentication or tenant authorization is wired into the HTTP API yet.
- Supabase schema is provided but database persistence is not yet connected.
- The API is draft-only. Do not deploy it as a public production service until authentication, rate limiting, tenant isolation, logging, and abuse controls are implemented.
