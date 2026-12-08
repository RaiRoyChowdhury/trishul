import { useEffect, useState, type ReactNode } from 'react';
import { api } from '../../lib/api';
import { Notice, Spinner } from '../../components/ui';
import { useStaffText, type StaffMe } from './staffText';

/**
 * Wraps a staff page. Shows it only to people who have a staff role (or, with superAdmin, only to Super Admin).
 * This is a convenience for the screen: the SERVER checks permission again on every request.
 */
export function RequireRole({ superAdmin, children }: { superAdmin?: boolean; children: ReactNode }) {
  const tt = useStaffText();
  const [state, setState] = useState<'loading' | 'ok' | 'denied'>('loading');
  useEffect(() => {
    let alive = true;
    api.get<StaffMe>('/staff/me')
      .then(m => { if (alive) setState((superAdmin ? m.super_admin : m.super_admin || m.roles.length > 0) ? 'ok' : 'denied'); })
      .catch(() => { if (alive) setState('denied'); });
    return () => { alive = false; };
  }, [superAdmin]);
  if (state === 'loading') return <Spinner />;
  if (state === 'denied') return <Notice tone="error">{tt('staff.denied')}</Notice>;
  return <>{children}</>;
}
