// Vercel function: POST /api/upload — lets signed-in Basil Media staff upload pictures, videos and PDFs
// straight from the browser to Vercel Blob (the site's photo storage; nothing goes through Supabase Storage).
// The browser asks here for a short-lived upload token; the token is only given to a staff account
// (checked with Supabase: public.is_staff() for the signed-in user). BLOB_READ_WRITE_TOKEN is set on Vercel
// by the connected Blob store and never reaches the browser.
import { handleUpload } from '@vercel/blob/client';

const SUPABASE_URL = 'https://vodhxhbjncvhogdgkmfy.supabase.co'; // the site's own project (.env.production)
const PUBLIC_KEY = 'sb_publishable__sBG8Fjlu-S4PYwaDTNAww_4oL-0cLm';   // public key, same as the website uses

async function isStaff(accessToken) {
  if (!accessToken) return false;
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/is_staff`, {
    method: 'POST',
    headers: { apikey: PUBLIC_KEY, Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: '{}',
  });
  return r.ok && (await r.json()) === true;
}

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'video/mp4', 'video/quicktime', 'video/webm', 'application/pdf'];

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body;
  try {
    const json = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        let token = '';
        try { token = JSON.parse(clientPayload || '{}').token ?? ''; } catch { /* no payload */ }
        if (!(await isStaff(token))) throw new Error('Please sign in with a Basil Media staff account to upload.');
        return { allowedContentTypes: TYPES, maximumSizeInBytes: 500 * 1024 * 1024, addRandomSuffix: true };
      },
      onUploadCompleted: async () => { /* the browser saves the address in the database itself */ },
    });
    res.status(200).json(json);
  } catch (e) {
    res.status(400).json({ error: String(e?.message ?? e) });
  }
}
