/**
 * CASH REFUND — Auth & RBAC Middleware
 * ----------------------------------------------------------------------
 * Use these to protect Express routes. Replaces the prototype's
 * `checkAdminAuth()` (which only checked a client-controlled
 * sessionStorage flag and could be bypassed in the browser console).
 */

const { validateSession } = require('./auth');

/**
 * Attaches `req.user` if a valid session cookie is present.
 * Does NOT block the request — use `requireAuth` / `requireRole` for that.
 * Mount this globally so req.user is available everywhere.
 */
function attachUser(db) {
  return async (req, res, next) => {
    const token = req.cookies?.session;
    if (!token) return next();

    const session = await validateSession(db, token);
    if (session) {
      req.user = {
        id: session.user_id,
        email: session.email,
        role: session.role,
        firstName: session.first_name,
        lastName: session.last_name,
      };
    }
    next();
  };
}

/** Blocks the request unless a valid session is present. */
function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  next();
}

/**
 * Blocks the request unless req.user.role is one of `roles`.
 * Usage: requireRole('admin'), requireRole('admin','support_agent')
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions.' });
    }
    next();
  };
}

/**
 * Logs an entry to activity_logs. Call this from route handlers after
 * sensitive operations (login, status change, document access, etc.)
 *
 * Example:
 *   await logActivity(db, { actorId: req.user.id, action: 'claim_status_changed',
 *     targetType: 'claim', targetId: claim.id, req,
 *     metadata: { from: 'pending_review', to: 'approved' } });
 */
async function logActivity(db, { actorId, action, targetType, targetId, req, metadata }) {
  await db.query(
    `insert into activity_logs (actor_id, action, target_type, target_id, ip_address, user_agent, metadata)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [
      actorId || null,
      action,
      targetType || null,
      targetId || null,
      req?.ip || null,
      req?.headers?.['user-agent'] || null,
      metadata ? JSON.stringify(metadata) : null,
    ]
  );
}

module.exports = { attachUser, requireAuth, requireRole, logActivity };
