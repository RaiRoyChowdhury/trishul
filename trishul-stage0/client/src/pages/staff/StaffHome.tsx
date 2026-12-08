import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, ShieldCheck } from 'lucide-react';
import { api } from '../../lib/api';
import { Notice, Spinner } from '../../components/ui';
import { useStaffText, type StaffKey, type StaffMe } from './staffText';

const card = 'rounded-2xl bg-white/80 p-4 shadow-card ring-1 ring-gold/30';
const link = 'inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gold/60 px-4 font-semibold text-crimson hover:bg-champagne';

export default function StaffHome() {
  const tt = useStaffText();
  const [me, setMe] = useState<StaffMe | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { api.get<StaffMe>('/staff/me').then(setMe).catch(() => setFailed(true)); }, []);
  if (failed) return <Notice tone="error">{tt('staff.error')}</Notice>;
  if (!me) return <Spinner />;
  return (
    <div className="space-y-4">
      <header>
        <h1 className="font-display text-2xl font-bold text-crimson">{tt('staff.title')}</h1>
        <p className="mt-1 max-w-prose text-charcoal/80">{tt('staff.intro')}</p>
      </header>

      <section className={card} aria-labelledby="my-roles">
        <h2 id="my-roles" className="font-display text-lg font-semibold text-crimson">{tt('staff.yourRoles')}</h2>
        <ul className="mt-2 flex flex-wrap gap-2">
          {me.super_admin && <li className="rounded-full bg-crimson px-3 py-1 text-sm font-semibold text-ivory">{tt('staff.superAdmin')}</li>}
          {me.roles.map((r, i) => <li key={`${r.role}-${r.organisation_id ?? 'none'}-${i}`} className="rounded-full bg-champagne px-3 py-1 text-sm font-semibold text-crimson-dark">{tt(`r.${r.role}` as StaffKey)}</li>)}
        </ul>
        {!me.super_admin && me.roles.length === 0 && <p className="mt-2 text-charcoal/70">{tt('staff.noRoles')}</p>}
      </section>

      <p className="text-charcoal/70">{tt('staff.soon')}</p>

      <nav className="flex flex-wrap gap-2" aria-label={tt('staff.title')}>
        {me.super_admin && <Link to="/staff/roles" className={link}><ShieldCheck className="h-5 w-5" aria-hidden />{tt('staff.manageRoles')}</Link>}
        <Link to="/notifications" className={link}><Bell className="h-5 w-5" aria-hidden />{tt('staff.notifications')}</Link>
      </nav>
    </div>
  );
}
