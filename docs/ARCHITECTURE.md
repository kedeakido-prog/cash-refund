# CASH REFUND — Backend Architecture & Security Audit
## Production Readiness Report

---

## 1. SECURITY AUDIT — Current Prototype (Critical Findings)

### CRITICAL — Admin Authentication (admin-login.html)

The current implementation has no real security. Specific issues:

```javascript
// What exists today in admin-login.html (DO NOT SHIP):
const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'admin123'  // plaintext, visible in browser source code
};

if (username === ADMIN_CREDENTIALS.username &&
    password === ADMIN_CREDENTIALS.password) {
  sessionStorage.setItem('admin-authenticated', '1'); // client-controlled
  window.location.href = 'admin-dashboard.html';
}
```

Any person who:
- Views page source (Ctrl+U) sees the password immediately
- Opens browser console and types `sessionStorage.setItem('admin-authenticated','1')`
- Uses curl without any session cookies

...has full admin access. There is no server involved at all.

**Severity: CRITICAL — Block launch until resolved**

### HIGH — No Server-Side Enforcement

All admin pages (`admin-claims.html`, `admin-customers.html`, etc.) check:

```javascript
function checkAdminAuth() {
  if (sessionStorage.getItem('admin-authenticated') !== '1') {
    window.location.href = 'admin-login.html';
    return false;
  }
  return true;
}
```

This redirect can be bypassed by: disabling JavaScript, navigating directly to the URL,
or any of the sessionStorage techniques above.

**Impact:** All customer data (names, emails, amounts, claim IDs) accessible to anyone
with the URL.

### HIGH — No Role Separation

There is one hardcoded credential for everything. No distinction between admin,
support agent, or read-only roles. Anyone who knows `admin/admin123` can delete
records, export all data, and change any claim status.

### MEDIUM — Mock Data Shipped as Real

`shared/data.js` contains realistic-looking customer names, emails, claim IDs, and
amounts used as "demo" data. If this file is deployed to production, it will present
fictional people's data as real claims to actual users.

### MEDIUM — No CSRF Protection

Form submissions (contact form, claim submission) have no CSRF tokens. An attacker
can craft a malicious page that submits claims or contact messages on behalf of a
logged-in user.

### MEDIUM — No Rate Limiting on Frontend

The current submit-claim.html and contact.html forms have client-side validation only.
A bot can submit thousands of claims per second — there is no server to rate-limit
against because there is no server.

### LOW — `localStorage` Language Preference

Storing only `cr-language` in localStorage is acceptable (low sensitivity). Not a
security issue but worth noting for GDPR cookie consent: localStorage is not governed
by cookie law in most jurisdictions, so no consent banner is needed for this key alone.

---

## 2. NEW ARCHITECTURE EXPLANATION

### Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         BROWSER (Frontend)                          │
│  Static files: HTML/CSS/JS (hosted on Hostinger/Vercel/Netlify)     │
│  NO credentials. NO direct database access. NO admin logic.         │
└─────────────────────────────┬───────────────────────────────────────┘
                              │ HTTPS only
                              │ POST/GET /api/...
                              │ httpOnly session cookie
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      EXPRESS API SERVER                             │
│  Node.js + Express                                                  │
│  Helmet (security headers)  |  CORS (exact origin only)            │
│  express-rate-limit         |  cookie-parser                        │
│                                                                     │
│  Routes:                                                            │
│    /api/auth/*    — login, logout, 2FA, password reset              │
│    /api/claims/*  — CRUD + document upload + status transitions     │
│    /api/users/*   — profile management, admin user ops             │
│    /api/admin/*   — audit logs, analytics (admin role only)        │
└──────────────┬──────────────────────────────────┬──────────────────┘
               │                                  │
               ▼                                  ▼
┌──────────────────────────┐      ┌───────────────────────────────────┐
│  PostgreSQL (Supabase)   │      │  Private Object Storage           │
│                          │      │  (Supabase Storage)               │
│  Tables (all RLS-gated): │      │                                   │
│    users                 │      │  Bucket: claim-documents          │
│    sessions              │      │  Access: signed URLs only         │
│    claims                │      │  (short-lived, per-user)          │
│    claim_status_history  │      │  No public URLs ever              │
│    claim_notes           │      └───────────────────────────────────┘
│    documents             │
│    transactions          │
│    notifications         │
│    activity_logs         │
└──────────────────────────┘
```

### Authentication Flow (replaces admin-login.html client-side check)

```
1. Browser POST /api/auth/login { email, password }
2. Server looks up user by email
3. argon2.verify(storedHash, submittedPassword) — timing-safe comparison
4. If 2FA enabled: verify TOTP code
5. Create session: random 256-bit token generated server-side
6. Store SHA-256(token) in sessions table — raw token never persisted
7. Set httpOnly + Secure + SameSite=Strict cookie with raw token
8. Return user info (no password hash, no internal IDs beyond what's needed)

On each subsequent request:
1. Cookie sent automatically (httpOnly, browser cannot read it with JS)
2. Server hashes the cookie value and queries sessions table
3. Checks: not expired, not revoked, user account not deleted
4. Attaches req.user for downstream handlers
```

### Role-Based Access Control

Three roles, enforced at three independent layers (defense in depth):

```
Layer 1: Express middleware (requireRole('admin'))
  — Rejects requests from the wrong role at the HTTP level

Layer 2: Route logic (check customer_id === req.user.id)
  — Ensures customers can only access their own records

Layer 3: PostgreSQL RLS policies (WHERE customer_id = auth_uid())
  — Database refuses to return/modify rows even if Layer 1+2 have a bug
```

### Document Security Model

```
Upload path:
  Browser → POST /api/claims/:id/documents (multipart/form-data)
  → multer validates MIME type + size in memory
  → Server streams to private Supabase Storage bucket
  → Only the storage path is saved in documents table (no public URL)

Download path:
  Browser → GET /api/claims/:id/documents/:docId
  → Server verifies: session valid + (customer owns claim OR is staff)
  → Server generates signed URL (60-second expiry) via service role
  → Returns URL to browser — link expires, cannot be shared

Quarantine path (future):
  → ClamAV/similar scans buffer before storage
  → Sets documents.status = 'quarantined'
  → Download endpoint returns 423 Locked
  → Admin notified via notification queue
```

---

## 3. SECURITY IMPROVEMENTS IMPLEMENTED

| Area | Before | After |
|------|--------|-------|
| Password storage | Plaintext in JS source | argon2id hash (19MB/2t/1p) |
| Auth enforcement | Client-side sessionStorage flag | Server-side session with hashed token |
| Session token | N/A | 256-bit random, only hash stored in DB |
| Account lockout | None | 5 attempts → 15 min lock |
| Rate limiting | None | 10 login attempts / 15 min / IP |
| RBAC | None (one credential) | admin / support_agent / customer |
| DB enforcement | None | Row Level Security on every table |
| Document access | N/A | Private bucket + signed URLs only |
| 2FA | None | TOTP (RFC 6238), confirmed before enable |
| Password reset | None | Single-use hashed token, 30 min expiry |
| Audit trail | None | activity_logs on every sensitive action |
| Security headers | None | Helmet: CSP, HSTS, X-Frame-Options, etc. |
| CORS | * (open) | Exact origin allowlist + credentials |
| Cookie flags | N/A | httpOnly + Secure + SameSite=Strict |

---

## 4. DATABASE DESIGN — Key Decisions Explained

### Why UUIDs (not sequential integers)?

Sequential IDs (`/claims/1`, `/claims/2`) allow enumeration — an attacker can
iterate claim IDs to access other users' data. UUIDs (`gen_random_uuid()`) are
unpredictable, making guessing impossible even if an authorization check were missed.

### Why `citext` for email?

`citext` is case-insensitive text. `User@Example.COM` and `user@example.com` are
treated as equal, preventing duplicate registrations from case variants while keeping
the stored value exactly as entered.

### Why numeric(12,2) for money?

Float types (float4, float8, JavaScript `number`) cannot represent many decimal
values exactly — `0.1 + 0.2 = 0.30000000000000004`. For financial data, `NUMERIC`
(arbitrary precision fixed-point) is mandatory. Never use floats for money.

### Why soft-delete (deleted_at) on users?

Financial records (claims, transactions, activity logs) reference user IDs. Hard
deletion would break referential integrity and destroy the audit trail. Soft deletion
preserves history while logically removing the account. GDPR erasure requests are
handled by zeroing out PII fields (`first_name`, `last_name`, `email`, `phone`,
`address`) — not by deleting the row.

### Why store only SHA-256(token) in sessions?

If the database is compromised, an attacker gets hashes, not tokens. They cannot
reverse SHA-256 to derive the original cookie value, so all sessions remain
effectively invalidated from the attacker's perspective. This is the same principle
as password hashing but for session tokens.

---

## 5. FILES IN THIS PACKAGE

```
backend-architecture/
├── sql/
│   ├── 01_schema.sql          Database schema (run first)
│   └── 02_rls_policies.sql    Row Level Security (run second)
├── server/
│   ├── index.js               Express server entry point
│   ├── lib/
│   │   ├── auth.js            Password hashing, sessions, lockout, 2FA, reset
│   │   └── storage.js         Private file storage adapter (Supabase)
│   ├── middleware/
│   │   └── auth.js            attachUser, requireAuth, requireRole, logActivity
│   └── routes/
│       ├── auth.js            /api/auth/* endpoints
│       └── claims.js          /api/claims/* endpoints (workflow Steps 1-6)
└── docs/
    └── ARCHITECTURE.md        This file
```

---

## 6. DEPLOYMENT STEPS

### Step 1: Database

```bash
# In Supabase SQL Editor, run in order:
# 1. sql/01_schema.sql
# 2. sql/02_rls_policies.sql

# Create the private storage bucket:
# Dashboard → Storage → New bucket → "claim-documents" → Private (uncheck Public)
```

### Step 2: Environment variables

```bash
# .env (NEVER commit this file — add to .gitignore immediately)
DATABASE_URL=postgresql://postgres:[password]@db.[ref].supabase.co:5432/postgres
SUPABASE_URL=https://[ref].supabase.co
SUPABASE_SERVICE_ROLE_KEY=[service-role-key-from-supabase-dashboard]
SESSION_COOKIE_SECRET=[run: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"]
TOTP_ENCRYPTION_KEY=[run: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"]
FRONTEND_ORIGIN=https://your-domain.com
NODE_ENV=production
PORT=3001
```

### Step 3: Install dependencies

```bash
cd backend-architecture/server
npm init -y
npm install express pg dotenv helmet cookie-parser cors express-rate-limit \
            argon2 otplib multer @supabase/supabase-js
```

### Step 4: Create first admin user

```sql
-- Run in Supabase SQL Editor (once only)
-- Replace the hash with the output of:
--   node -e "require('argon2').hash('YourStrongPassword123!').then(console.log)"
INSERT INTO users (email, password_hash, role, first_name, last_name)
VALUES (
  'admin@cashrefund.com',
  '$argon2id$v=19$m=19456,t=2,p=1$...[hash output from command above]...',
  'admin',
  'Admin',
  'User'
);
```

### Step 5: Update frontend admin-login.html

Replace the current credential check with:

```javascript
// In admin-login.html, replace the entire loginBtn onclick handler with:
document.getElementById('login-btn').addEventListener('click', async () => {
  const email    = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;

  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // send/receive cookies
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();

  if (res.ok && data.user) {
    // Admin-check can be done against data.user.role
    if (data.user.role === 'admin' || data.user.role === 'support_agent') {
      window.location.href = 'admin-dashboard.html';
    } else {
      showError('Access denied — insufficient permissions.');
    }
  } else if (data.requiresTotp) {
    // Show 2FA code input
    document.getElementById('totp-section').style.display = 'block';
  } else {
    showError(data.error || 'Login failed.');
  }
});
```

Update `checkAdminAuth()` in `admin.js`:

```javascript
async function checkAdminAuth() {
  const res = await fetch('/api/auth/me', { credentials: 'include' });
  if (!res.ok) {
    window.location.href = 'admin-login.html';
    return false;
  }
  const { user } = await res.json();
  if (!['admin','support_agent'].includes(user.role)) {
    window.location.href = 'admin-login.html';
    return false;
  }
  return true;
}
```

---

## 7. REMAINING RECOMMENDATIONS BEFORE LAUNCH

### Must-have (block launch):

1. **Remove `shared/data.js` mock data** — delete all `mockClaims`, `mockCustomers`, etc.
   Replace with real API calls to `/api/claims`, `/api/users`. Mock data showing fake
   customer names and claims cannot be in production.

2. **Remove hardcoded credentials** from `admin-login.html` and `admin.js`.

3. **HTTPS only** — configure the hosting platform to redirect all HTTP to HTTPS and
   set HSTS. Without HTTPS, the session cookie (`Secure` flag) won't be sent.

4. **Transactional email** — implement the `sendPasswordResetEmail()` and notification
   queue stubs in the auth routes. Resend (which you've used before) or SES both work.

5. **Deploy API server** — the Express server needs a hosting environment:
   Railway.app, Render, Fly.io, or a VPS. Hostinger shared hosting cannot run Node.js
   servers — a separate process is needed.

6. **Legal registration** — operating a platform that handles financial refund claims
   on behalf of third parties is regulated in most jurisdictions. Consult a lawyer
   before accepting real customers.

### Should-have (address within first sprint):

7. **Email verification** — users should verify their email before submitting claims.
   The `email_verified_at` column is already in the schema.

8. **Virus scanning** — the `documents.status = 'pending_scan'` column is ready.
   Integrate ClamAV via a worker process or a commercial API (e.g. VirusTotal,
   Cloudmersive) before accepting document uploads.

9. **GDPR compliance** — implement the `/api/users/me/delete` endpoint that zeroes
   PII fields while preserving financial audit records.

10. **Monitoring** — add error tracking (Sentry) and uptime monitoring (BetterStack)
    before any real users land on the platform.

11. **CSP nonce** — the current Content-Security-Policy in server/index.js uses
    `'unsafe-inline'` for styles. For maximum XSS protection, move to nonce-based CSP.

### Nice-to-have (post-launch):

12. **Webhook notifications** — fire webhooks to the customer's email provider when
    claim status changes (the notifications table is ready, needs a background worker).

13. **Admin audit log UI** — the `activity_logs` table captures everything; build a
    searchable admin page that reads from `/api/admin/logs`.

14. **Claim PDF generation** — the existing `shared/pdf-fill.js` (pdf-lib) should
    call the backend to verify claim data before generating a certificate, rather than
    reading from the client-side mock data array.

15. **Penetration test** — commission a professional web application pentest before
    accepting real financial claims.
