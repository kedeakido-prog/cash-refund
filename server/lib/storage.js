/**
 * CASH REFUND — Private Document Storage Adapter (Supabase Storage example)
 * ----------------------------------------------------------------------
 * npm install @supabase/supabase-js
 *
 * Setup in Supabase dashboard:
 *   1. Create a bucket named "claim-documents" with "Public" = OFF.
 *   2. Use the SERVICE ROLE key here (server-side only — never ship to frontend).
 *   3. Bucket-level policies should mirror the RLS policies in
 *      02_rls_policies.sql (only admins/agents/owning customer via signed URLs).
 */

const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // service role — server only
);

/**
 * Uploads a file buffer to a private bucket.
 * @returns {Promise<string>} the storage path (to save in documents.storage_path)
 */
async function uploadPrivate({ bucket, path, buffer, contentType }) {
  const { error } = await supabase.storage.from(bucket).upload(path, buffer, {
    contentType,
    upsert: false,
  });
  if (error) throw new Error(`Storage upload failed: ${error.message}`);
  return path;
}

/**
 * Generates a short-lived signed URL for a private file.
 * @returns {Promise<string>} temporary download URL
 */
async function getSignedUrl({ bucket, path, expiresIn }) {
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresIn);
  if (error) throw new Error(`Failed to create signed URL: ${error.message}`);
  return data.signedUrl;
}

async function deletePrivate({ bucket, path }) {
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) throw new Error(`Storage delete failed: ${error.message}`);
}

module.exports = { uploadPrivate, getSignedUrl, deletePrivate };
