import { useCallback, useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Notice, Spinner } from '../../components/ui';
import { useStaffText, type StaffKey } from './staffText';

const ROLES = ['safety_coordinator', 'delivery_coordinator', 'employment_coordinator', 'volunteer', 'delivery_worker', 'employer', 'pharmacy_staff', 'hospital_staff', 'ambulance_staff', 'nursing_home_staff'] as const;
const ORG_ROLES: readonly string[] = ['employer', 'pharmacy_staff', 'hospital_staff', 'ambulance_staff', 'nursing_home_staff'];
const ORG_TYPES = ['pharmacy', 'hospital', 'ambulance', 'nursing_home', 'employer', 'other'] as const;

interface Grant { id: string; user_id: string; display_name: string | null; role: string; organisation_id: string | null; created_at: string }
interface Org { id: string; org_type: string; name: string; status: 'pending' | 'active' | 'suspended' }
interface UserHit { id: string; display_name: string; age_group: 'teen' | 'adult' }

const card = 'rounded-2xl bg-white/80 p-4 shadow-card ring-1 ring-gold/30';
const input = 'min-h-[44px] w-full rounded-xl border border-gold/60 bg-white px-3 text-charcoal';
const btn = 'min-h-[44px] rounded-xl bg-crimson px-4 font-semibold text-ivory hover:bg-crimson-light disabled:opacity-50';
const btnGhost = 'min-h-[44px] rounded-xl border border-gold/60 px-3 font-semibold text-crimson hover:bg-champagne';
const label = 'mb-1 block text-sm font-semibold text-charcoal';

/** Super Admin only: give and remove staff roles, and manage organisations. Every change is audit-logged by the server. */
export default function Roles() {
  const tt = useStaffText();
  const [grants, setGrants] = useState<Grant[] | null>(null);
  const [orgs, setOrgs] = useState<Org[]>([]);
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<UserHit[] | null>(null);
  const [picked, setPicked] = useState<UserHit | null>(null);
  const [role, setRole] = useState('');
  const [orgId, setOrgId] = useState('');
  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState<string>('pharmacy');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    try {
      const [g, o] = await Promise.all([api.get<Grant[]>('/staff/admin/roles'), api.get<Org[]>('/staff/admin/organisations')]);
      setGrants(g); setOrgs(o);
    } catch (e) { setGrants([]); setMsg({ ok: false, text: (e as Error).message }); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const run = async (fn: () => Promise<void>, okText?: string) => {
    setMsg(null);
    try { await fn(); if (okText) setMsg({ ok: true, text: okText }); await load(); }
    catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
  };

  const needsOrg = ORG_ROLES.includes(role);
  const canGrant = !!picked && picked.age_group === 'adult' && !!role && (!needsOrg || !!orgId);
  const orgLabel = (id: string | null) => orgs.find(o => o.id === id)?.name ?? '';

  if (!grants) return <Spinner />;
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-crimson">{tt('roles.title')}</h1>
        <p className="mt-1 max-w-prose text-charcoal/80">{tt('roles.intro')}</p>
      </header>

      {msg && (msg.ok
        ? <p role="status" className="rounded-xl bg-ok/10 p-3 font-semibold text-ok">{msg.text}</p>
        : <Notice tone="error">{msg.text}</Notice>)}

      <section className={`${card} space-y-3`} aria-labelledby="grant-h">
        <h2 id="grant-h" className="font-display text-lg font-semibold text-crimson">{tt('roles.grant')}</h2>
        <div>
          <label htmlFor="user-q" className={label}>{tt('roles.searchLabel')}</label>
          <div className="flex gap-2">
            <input id="user-q" className={input} value={q} onChange={e => setQ(e.target.value)} maxLength={60} />
            <button type="button" className={btnGhost} onClick={() => void run(async () => { setHits(await api.get<UserHit[]>(`/staff/admin/users?q=${encodeURIComponent(q.trim())}`)); setPicked(null); })}>{tt('roles.search')}</button>
          </div>
        </div>
        {hits && hits.length === 0 && <p className="text-charcoal/70">{tt('roles.noHits')}</p>}
        {hits && hits.length > 0 && (
          <ul className="space-y-1">
            {hits.map(h => (
              <li key={h.id}>
                <button type="button" disabled={h.age_group !== 'adult'} onClick={() => setPicked(h)}
                  className={`min-h-[44px] w-full rounded-xl px-3 text-left font-semibold ${picked?.id === h.id ? 'bg-champagne text-crimson-dark ring-2 ring-gold' : 'bg-white text-charcoal ring-1 ring-gold/30'} disabled:opacity-60`}>
                  {h.display_name}{h.age_group !== 'adult' && <span className="ml-2 text-sm font-normal">{tt('roles.teenNo')}</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
        {picked && <p className="font-semibold text-crimson-dark">{tt('roles.picked', { name: picked.display_name })}</p>}
        <div>
          <label htmlFor="role-sel" className={label}>{tt('roles.role')}</label>
          <select id="role-sel" className={input} value={role} onChange={e => { setRole(e.target.value); setOrgId(''); }}>
            <option value="">{tt('c.select')}</option>
            {ROLES.map(r => <option key={r} value={r}>{tt(`r.${r}` as StaffKey)}</option>)}
          </select>
        </div>
        {needsOrg && (
          <div>
            <label htmlFor="org-sel" className={label}>{tt('roles.org')}</label>
            <select id="org-sel" className={input} value={orgId} onChange={e => setOrgId(e.target.value)}>
              <option value="">{tt('c.select')}</option>
              {orgs.filter(o => o.status !== 'suspended').map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </div>
        )}
        <button type="button" className={btn} disabled={!canGrant}
          onClick={() => void run(async () => { await api.post('/staff/admin/roles', { user_id: picked!.id, role, ...(needsOrg ? { organisation_id: orgId } : {}) }); }, tt('roles.granted'))}>
          {tt('roles.grant')}
        </button>
      </section>

      <section className={card} aria-labelledby="cur-h">
        <h2 id="cur-h" className="font-display text-lg font-semibold text-crimson">{tt('roles.current')}</h2>
        {grants.length === 0 && <p className="mt-2 text-charcoal/70">{tt('roles.none')}</p>}
        <ul className="mt-2 space-y-2">
          {grants.map(g => (
            <li key={g.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 ring-1 ring-gold/30">
              <span className="min-w-0">
                <span className="font-semibold text-charcoal">{g.display_name ?? '—'}</span>{' '}
                <span className="text-crimson-dark">{tt(`r.${g.role}` as StaffKey)}</span>
                {g.organisation_id && <span className="text-charcoal/70"> · {orgLabel(g.organisation_id)}</span>}
              </span>
              <button type="button" className={btnGhost}
                onClick={() => {
                  if (confirmId !== g.id) { setConfirmId(g.id); return; }
                  setConfirmId(null);
                  void run(async () => { await api.del(`/staff/admin/roles/${g.id}`); }, tt('roles.revoked'));
                }}>
                {confirmId === g.id ? tt('roles.confirm') : tt('roles.revoke')}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${card} space-y-3`} aria-labelledby="org-h">
        <h2 id="org-h" className="font-display text-lg font-semibold text-crimson">{tt('org.title')}</h2>
        <div>
          <label htmlFor="org-name" className={label}>{tt('org.name')}</label>
          <input id="org-name" className={input} value={orgName} onChange={e => setOrgName(e.target.value)} maxLength={100} />
        </div>
        <div>
          <label htmlFor="org-type" className={label}>{tt('org.type')}</label>
          <select id="org-type" className={input} value={orgType} onChange={e => setOrgType(e.target.value)}>
            {ORG_TYPES.map(t => <option key={t} value={t}>{tt(`ot.${t}` as StaffKey)}</option>)}
          </select>
        </div>
        <button type="button" className={btn} disabled={orgName.trim().length < 2}
          onClick={() => void run(async () => { await api.post('/staff/admin/organisations', { org_type: orgType, name: orgName.trim() }); setOrgName(''); }, tt('org.created'))}>
          {tt('org.create')}
        </button>
        {orgs.length === 0 && <p className="text-charcoal/70">{tt('org.none')}</p>}
        <ul className="space-y-2">
          {orgs.map(o => (
            <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 ring-1 ring-gold/30">
              <span className="min-w-0">
                <span className="font-semibold text-charcoal">{o.name}</span>{' '}
                <span className="text-charcoal/70">{tt(`ot.${o.org_type}` as StaffKey)} · {tt(`org.status.${o.status}` as StaffKey)}</span>
              </span>
              <button type="button" className={btnGhost}
                onClick={() => void run(async () => { await api.patch(`/staff/admin/organisations/${o.id}`, { status: o.status === 'active' ? 'suspended' : 'active' }); })}>
                {o.status === 'active' ? tt('org.suspend') : tt('org.activate')}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
