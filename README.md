# BreachAlert

BreachAlert is a production-ready cybersecurity breach monitoring web application. It allows users to subscribe their email addresses to a watch list and checks XposedOrNot (with future support for HIBP) for known breaches.

## Features

- **Real-Time Monitoring**: Check email addresses against the latest breach data.
- **Premium SaaS Dashboard**: Dark mode, glowing accents, responsive design.
- **Security First**: API keys remain server-side. No sensitive data in client bundles.
- **Caching**: Intelligent caching with Upstash Redis to prevent rate limiting and duplicate calls. The application sets a TTL of 24 hours (86400 seconds) using the key format `breachalert:scan:{normalizedEmail}`. If Upstash environment variables are absent, it safely falls back to direct API calls.

## Architecture

- **Frontend**: React + Vite + TypeScript
- **Styling**: Vanilla CSS (Custom Properties / Tokens)
- **Routing**: React Router DOM
- **Backend / APIs**: Netlify Functions (Serverless)
- **Breach Intelligence**: XposedOrNot API

## Setup Instructions

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```

2. Set up Environment Variables. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   *No API keys are required for the default XposedOrNot integration.*

3. Start the local development server:
   ```bash
   npm run dev
   ```

## API Endpoints

- `GET /api/check-breach?email={email}`: Validates the email and checks XposedOrNot for any known breaches.

## Project Structure

```
/src
  /components  - Reusable UI components (Navbar, etc.)
  /layouts     - Layout wrappers (DashboardLayout)
  /pages       - Page components (Landing, Dashboard, Emails, Breaches)
  /styles      - Global CSS and component utilities
/netlify
  /functions   - Serverless backend functions
```

## Security Considerations

- The application never sends raw API requests from the browser to external breach intelligence providers.
- Serverless Netlify Functions act as a secure proxy.
- Rate limiting and caching is applied on the server to prevent abuse.

## Future Improvements

- Add Stripe for premium tier subscriptions.
- Integrate automated daily background scans using Netlify Scheduled Functions.
- SMS alerting via Twilio.
