import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { Notice, Spinner } from '../../components/ui';
import { useStaffText } from './staffText';

interface Item { id: string; kind: string; title: string; body: string | null; link: string | null; read_at: string | null; created_at: string }

const btn = 'min-h-[44px] rounded-xl border border-gold/60 px-4 font-semibold text-crimson hover:bg-champagne disabled:opacity-50';

/** The person's own notifications. Open to every signed-in user. */
export default function Notifications() {
  const tt = useStaffText();
  const [items, setItems] = useState<Item[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try { const r = await api.get<{ items: Item[]; unread: number }>('/notifications'); setItems(r.items); setFailed(false); }
    catch { setFailed(true); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const markRead = async (id: string) => { try { await api.post(`/notifications/${id}/read`); await load(); } catch { /* the list still shows */ } };
  const markAll = async () => { try { await api.post('/notifications/read-all'); await load(); } catch { /* the list still shows */ } };

  if (failed) return <Notice tone="error">{tt('staff.error')}</Notice>;
  if (!items) return <Spinner />;
  const hasUnread = items.some(i => !i.read_at);
  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-bold text-crimson">{tt('notif.title')}</h1>
        {hasUnread && <button type="button" className={btn} onClick={() => void markAll()}>{tt('notif.markAll')}</button>}
      </header>
      {items.length === 0 && <p className="text-charcoal/70">{tt('notif.none')}</p>}
      <ul className="space-y-2">
        {items.map(i => (
          <li key={i.id} className={`rounded-2xl p-4 shadow-card ring-1 ${i.read_at ? 'bg-white/60 ring-gold/20' : 'bg-white ring-gold/60'}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-charcoal">{!i.read_at && <span className="mr-2 rounded-full bg-crimson px-2 py-0.5 text-xs text-ivory">{tt('notif.new')}</span>}{i.title}</p>
                {i.body && <p className="mt-1 text-charcoal/80">{i.body}</p>}
                <p className="mt-1 text-xs text-charcoal/60">{new Date(i.created_at).toLocaleString()}</p>
                {i.link && <Link to={i.link} className="mt-1 inline-block font-semibold text-crimson underline" onClick={() => void markRead(i.id)}>{tt('notif.open')}</Link>}
              </div>
              {!i.read_at && <button type="button" className={btn} onClick={() => void markRead(i.id)}>{tt('notif.read')}</button>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
