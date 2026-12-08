import { Router } from 'express';
import { z } from 'zod';
import { ah, dbCheck, limiter, parse, requireAuth, svc, type AuthedRequest } from '../lib.js';

/**
 * Saves an in-app notification for ONE person. Called by server code only, never by the browser.
 * If saving fails it logs and returns, so it can never break the action that triggered it.
 */
export async function pushNotification(userId: string, kind: string, title: string, body?: string | null, link?: string | null): Promise<void> {
  const safeLink = link && link.startsWith('/') && !link.startsWith('//') ? link.slice(0, 200) : null;
  const { error } = await svc().from('notifications').insert({
    user_id: userId, kind: kind.slice(0, 40), title: title.slice(0, 120), body: body ? body.slice(0, 500) : null, link: safeLink,
  });
  if (error) console.error('[notification] not saved', error.code);
}

const r = Router();
r.use(requireAuth);
const A = (req: unknown) => req as AuthedRequest;
r.use('/notifications', limiter(60_000, 120));

// Reads use the person's own database connection, so the database itself only returns THEIR rows.
r.get('/notifications', ah(async (req, res) => {
  const { db } = A(req);
  const items = dbCheck(await db.from('notifications').select('id,kind,title,body,link,read_at,created_at').order('created_at', { ascending: false }).limit(50)) as { read_at: string | null }[];
  res.json({ items, unread: items.filter(i => !i.read_at).length });
}));

r.post('/notifications/read-all', ah(async (req, res) => {
  dbCheck(await svc().from('notifications').update({ read_at: new Date().toISOString() }).eq('user_id', A(req).userId).is('read_at', null));
  res.json({ ok: true });
}));

r.post('/notifications/:id/read', ah(async (req, res) => {
  const id = parse(z.string().uuid(), req.params.id);
  dbCheck(await svc().from('notifications').update({ read_at: new Date().toISOString() }).eq('id', id).eq('user_id', A(req).userId));
  res.json({ ok: true });
}));

export default r;
