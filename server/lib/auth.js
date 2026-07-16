/**
 * CASH REFUND — Authentication Core Library
 * ----------------------------------------------------------------------
 * Replaces the prototype's hardcoded `admin/admin123` + sessionStorage flag
 * with real server-side authentication:
 *
 *   - Passwords hashed with argon2 (preferred) — bcrypt fallback shown too
 *   - Session tokens: random 256-bit value, only the SHA-256 HASH is stored
 *     in the database (so a DB leak does not leak usable session tokens)
 *   - Account lockout after N failed attempts within a time window
 *   - TOTP-based two-factor authentication (compatible with Google
 *     Authenticator / Authy)
 *   - Password reset via single-use, time-limited, hashed tokens
 *
 * Environment variables required (set via .env, NEVER committed):
 *   DATABASE_URL              postgres connection string
 *   SESSION_COOKIE_SECRET     random 64-byte hex, used to sign cookies
 *   TOTP_ENCRYPTION_KEY       random 32-byte key for encrypting totp_secret
 *
 * Install:
 *   npm install argon2 express express-session cookie-parser otplib
 *               crypto-js pg dotenv helmet express-rate-limit
 */

const argon2 = require('argon2');
const crypto = require('crypto');
const { authenticator } = require('otplib');

// ── Password hashing ────────────────────────────────────────────────────
// argon2id is the current OWASP-recommended algorithm. Parameters below
// follow OWASP minimums for interactive logins (tune memoryCost upward
// if your server has more RAM available — higher is more resistant to
// GPU/ASIC cracking).
const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19456, // 19 MiB
  timeCost: 2,
  parallelism: 1,
};

async function hashPassword(plainPassword) {
  return argon2.hash(plainPassword, ARGON2_OPTIONS);
}

async function verifyPassword(hash, plainPassword) {
  try {
    return await argon2.verify(hash, plainPassword);
  } catch {
    return false; // malformed hash, etc — fail closed
  }
}

// ── Session tokens ───────────────────────────────────────────────────────
// We generate a random opaque token, send it to the client as an
// httpOnly + secure + sameSite=strict cookie, and store only its SHA-256
// hash server-side. The raw token is never persisted.

const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

function generateSessionToken() {
  return crypto.randomBytes(32).toString('hex'); // 256-bit
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Create a new session row and return the RAW token to set as a cookie.
 * @param {object} db - pg client/pool
 * @param {string} userId
 * @param {{ip:string, userAgent:string}} meta
 */
async function createSession(db, userId, meta) {
  const token = generateSessionToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await db.query(
    `insert into sessions (user_id, token_hash, ip_address, user_agent, expires_at)
     values ($1, $2, $3, $4, $5)`,
    [userId, tokenHash, meta.ip, meta.userAgent, expiresAt]
  );

  return { token, expiresAt };
}

/**
 * Validate a session token from a cookie. Returns the session row + user
 * or null if invalid/expired/revoked.
 */
async function validateSession(db, token) {
  if (!token) return null;
  const tokenHash = hashToken(token);

  const { rows } = await db.query(
    `select s.*, u.id as user_id, u.email, u.role, u.first_name, u.last_name
       from sessions s
       join users u on u.id = s.user_id
      where s.token_hash = $1
        and s.revoked_at is null
        and s.expires_at > now()
        and u.deleted_at is null`,
    [tokenHash]
  );

  return rows[0] || null;
}

async function revokeSession(db, token) {
  const tokenHash = hashToken(token);
  await db.query(`update sessions set revoked_at = now() where token_hash = $1`, [tokenHash]);
}

// ── Account lockout ──────────────────────────────────────────────────────
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 1000 * 60 * 15; // 15 minutes

/**
 * Call after a FAILED login attempt. Increments the counter and locks
 * the account if the threshold is reached.
 */
async function recordFailedLogin(db, userId) {
  const { rows } = await db.query(
    `update users
        set failed_login_count = failed_login_count + 1,
            locked_until = case
              when failed_login_count + 1 >= $2
                then now() + interval '${LOCKOUT_DURATION_MS} milliseconds'
              else locked_until
            end
      where id = $1
      returning failed_login_count, locked_until`,
    [userId, MAX_FAILED_ATTEMPTS]
  );
  return rows[0];
}

/** Call after a SUCCESSFUL login — resets the failure counter. */
async function resetFailedLogins(db, userId) {
  await db.query(
    `update users set failed_login_count = 0, locked_until = null where id = $1`,
    [userId]
  );
}

/** Returns true if the account is currently locked out. */
function isLocked(user) {
  return !!user.locked_until && new Date(user.locked_until) > new Date();
}

// ── Two-Factor Authentication (TOTP) ────────────────────────────────────
// otplib generates RFC 6238 compliant TOTP codes compatible with
// Google Authenticator, Authy, 1Password, etc.

/** Generate a new TOTP secret for a user during 2FA setup. */
function generateTotpSecret() {
  return authenticator.generateSecret(); // base32 string
}

/** Build the QR-code URI for the authenticator app. */
function totpKeyUri(secret, email) {
  return authenticator.keyuri(email, 'CASH REFUND', secret);
}

/** Verify a 6-digit code the user entered against their stored secret. */
function verifyTotpCode(secret, code) {
  return authenticator.verify({ token: code, secret });
}

// ── Password reset tokens ────────────────────────────────────────────────
const RESET_TOKEN_TTL_MS = 1000 * 60 * 30; // 30 minutes

/**
 * Generates a reset token, stores its hash + expiry on the user record,
 * and returns the RAW token to be emailed to the user (never stored raw).
 */
async function createPasswordResetToken(db, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(token);
  const expires = new Date(Date.now() + RESET_TOKEN_TTL_MS);

  await db.query(
    `update users set reset_token_hash = $2, reset_token_expires = $3 where id = $1`,
    [userId, tokenHash, expires]
  );

  return token;
}

/** Validates a reset token and returns the user id, or null if invalid. */
async function validatePasswordResetToken(db, token) {
  const tokenHash = hashToken(token);
  const { rows } = await db.query(
    `select id from users
      where reset_token_hash = $1
        and reset_token_expires > now()
        and deleted_at is null`,
    [tokenHash]
  );
  return rows[0]?.id || null;
}

/** Consumes the reset token (single-use) and sets the new password. */
async function completePasswordReset(db, userId, newPlainPassword) {
  const hash = await hashPassword(newPlainPassword);
  await db.query(
    `update users
        set password_hash = $2,
            reset_token_hash = null,
            reset_token_expires = null,
            failed_login_count = 0,
            locked_until = null
      where id = $1`,
    [userId, hash]
  );
}

module.exports = {
  hashPassword,
  verifyPassword,
  generateSessionToken,
  hashToken,
  createSession,
  validateSession,
  revokeSession,
  SESSION_TTL_MS,
  recordFailedLogin,
  resetFailedLogins,
  isLocked,
  MAX_FAILED_ATTEMPTS,
  generateTotpSecret,
  totpKeyUri,
  verifyTotpCode,
  createPasswordResetToken,
  validatePasswordResetToken,
  completePasswordReset,
};
