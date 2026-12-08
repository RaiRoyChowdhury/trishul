// Pure permission rules: no database and no Express in this file, so they are easy to test.

export const STAFF_ROLES = [
  'safety_coordinator', 'delivery_coordinator', 'employment_coordinator',
  'volunteer', 'delivery_worker',
  'employer', 'pharmacy_staff', 'hospital_staff', 'ambulance_staff', 'nursing_home_staff',
] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

/** Roles that belong to one organisation (a pharmacy, a hospital, an employer ...). */
export const ORG_ROLES: readonly StaffRole[] = ['employer', 'pharmacy_staff', 'hospital_staff', 'ambulance_staff', 'nursing_home_staff'];
export const isOrgRole = (role: StaffRole): boolean => ORG_ROLES.includes(role);

export interface RoleGrant { role: StaffRole; organisation_id: string | null }
export interface StaffContext { superAdmin: boolean; grants: readonly RoleGrant[] }

/** May this person use a feature meant for any of these roles? Super Admin always may. */
export const canAct = (ctx: StaffContext, allowed: readonly StaffRole[]): boolean =>
  ctx.superAdmin || ctx.grants.some(g => allowed.includes(g.role));

/** Same, but for an organisation's own records: the grant must be for THAT organisation. */
export const canActForOrg = (ctx: StaffContext, allowed: readonly StaffRole[], organisationId: string): boolean =>
  ctx.superAdmin || ctx.grants.some(g => allowed.includes(g.role) && g.organisation_id === organisationId);

/** Returns an error code when a role grant is not allowed, or null when it is fine. */
export function checkGrantShape(role: StaffRole, organisationId: string | null | undefined): 'ORG_REQUIRED' | 'ORG_NOT_ALLOWED' | null {
  if (isOrgRole(role) && !organisationId) return 'ORG_REQUIRED';
  if (!isOrgRole(role) && organisationId) return 'ORG_NOT_ALLOWED';
  return null;
}
