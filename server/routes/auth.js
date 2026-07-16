/**
 * CASH REFUND — Authentication Routes
 * ----------------------------------------------------------------------
 * Mount at /api/auth
 *
 * Replaces admin-login.html's client-side credential check entirely.
 * The frontend should POST to these endpoints instead of comparing
 * username/password in JavaScript.
 */

const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  verifyPassword,
  hashPassword,
  createSession,
  revokeSession,
  recordFailedLogin,
  resetFailedLogins,
  isLocked,
  verifyTotpCode,
  generateTotpSecret,
  totpKeyUri,
  createPasswordResetToken,
  validatePasswordResetToken,
  completePasswordReset,
  SESSION_TTL_MS,
} = require('../lib/auth');
const { requireAuth, logActivity } = require('../middleware/auth');

module.exports = function authRoutes(db) {
  const router = express.Router();

  // ── Rate limiting ────────────────────────────────────────────────────
  // Limits brute-force attempts independent of the per-account lockout —
  // protects against distributed attacks across many accounts/IPs.
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10,                  // 10 attempts per IP per window
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many login attempts. Please try again later.' },
  });

  const cookieOpts = {
    httpOnly: true,
    secure: true,        // HTTPS only — set to false ONLY in local dev over http
    sameSite: 'strict',
    maxAge: SESSION_TTL_MS,
    path: '/',
  };

  // ──────────────────────────────────────────────────────────────────────
  // POST /api/auth/login
  // Body: { email, password, totpCode? }
  // ──────────────────────────────────────────────────────────────────────
  router.post('/login', loginLimiter, async (req, res) => {
    const { email, password, totpCode } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const { rows } = await db.query(
      `select * from users where email = $1 and deleted_at is null`,
      [email.toLowerCase().trim()]
    );
    const user = rows[0];

    // Always perform a hash comparison even if user doesn't exist —
    // prevents timing attacks that reveal whether an email is registered.
    const dummyHash = '$argon2id$v=19$m=19456,t=2,p=1$YWFhYWFhYWFhYWFhYWFhYQ$placeholderplaceholderplaceholder';
    const passwordOk = await verifyPassword(user?.password_hash || dummyHash, password);

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (isLocked(user)) {
      await logActivity(db, { actorId: user.id, action: 'login_blocked_locked', req });
      return res.status(423).json({
        error: 'Account temporarily locked due to repeated failed login attempts. Try again later.',
      });
    }

    if (!passwordOk) {
      const result = await recordFailedLogin(db, user.id);
      await logActivity(db, { actorId: user.id, action: 'login_failed', req,
        metadata: { failedCount: result.failed_login_count } });
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // ── 2FA check ─────────────────────────────────────────────────────
    if (user.totp_enabled) {
      if (!totpCode) {
        // Signal the frontend to prompt for the 2FA code (do NOT issue a session yet)
        return res.status(200).json({ requiresTotp: true });
      }
      const secret = decryptTotpSecret(user.totp_secret); // see note below
      if (!verifyTotpCode(secret, totpCode)) {
        await recordFailedLogin(db, user.id);
        await logActivity(db, { actorId: user.id, action: 'login_2fa_failed', req });
        return res.status(401).json({ error: 'Invalid two-factor code.' });
      }
    }

    // ── Success ──────────────────────────────────────────────────────
    await resetFailedLogins(db, user.id);
    const { token } = await createSession(db, user.id, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    res.cookie('session', token, cookieOpts);

    await logActivity(db, { actorId: user.id, action: 'login_success', req });

    return res.json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.first_name,
        lastName: user.last_name,
      },
    });
  });

  // ──────────────────────────────────────────────────────────────────────
  // POST /api/auth/logout
  // ──────────────────────────────────────────────────────────────────────
  router.post('/logout', requireAuth, async (req, res) => {
    const token = req.cookies?.session;
    if (token) await revokeSession(db, token);
    res.clearCookie('session', { path: '/' });
    await logActivity(db, { actorId: req.user.id, action: 'logout', req });
    res.json({ ok: true });
  });

  // ──────────────────────────────────────────────────────────────────────
  // GET /api/auth/me — returns the current authenticated user
  // ──────────────────────────────────────────────────────────────────────
  router.get('/me', requireAuth, (req, res) => {
    res.json({ user: req.user });
  });

  // ──────────────────────────────────────────────────────────────────────
  // POST /api/auth/2fa/setup — generates a TOTP secret + QR code URI
  // ──────────────────────────────────────────────────────────────────────
  router.post('/2fa/setup', requireAuth, async (req, res) => {
    const secret = generateTotpSecret();
    const uri = totpKeyUri(secret, req.user.email);

    // Store encrypted secret, but do NOT enable 2FA until the user confirms
    // a valid code (prevents lockout from a typo'd setup).
    await db.query(
      `update users set totp_secret = $2 where id = $1`,
      [req.user.id, encryptTotpSecret(secret)]
    );

    res.json({ secret, qrUri: uri });
  });

  // ──────────────────────────────────────────────────────────────────────
  // POST /api/auth/2fa/confirm — verify a code to enable 2FA
  // ──────────────────────────────────────────────────────────────────────
  router.post('/2fa/confirm', requireAuth, async (req, res) => {
    const { code } = req.body;
    const { rows } = await db.query(`select totp_secret from users where id = $1`, [req.user.id]);
    const secret = decryptTotpSecret(rows[0]?.totp_secret);

    if (!secret || !verifyTotpCode(secret, code)) {
      return res.status(400).json({ error: 'Invalid code. Please try again.' });
    }

    await db.query(`update users set totp_enabled = true where id = $1`, [req.user.id]);
    await logActivity(db, { actorId: req.user.id, action: '2fa_enabled', req });
    res.json({ ok: true });
  });

  // ──────────────────────────────────────────────────────────────────────
  // POST /api/auth/password-reset/request
  // Body: { email }
  // Always returns 200 regardless of whether the email exists, to avoid
  // leaking which emails are registered.
  // ──────────────────────────────────────────────────────────────────────
  router.post('/password-reset/request', loginLimiter, async (req, res) => {
    const { email } = req.body;
    const { rows } = await db.query(
      `select id from users where email = $1 and deleted_at is null`,
      [(email || '').toLowerCase().trim()]
    );

    if (rows[0]) {
      const token = await createPasswordResetToken(db, rows[0].id);
      // TODO integrate transactional email provider (e.g. Resend, SES)
      // sendPasswordResetEmail(email, token)
      await logActivity(db, { actorId: rows[0].id, action: 'password_reset_requested', req });
    }

    res.json({ message: 'If an account exists for that email, a reset link has been sent.' });
  });

  // ──────────────────────────────────────────────────────────────────────
  // POST /api/auth/password-reset/complete
  // Body: { token, newPassword }
  // ──────────────────────────────────────────────────────────────────────
  router.post('/password-reset/complete', async (req, res) => {
    const { token, newPassword } = req.body;

    if (!newPassword || newPassword.length < 10) {
      return res.status(400).json({ error: 'Password must be at least 10 characters.' });
    }

    const userId = await validatePasswordResetToken(db, token);
    if (!userId) {
      return res.status(400).json({ error: 'Invalid or expired reset link.' });
    }

    await completePasswordReset(db, userId, newPassword);
    await logActivity(db, { actorId: userId, action: 'password_reset_completed', req });

    res.json({ message: 'Password updated successfully. You may now log in.' });
  });

  return router;
};

// ── TOTP secret encryption helpers ────────────────────────────────────────
// totp_secret is stored encrypted at rest using AES-256-GCM with a key from
// TOTP_ENCRYPTION_KEY env var (never the same as session/cookie secrets).
const crypto = require('crypto');
const ENC_KEY = Buffer.from(process.env.TOTP_ENCRYPTION_KEY || '', 'hex'); // 32 bytes

function encryptTotpSecret(plain) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', ENC_KEY, iv);
  const enc = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, enc]).toString('base64');
}

function decryptTotpSecret(stored) {
  if (!stored) return null;
  const buf = Buffer.from(stored, 'base64');
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const enc = buf.subarray(28);
  const decipher = crypto.createDecipheriv('aes-256-gcm', ENC_KEY, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(enc), decipher.final()]).toString('utf8');
}
