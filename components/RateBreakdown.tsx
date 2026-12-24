'use client';
import { tableClass } from '../lib/ui';
import { useMemo, useState } from 'react';
import { dateValue, type Order } from '../lib/orders';
import { isFinalized, percent, summarize } from '../lib/metrics';
import { cx, presetButton, presetActive, presetIdle } from '../lib/ui';


function bucket(date: string, period: 'weeks' | 'months') {
  const d = new Date(date + 'T00:00:00Z');
  if (!Number.isFinite(d.getTime())) return null;
  const format = (v: Date) => new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' }).format(v);
  if (period === 'months') {
    d.setUTCDate(1);
    return { key: d.toISOString().slice(0,10), label: new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(d) };
  }
  d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
  const end = new Date(d); end.setUTCDate(end.getUTCDate()+6);
  return { key: d.toISOString().slice(0,10), label: `${format(d)} – ${format(end)} ${end.getUTCFullYear()}` };
}
export function RateBreakdown({ orders }: { orders: Order[] }) {
  const [period, setPeriod] = useState<'weeks' | 'months'>('weeks');
  const rows = useMemo(() => {
    const groups = new Map<string, { label: string; orders: Order[] }>();
    for (const order of orders) {
      if (!isFinalized(order)) continue;
      const b = bucket(dateValue(order.orderDate), period);
      if (!b) continue;
      const group = groups.get(b.key) || { label: b.label, orders: [] };
      group.orders.push(order); groups.set(b.key, group);
    }
    return [...groups].sort((a,b) => b[0].localeCompare(a[0])).map(([,g]) => ({ label: g.label, ...summarize(g.orders) }));
  }, [orders, period]);
  return <section className="min-w-0 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_2px_5px_#203d3108] mb-[18px]">
    <div className="flex items-center justify-between gap-3 px-[21px] pt-5 pb-[15px] [&_p]:mt-1 [&_p]:text-[13px] max-md:px-4 max-md:pt-4 flex-wrap"><div><h2>Delivery, Customer Return & RTO Rates</h2>
      <p>Excludes Pending, Ready to Ship and Shipped · {rows.reduce((n,r) => n+r.finalized,0)} finalized orders</p></div>
      <div className="flex flex-wrap items-center gap-0.5 rounded-[9px] bg-[#edf3f0] p-[3px]" aria-label="Rate grouping">
        {(['weeks','months'] as const).map(p => <button key={p} aria-pressed={period === p} className={cx(presetButton, period === p ? presetActive : presetIdle)} onClick={() => setPeriod(p)}>{p === 'weeks' ? 'Weeks' : 'Months'}</button>)}
      </div>
    </div>
    <div key={period} className="overflow-auto max-h-[217px] overflow-auto overscroll-contain [&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:h-10 [&_td]:h-11 [&_td]:py-2.5" tabIndex={0} role="region" aria-label="Scrollable rate breakdown"><table className={`${tableClass} max-md:min-w-[650px] [&_th:not(:first-child)]:text-right [&_td:not(:first-child)]:text-right [&_td]:tabular-nums`}>
      <thead><tr>{[period === 'weeks' ? 'Week' : 'Month','Finalized orders','Delivery rate','Customer return rate','Return to origin rate'].map(h => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map(r => <tr key={r.label}><td>{r.label}</td><td>{r.finalized}</td>
        <td className="font-[650] text-[#287446]">{percent(r.delivered,r.finalized)} ({r.delivered})</td>
        <td className="font-[650] text-[#b83e30]">{percent(r.customerReturn,r.finalized)} ({r.customerReturn})</td>
        <td className="font-[650] text-[#a56a16]">{percent(r.rto,r.finalized)} ({r.rto})</td>
      </tr>)}</tbody>
    </table></div>
    {!rows.length && <div className="p-7 text-center text-sm text-muted">No finalized orders in this range.</div>}
  </section>;
}

