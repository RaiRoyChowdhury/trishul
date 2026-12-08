import { Router } from 'express';
import { z } from 'zod';
import { ah, dbCheck, HttpError, limiter, parse, requireAuth, svc, type AuthedRequest } from '../lib.js';
import { auditLog, loadStaffContext, requireSuperAdmin } from '../rbac.js';
import { checkGrantShape, STAFF_ROLES } from '../rbacRules.js';

// Staff roles and organisations. Anyone signed in may ask "what are MY roles?".
// Everything under /staff/admin is Super Admin only, rate limited, and recorded in the audit log.
const r = Router();
r.use(requireAuth);
const A = (req: unknown) => req as AuthedRequest;
const ORG_TYPES = ['pharmacy', 'hospital', 'ambulance', 'nursing_home', 'employer', 'other'] as const;

r.get('/staff/me', ah(async (req, res) => {
  const ctx = await loadStaffContext(A(req).userId);
  res.json({ super_admin: ctx.superAdmin, roles: ctx.grants.map(g => ({ role: g.role, organisation_id: g.organisation_id })) });
}));

r.use('/staff/admin', requireSuperAdmin, limiter(60_000, 120));

// Find an account by display name (so you never have to copy long IDs).
r.get('/staff/admin/users', ah(async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 60) : '';
  if (q.length < 2) { res.json([]); return; }
  const safe = q.replace(/[%_,()\\]/g, ' ');
  res.json(dbCheck(await svc().from('profiles').select('id,display_name,age_group').ilike('display_name', `%${safe}%`).limit(20)));
}));

r.get('/staff/admin/roles', ah(async (_req, res) => {
  const rows = dbCheck(await svc().from('user_roles').select('id,user_id,role,organisation_id,created_at').order('created_at', { ascending: false }).limit(200)) as { user_id: string }[];
  const ids = [...new Set(rows.map(x => x.user_id))];
  const names = ids.length ? dbCheck(await svc().from('profiles').select('id,display_name').in('id', ids)) as { id: string; display_name: string }[] : [];
  const byId = new Map(names.map(n => [n.id, n.display_name]));
  res.json(rows.map(x => ({ ...x, display_name: byId.get(x.user_id) ?? null })));
}));

const grantSchema = z.object({
  user_id: z.string().uuid(), role: z.enum(STAFF_ROLES), organisation_id: z.string().uuid().optional(),
}).strict();

r.post('/staff/admin/roles', ah(async (req, res) => {
  const b = parse(grantSchema, req.body);
  const shape = checkGrantShape(b.role, b.organisation_id);
  if (shape === 'ORG_REQUIRED') throw new HttpError(400, 'ORG_REQUIRED', 'This role needs an organisation.');
  if (shape === 'ORG_NOT_ALLOWED') throw new HttpError(400, 'ORG_NOT_ALLOWED', 'This role cannot be tied to an organisation.');
  const target = dbCheck(await svc().from('profiles').select('id,age_group').eq('id', b.user_id).maybeSingle()) as { age_group: string } | null;
  if (!target) throw new HttpError(404, 'USER_NOT_FOUND', 'That account was not found.');
  if (target.age_group !== 'adult') throw new HttpError(403, 'TEEN_CANNOT_HOLD_ROLE', 'Roles can only be given to adult accounts.');
  if (b.organisation_id) {
    const org = dbCheck(await svc().from('organisations').select('id,status').eq('id', b.organisation_id).maybeSingle()) as { status: string } | null;
    if (!org) throw new HttpError(404, 'ORG_NOT_FOUND', 'That organisation was not found.');
    if (org.status === 'suspended') throw new HttpError(409, 'ORG_SUSPENDED', 'That organisation is suspended.');
  }
  const row = dbCheck(await svc().from('user_roles').insert({ user_id: b.user_id, role: b.role, organisation_id: b.organisation_id ?? null, granted_by: A(req).userId }).select('id,role,organisation_id').single());
  await auditLog(A(req).userId, 'role.grant', { target_user: b.user_id, role: b.role, organisation_id: b.organisation_id ?? null });
  res.status(201).json(row);
}));

r.delete('/staff/admin/roles/:id', ah(async (req, res) => {
  const id = parse(z.string().uuid(), req.params.id);
  const row = dbCheck(await svc().from('user_roles').select('id,user_id,role,organisation_id').eq('id', id).maybeSingle()) as { user_id: string; role: string; organisation_id: string | null } | null;
  if (!row) throw new HttpError(404, 'NOT_FOUND', 'That role was not found.');
  dbCheck(await svc().from('user_roles').delete().eq('id', id));
  await auditLog(A(req).userId, 'role.revoke', { target_user: row.user_id, role: row.role, organisation_id: row.organisation_id });
  res.json({ ok: true });
}));

r.get('/staff/admin/organisations', ah(async (_req, res) => {
  res.json(dbCheck(await svc().from('organisations').select('id,org_type,name,status,created_at').order('created_at', { ascending: false }).limit(200)));
}));

r.post('/staff/admin/organisations', ah(async (req, res) => {
  const b = parse(z.object({ org_type: z.enum(ORG_TYPES), name: z.string().trim().min(2).max(100) }).strict(), req.body);
  const row = dbCheck(await svc().from('organisations').insert({ org_type: b.org_type, name: b.name, created_by: A(req).userId }).select('id,org_type,name,status').single()) as { id: string };
  await auditLog(A(req).userId, 'org.create', { organisation_id: row.id, org_type: b.org_type });
  res.status(201).json(row);
}));

r.patch('/staff/admin/organisations/:id', ah(async (req, res) => {
  const id = parse(z.string().uuid(), req.params.id);
  const b = parse(z.object({ status: z.enum(['pending', 'active', 'suspended']) }).strict(), req.body);
  const row = dbCheck(await svc().from('organisations').update({ status: b.status }).eq('id', id).select('id,status').maybeSingle());
  if (!row) throw new HttpError(404, 'NOT_FOUND', 'That organisation was not found.');
  await auditLog(A(req).userId, 'org.status', { organisation_id: id, status: b.status });
  res.json(row);
}));

export default r;
