
import { describe, expect, it } from 'vitest';
import {
  canAct,
  canActForOrg,
  checkGrantShape,
  isOrgRole,
  type StaffContext,
} from './rbacRules.js';

const none: StaffContext = { superAdmin: false, grants: [] };
const superAdmin: StaffContext = { superAdmin: true, grants: [] };
const safety: StaffContext = {
  superAdmin: false,
  grants: [{ role: 'safety_coordinator', organisation_id: null }],
};
const pharmacyA: StaffContext = {
  superAdmin: false,
  grants: [{ role: 'pharmacy_staff', organisation_id: 'org-a' }],
};

describe('canAct', () => {
  it('lets Super Admin through', () =>
    expect(canAct(superAdmin, ['safety_coordinator'])).toBe(true));
  it('lets a matching role through', () =>
    expect(canAct(safety, ['safety_coordinator'])).toBe(true));
  it('refuses a different role', () =>
    expect(canAct(safety, ['delivery_coordinator'])).toBe(false));
  it('refuses someone with no roles', () =>
    expect(canAct(none, ['safety_coordinator', 'volunteer'])).toBe(false));
  it('accepts any one of several allowed roles', () =>
    expect(canAct(safety, ['delivery_coordinator', 'safety_coordinator'])).toBe(true));
});

describe('canActForOrg', () => {
  it('lets staff act for their own organisation', () =>
    expect(canActForOrg(pharmacyA, ['pharmacy_staff'], 'org-a')).toBe(true));
  it('refuses staff acting for another organisation', () =>
    expect(canActForOrg(pharmacyA, ['pharmacy_staff'], 'org-b')).toBe(false));
  it('refuses the right organisation with the wrong role', () =>
    expect(canActForOrg(pharmacyA, ['hospital_staff'], 'org-a')).toBe(false));
  it('lets Super Admin act for any organisation', () =>
    expect(canActForOrg(superAdmin, ['pharmacy_staff'], 'org-b')).toBe(true));
  it('refuses someone with no roles', () =>
    expect(canActForOrg(none, ['pharmacy_staff'], 'org-a')).toBe(false));
});

describe('checkGrantShape', () => {
  it('requires an organisation for organisation roles', () =>
    expect(checkGrantShape('pharmacy_staff', null)).toBe('ORG_REQUIRED'));
  it('refuses an organisation on a coordinator role', () =>
    expect(checkGrantShape('safety_coordinator', 'org-a')).toBe('ORG_NOT_ALLOWED'));
  it('accepts a coordinator role without an organisation', () =>
    expect(checkGrantShape('safety_coordinator', undefined)).toBeNull());
  it('accepts an organisation role with an organisation', () =>
    expect(checkGrantShape('employer', 'org-a')).toBeNull());
  it('knows which roles are organisation roles', () => {
    expect(isOrgRole('employer')).toBe(true);
    expect(isOrgRole('volunteer')).toBe(false);
  });
});
