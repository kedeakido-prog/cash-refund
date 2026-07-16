/**
 * CASH REFUND — Claims API Routes
 * ----------------------------------------------------------------------
 * Mount at /api/claims
 *
 * Implements the workflow from the spec:
 *   pending_review -> under_investigation -> additional_info_required
 *                   -> approved | rejected -> completed
 *
 * All mutating routes log to activity_logs and claim_status_history.
 */

const express = require('express');
const multer = require('multer');
const { requireAuth, requireRole, logActivity } = require('../middleware/auth');

const VALID_STATUSES = [
  'pending_review',
  'under_investigation',
  'additional_info_required',
  'approved',
  'rejected',
  'completed',
];

// Allowed transitions — prevents skipping steps or invalid jumps
const ALLOWED_TRANSITIONS = {
  pending_review: ['under_investigation', 'additional_info_required', 'rejected'],
  under_investigation: ['additional_info_required', 'approved', 'rejected'],
  additional_info_required: ['under_investigation', 'rejected'],
  approved: ['completed'],
  rejected: [],     // terminal
  completed: [],    // terminal
};

// ── File upload config ────────────────────────────────────────────────────
const ALLOWED_MIME = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const upload = multer({
  storage: multer.memoryStorage(), // buffer in memory, then stream to private storage
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME.includes(file.mimetype)) {
      return cb(new Error('Unsupported file type. Allowed: PDF, JPG, PNG, WEBP, GIF.'));
    }
    cb(null, true);
  },
});

module.exports = function claimsRoutes(db, storage) {
  const router = express.Router();

  // ──────────────────────────────────────────────────────────────────────
  // POST /api/claims — Customer submits a new claim (Step 1)
  // ──────────────────────────────────────────────────────────────────────
  router.post('/', requireAuth, requireRole('customer'), async (req, res) => {
    const {
      claimType, merchantName, orderNumber, purchaseDate,
      purchaseAmount, description,
    } = req.body;

    if (!merchantName || !orderNumber || !purchaseAmount || !description) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }
    if (description.trim().length < 20) {
      return res.status(400).json({ error: 'Description must be at least 20 characters.' });
    }
    if (Number(purchaseAmount) <= 0) {
      return res.status(400).json({ error: 'Purchase amount must be greater than zero.' });
    }

    const { rows } = await db.query(
      `insert into claims
         (customer_id, claim_type, merchant_name, order_number, purchase_date,
          purchase_amount, description, status)
       values ($1,$2,$3,$4,$5,$6,$7,'pending_review')
       returning *`,
      [req.user.id, claimType, merchantName, orderNumber, purchaseDate || null, purchaseAmount, description]
    );

    const claim = rows[0];

    await db.query(
      `insert into claim_status_history (claim_id, old_status, new_status, changed_by, note)
       values ($1, null, 'pending_review', $2, 'Claim submitted by customer')`,
      [claim.id, req.user.id]
    );

    await logActivity(db, {
      actorId: req.user.id, action: 'claim_created', req,
      targetType: 'claim', targetId: claim.id,
    });

    res.status(201).json({ claim });
  });

  // ──────────────────────────────────────────────────────────────────────
  // POST /api/claims/:id/documents — Upload supporting documents (Step 2)
  // ──────────────────────────────────────────────────────────────────────
  router.post('/:id/documents', requireAuth, upload.array('files', 10), async (req, res) => {
    const claimId = req.params.id;

    // Verify ownership (customer) or staff access
    const { rows: claimRows } = await db.query(`select * from claims where id = $1`, [claimId]);
    const claim = claimRows[0];
    if (!claim) return res.status(404).json({ error: 'Claim not found.' });

    const isOwner = claim.customer_id === req.user.id;
    const isStaff = ['admin', 'support_agent'].includes(req.user.role);
    if (!isOwner && !isStaff) return res.status(403).json({ error: 'Forbidden.' });

    if (!req.files?.length) {
      return res.status(400).json({ error: 'At least one file is required.' });
    }

    const inserted = [];
    for (const file of req.files) {
      // Upload to private bucket — path includes claim id for organisation,
      // a random component to prevent filename collisions/guessing.
      const storagePath = await storage.uploadPrivate({
        bucket: 'claim-documents',
        path: `${claimId}/${crypto.randomUUID()}-${sanitizeFilename(file.originalname)}`,
        buffer: file.buffer,
        contentType: file.mimetype,
      });

      const { rows } = await db.query(
        `insert into documents (claim_id, uploaded_by, storage_path, original_name, mime_type, size_bytes, status)
         values ($1,$2,$3,$4,$5,$6,'pending_scan')
         returning id, original_name, mime_type, size_bytes, status, created_at`,
        [claimId, req.user.id, storagePath, file.originalname, file.mimetype, file.size]
      );
      inserted.push(rows[0]);

      // TODO: enqueue for virus scanning (e.g. ClamAV via a worker queue).
      // On scan completion, update documents.status to 'clean' or 'quarantined'.
    }

    await logActivity(db, {
      actorId: req.user.id, action: 'documents_uploaded', req,
      targetType: 'claim', targetId: claimId,
      metadata: { count: inserted.length },
    });

    res.status(201).json({ documents: inserted });
  });

  // ──────────────────────────────────────────────────────────────────────
  // GET /api/claims/:id/documents/:docId — Download a document (private, permission-checked)
  // ──────────────────────────────────────────────────────────────────────
  router.get('/:id/documents/:docId', requireAuth, async (req, res) => {
    const { id: claimId, docId } = req.params;

    const { rows } = await db.query(
      `select d.*, c.customer_id from documents d
         join claims c on c.id = d.claim_id
        where d.id = $1 and d.claim_id = $2`,
      [docId, claimId]
    );
    const doc = rows[0];
    if (!doc) return res.status(404).json({ error: 'Document not found.' });

    const isOwner = doc.customer_id === req.user.id;
    const isStaff = ['admin', 'support_agent'].includes(req.user.role);
    if (!isOwner && !isStaff) return res.status(403).json({ error: 'Forbidden.' });

    if (doc.status === 'quarantined') {
      return res.status(423).json({ error: 'This file has been quarantined and is unavailable.' });
    }

    await logActivity(db, {
      actorId: req.user.id, action: 'document_accessed', req,
      targetType: 'document', targetId: doc.id,
    });

    // Generates a short-lived signed URL — never a permanent public link
    const url = await storage.getSignedUrl({ bucket: 'claim-documents', path: doc.storage_path, expiresIn: 60 });
    res.json({ url });
  });

  // ──────────────────────────────────────────────────────────────────────
  // GET /api/claims — list claims (own claims for customers, all for staff)
  // ──────────────────────────────────────────────────────────────────────
  router.get('/', requireAuth, async (req, res) => {
    const { status, search, page = 1, pageSize = 25 } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);

    const conditions = [];
    const params = [];

    if (req.user.role === 'customer') {
      params.push(req.user.id);
      conditions.push(`customer_id = $${params.length}`);
    }

    if (status && VALID_STATUSES.includes(status)) {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(claim_number ilike $${params.length} or merchant_name ilike $${params.length} or order_number ilike $${params.length})`);
    }

    const where = conditions.length ? `where ${conditions.join(' and ')}` : '';
    params.push(Number(pageSize), offset);

    const { rows } = await db.query(
      `select * from claims ${where} order by submitted_at desc limit $${params.length - 1} offset $${params.length}`,
      params
    );

    res.json({ claims: rows });
  });

  // ──────────────────────────────────────────────────────────────────────
  // GET /api/claims/:id — claim detail + status history + notes (staff only for notes)
  // ──────────────────────────────────────────────────────────────────────
  router.get('/:id', requireAuth, async (req, res) => {
    const { rows: claimRows } = await db.query(`select * from claims where id = $1`, [req.params.id]);
    const claim = claimRows[0];
    if (!claim) return res.status(404).json({ error: 'Claim not found.' });

    const isOwner = claim.customer_id === req.user.id;
    const isStaff = ['admin', 'support_agent'].includes(req.user.role);
    if (!isOwner && !isStaff) return res.status(403).json({ error: 'Forbidden.' });

    const { rows: history } = await db.query(
      `select * from claim_status_history where claim_id = $1 order by created_at asc`,
      [claim.id]
    );

    const { rows: documents } = await db.query(
      `select id, original_name, mime_type, size_bytes, status, created_at
         from documents where claim_id = $1 order by created_at asc`,
      [claim.id]
    );

    let notes = [];
    if (isStaff) {
      const { rows: noteRows } = await db.query(
        `select n.*, u.first_name, u.last_name from claim_notes n
           join users u on u.id = n.author_id
          where n.claim_id = $1 order by n.created_at asc`,
        [claim.id]
      );
      notes = noteRows;
    }

    res.json({ claim, history, documents, notes });
  });

  // ──────────────────────────────────────────────────────────────────────
  // PATCH /api/claims/:id/status — Admin/Agent changes claim status (Steps 3-6)
  // Body: { status, note? }
  // ──────────────────────────────────────────────────────────────────────
  router.patch('/:id/status', requireAuth, requireRole('admin', 'support_agent'), async (req, res) => {
    const { status: newStatus, note, finalRefundAmount } = req.body;

    if (!VALID_STATUSES.includes(newStatus)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }

    const { rows: claimRows } = await db.query(`select * from claims where id = $1`, [req.params.id]);
    const claim = claimRows[0];
    if (!claim) return res.status(404).json({ error: 'Claim not found.' });

    const allowed = ALLOWED_TRANSITIONS[claim.status] || [];
    if (!allowed.includes(newStatus)) {
      return res.status(409).json({
        error: `Cannot transition from '${claim.status}' to '${newStatus}'.`,
        allowedTransitions: allowed,
      });
    }

    const timestampField = {
      under_investigation: 'reviewed_at',
      approved: 'decided_at',
      rejected: 'decided_at',
      completed: 'completed_at',
    }[newStatus];

    const updates = ['status = $2'];
    const params = [req.params.id, newStatus];

    if (timestampField) {
      updates.push(`${timestampField} = now()`);
    }
    if (newStatus === 'approved' && finalRefundAmount) {
      params.push(finalRefundAmount);
      updates.push(`final_refund_amount = $${params.length}`);
    }

    await db.query(`update claims set ${updates.join(', ')} where id = $1`, params);

    await db.query(
      `insert into claim_status_history (claim_id, old_status, new_status, changed_by, note)
       values ($1,$2,$3,$4,$5)`,
      [claim.id, claim.status, newStatus, req.user.id, note || null]
    );

    if (note) {
      await db.query(
        `insert into claim_notes (claim_id, author_id, note) values ($1,$2,$3)`,
        [claim.id, req.user.id, note]
      );
    }

    // Queue customer notification (email) — see notifications table
    await db.query(
      `insert into notifications (user_id, claim_id, channel, subject, body)
       values ($1,$2,'email',$3,$4)`,
      [
        claim.customer_id, claim.id,
        `Update on your claim ${claim.claim_number}`,
        `Your claim status has been updated to: ${newStatus.replace(/_/g, ' ')}.`,
      ]
    );

    await logActivity(db, {
      actorId: req.user.id, action: 'claim_status_changed', req,
      targetType: 'claim', targetId: claim.id,
      metadata: { from: claim.status, to: newStatus },
    });

    res.json({ ok: true, status: newStatus });
  });

  // ──────────────────────────────────────────────────────────────────────
  // POST /api/claims/:id/notes — Add internal note (staff only)
  // ──────────────────────────────────────────────────────────────────────
  router.post('/:id/notes', requireAuth, requireRole('admin', 'support_agent'), async (req, res) => {
    const { note } = req.body;
    if (!note?.trim()) return res.status(400).json({ error: 'Note cannot be empty.' });

    const { rows } = await db.query(
      `insert into claim_notes (claim_id, author_id, note) values ($1,$2,$3) returning *`,
      [req.params.id, req.user.id, note.trim()]
    );

    await logActivity(db, {
      actorId: req.user.id, action: 'note_added', req,
      targetType: 'claim', targetId: req.params.id,
    });

    res.status(201).json({ note: rows[0] });
  });

  return router;
};

const crypto = require('crypto');

function sanitizeFilename(name) {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 200);
}
