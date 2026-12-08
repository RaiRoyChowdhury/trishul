import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import { api } from '../../lib/api';
import { useStaffText, type StaffMe } from './staffText';

/** Sidebar link to the staff area. Appears only for people who hold a staff role or are Super Admin. */
export function StaffNavLink() {
  const tt = useStaffText();
  const [show, setShow] = useState(false);
  useEffect(() => {
    let alive = true;
    api.get<StaffMe>('/staff/me').then(m => { if (alive) setShow(m.super_admin || m.roles.length > 0); }).catch(() => { if (alive) setShow(false); });
    return () => { alive = false; };
  }, []);
  if (!show) return null;
  return (
    <NavLink to="/staff" className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 min-h-[44px] font-semibold transition ${isActive ? 'bg-gradient-to-r from-gold to-gold-light text-crimson-dark shadow-md' : 'text-ivory/90 hover:bg-ivory/10 hover:translate-x-0.5'}`}>
      <Briefcase className="h-5 w-5" aria-hidden />{tt('staff.nav')}
    </NavLink>
  );
}
