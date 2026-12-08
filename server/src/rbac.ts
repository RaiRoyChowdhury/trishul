
import type { RequestHandler } from 'express';
import { HttpError, svc, type AuthedRequest } from './lib.js';
import { canAct, type RoleGrant, type StaffContext, type StaffRole } from './rbacRules.js';

export { STAFF_ROLES, ORG_ROLES, canAct, canActForOrg, type StaffRole, type StaffContext } from './rbacRules.js';
export type StaffRequest = AuthedRequest & { staff: StaffContext };

/**
 * Loads who this person is: Super Admin (the existing profiles.role = 'admin') and any staff roles.
 * Fails CLOSED: if a lookup fails, the person gets no extra access.
 */
export async function loadStaffContext(userId: string): Promise<StaffContext> {
  const p = await svc().from('profiles').select('role').eq('id', userId).maybeSingle();
  const g = await svc().from('user_roles').select('role,organisation_id').eq('user_id', userId);
  if (p.error) console.error('[rbac] profile lookup failed', p.error.code);
  if (g.error) console.error('[rbac] roles lookup failed', g.error.code);
  return {
    superAdmin: !p.error && (p.data as { role?: string } | null)?.role === 'admin',
    grants: g.error ? [] : ((g.data ?? []) as RoleGrant[]),
  };
}

/** Route guard: lets the request through only if the person holds one of these roles (Super Admin always passes). */
export const requireRole = (...allowed: StaffRole[]): RequestHandler => async (req, _res, next) => {
  try {
    const ctx = await loadStaffContext((req as AuthedRequest).userId);
    if (!canAct(ctx, allowed)) throw new HttpError(403, 'NOT_AUTHORISED', 'You do not have access to this area.');
    Object.assign(req, { staff: ctx });
    next();
  } catch (e) { next(e); }
};

/** Route guard: Super Admin only. */
export const requireSuperAdmin: RequestHandler = async (req, _res, next) => {
  try {
    const ctx = await loadStaffContext((req as AuthedRequest).userId);
    if (!ctx.superAdmin) throw new HttpError(403, 'NOT_AUTHORISED', 'Super Admin access only.');
    Object.assign(req, { staff: ctx });
    next();
  } catch (e) { next(e); }
};

/** Writes to the audit log. If the log cannot be written, the error is raised so the action is not silently unrecorded. */
export async function auditLog(userId: string, action: string, detail: unknown = null): Promise<void> {
  const { error } = await svc().from('admin_audit').insert({ admin_id: userId, action, detail });
  if (error) { console.error('[audit] failed', error.code); throw new HttpError(500, 'AUDIT_FAILED', 'The action could not be recorded.'); }
}
