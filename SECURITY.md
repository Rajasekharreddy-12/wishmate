# Security Policy — WishMate

## Reporting Vulnerabilities

If you discover a security vulnerability in WishMate, please report it responsibly.

**Do NOT** create a public GitHub issue for security vulnerabilities.

Instead, please email the maintainer directly with:

- A description of the vulnerability
- Steps to reproduce
- Expected vs actual behavior
- Your assessment of severity

We aim to acknowledge reports within 48 hours and provide a fix timeline within 5 business days.

## Security Design

### Authentication
- Supabase Authentication with email/password
- Secure session management via HTTP-only cookies
- Password requirements: minimum 8 characters, uppercase, lowercase, and number
- Email verification for new accounts
- Secure password reset flow

### Data Isolation
- **Row-Level Security (RLS)** enforced at the database level
- Every table has RLS policies ensuring users can only access their own data
- User identity is derived from the authenticated server session, never from client-provided values
- Service role key is used only for cron/scheduler operations and is never exposed to the client

### Secret Management
- All secrets stored in environment variables
- `.env` files are gitignored
- No `NEXT_PUBLIC_` prefix on server-side secrets
- Service role key, API tokens, and VAPID private keys are server-only
- Secrets are never logged or included in API responses

### Input Validation
- Server-side Zod validation on all API endpoints
- Client-side validation is a UX convenience only, never a security boundary
- Template placeholders use an allowlist — no arbitrary code execution
- HTML escaping on template variable values

### Messaging Integrations
- **No third-party password storage** — WishMate never asks for or stores Instagram, WhatsApp, Gmail, or other platform passwords
- Messaging uses official APIs only (Resend for email, Meta Cloud API for WhatsApp)
- OAuth or API key authentication for all integrations
- Access tokens stored only in server-side environment variables
- All auto-send requires explicit user consent per contact

### CSRF and Request Security
- Supabase session cookies with SameSite and Secure attributes
- CRON endpoint protected by Bearer token authentication
- Rate limiting considerations for authentication and send endpoints

### Data Export and Deletion
- Users can export all their data
- Account deletion cascades to all user data
- Deletion requires explicit typed confirmation

## Limitations
- WishMate does not implement end-to-end encryption for stored data
- Birthday and contact data is stored in plain text in the database
- Supabase infrastructure security is relied upon for database encryption at rest
- WhatsApp integration requires Meta Business approval for production use

## Responsible Disclosure

We appreciate security researchers who follow responsible disclosure practices. We commit to:

1. Not pursuing legal action against good-faith reporters
2. Working with you to understand and resolve the issue
3. Crediting you in our security acknowledgments (with your permission)
