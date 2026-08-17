# BreachAlert

BreachAlert is a production-ready cybersecurity breach monitoring web application. It allows users to subscribe their email addresses to a watch list and checks XposedOrNot for known breaches.

## Current MVP Features
- **Manual Scanning**: Check email addresses against the latest breach data on demand.
- **Email Ownership Verification**: Requires email verification before allowing a scan.
- **Supabase Authentication**: Secure login and signup with PostgreSQL + RLS.
- **Caching**: Intelligent caching with Upstash Redis to prevent rate limiting (24-hour TTL).
- **Resend Integration**: Sends email verification links and new breach alerts.
- **Premium SaaS Dashboard**: Dark mode, glowing accents, responsive design.

*Note: Automated scheduled monitoring is planned for a future version unless a working scheduler is implemented. The current MVP supports real-time manual scans and checks.*

## Architecture
- **Frontend**: React + Vite + TypeScript
- **Styling**: Vanilla CSS (Custom Properties / Tokens)
- **Routing**: React Router DOM
- **Backend / APIs**: Netlify Functions (Serverless)
- **Breach Intelligence**: XposedOrNot API
- **Database**: Supabase PostgreSQL

## Setup Instructions
1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Set up Environment Variables. Copy `.env.example` to `.env`.
3. Start the local development server:
   ```bash
   npm run dev
   ```

## API Endpoints
- `GET /api/check-breach?email={email}`: Validates email, checks cache, calls XposedOrNot, updates DB, and triggers Resend alerts.
- `POST /api/add-email`: Generates verification token and sends verification email.
- `GET /api/verify-email?token={token}`: Validates token and marks email as verified in DB.

## Security Considerations
- The application never sends raw API requests from the browser to external breach intelligence providers.
- Serverless Netlify Functions act as a secure proxy.
- RLS ensures users can only access their own monitored emails, breach events, and alerts.
- Verification tokens are strictly checked and expired appropriately.

## Future Improvements
- Integrate automated daily background scans using Netlify Scheduled Functions.
- SMS alerting via Twilio.
- Stripe integration for premium tiers.
