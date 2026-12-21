import { guard } from '@/lib/security';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { put, del } from '@vercel/blob';
import crypto from 'crypto';
import { ensureFiles } from '@/lib/files';

const J = (o, s = 200) => Response.json(o, { status: s });
const OK = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
};
const SIG = {
  jpg: b => b[0] === 0xFF && b[1] === 0xD8,
  png: b => b[0] === 0x89 && b[1] === 0x50,
  gif: b => b[0] === 0x47 && b[1] === 0x49,
  webp: b => b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP',
  mp4: b => b.slice(4, 8).toString() === 'ftyp',
  webm: b => b[0] === 0x1A && b[1] === 0x45,
};

async function ctx() {
  const me = await getSession();
  if (!me) return null;
  if (me.role === 'admin') return { admin: true, sid: null };
  const [s] = await query('SELECT id FROM stores WHERE owner_id=?', [me.id]);
  return s ? { admin: false, sid: s.id } : null;
}

export async function GET() {
  const c = await ctx();
  if (!c) return J({ error: 'Login required' }, 401);
  await ensureFiles();
  const rows = c.admin
    ? await query('SELECT * FROM media WHERE store_id IS NULL ORDER BY id DESC')
    : await query('SELECT * FROM media WHERE store_id=? OR store_id IS NULL ORDER BY id DESC', [c.sid]);
  return J({
    items: rows.map(r => ({
      id: r.id,
      url: r.url,
      name: r.name,
      own: c.admin || r.store_id === c.sid,
    })),
  });
}

export async function POST(req) {
  const _g = guard(req, 'media', 40, 60000, 30000000);
  if (_g) return _g;
  const c = await ctx();
  if (!c) return J({ error: 'Login required' }, 401);

  try {
    const f = (await req.formData()).get('file');
    const ext = OK[f?.type];
    if (!ext) return J({ error: 'Only JPG, PNG, WEBP, GIF, MP4, WEBM files are allowed' }, 400);
    if (f.size > (ext === 'mp4' || ext === 'webm' ? 25 : 5) * 1048576) {
      return J({ error: 'File too large (images max 5MB, video max 25MB)' }, 400);
    }

    const buf = Buffer.from(await f.arrayBuffer());
    if (!SIG[ext](buf)) return J({ error: 'File content does not match its type' }, 400);

    await ensureFiles();
    const id = `${crypto.randomBytes(8).toString('hex')}.${ext}`;
    let url = null;
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      try {
        url = (await put(`uploads/${id}`, buf, { access: 'public', contentType: f.type })).url;
      } catch (e) {
        console.error('[media blob]', e.message);
      }
    }
    if (!url) {
      await query('INSERT INTO media_files(name,mime,data) VALUES(?,?,?)', [id, f.type, buf]);
      url = `/uploads/${id}`;
    }

    await query('INSERT INTO media(store_id,url,name) VALUES(?,?,?)', [
      c.sid,
      url,
      String(f.name || id).slice(0, 150),
    ]);

    return J({ url });
  } catch (e) {
    console.error('[media]', e);
    return J({ error: 'Upload failed. Please try again.' }, 500);
  }
}

export async function DELETE(req) {
  const _g = guard(req, 'media', 40, 60000);
  if (_g) return _g;
  const c = await ctx();
  if (!c) return J({ error: 'Login required' }, 401);

  const [m] = await query('SELECT * FROM media WHERE id=?', [new URL(req.url).searchParams.get('id')]);
  if (!m || (c.admin ? m.store_id !== null : m.store_id !== c.sid)) {
    return J({ error: 'Not allowed' }, 403);
  }

  await query('DELETE FROM media WHERE id=?', [m.id]);

  try {
    if (m.url && !m.url.includes('gallery-') && m.url.startsWith('http')) {
      await del(m.url);
    } else if (m.url?.startsWith('/uploads/') && !m.url.includes('gallery-')) {
      await ensureFiles();
      await query('DELETE FROM media_files WHERE name=?', [m.url.slice(9)]);
    }
  } catch (e) {
    console.error('[media delete blob]', e);
  }

  return J({});
}