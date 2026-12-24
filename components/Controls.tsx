'use client';
import { localDate } from '../lib/orders';
import { cx, presetButton, presetActive, presetIdle } from '../lib/ui';
import type { Range } from './useOrders';
import { Icon } from './Icons';

export function DateRange({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  const today = localDate(new Date());
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - (weekStart.getDay() + 6) % 7);
  function preset(kind: 'Today' | 'Week' | 'Month') {
    const end = new Date(), start = new Date(end);
    if (kind === 'Week') start.setDate(start.getDate() - (start.getDay() + 6) % 7);
    if (kind === 'Month') start.setDate(1);
    onChange({ from: localDate(start), to: localDate(end) });
  }
  const selected = value.to !== today ? '' : value.from === today ? 'Today'
    : value.from === today.slice(0,8) + '01' ? 'Month'
    : value.from === localDate(weekStart) ? 'Week' : '';
  const dateInput = "w-full min-w-0 rounded-lg border border-line bg-white px-2 py-2 text-[13px] text-ink sm:w-auto sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:py-1";
  return <div className="grid w-full gap-3 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
    <div className="grid grid-cols-2 gap-2 text-muted sm:flex sm:items-center sm:rounded-[9px] sm:border sm:border-line sm:bg-[#f9fbfa] sm:px-[9px] sm:py-[5px]">
      <span className="hidden sm:block"><Icon name="calendar" size={18}/></span>
      <label className="flex min-w-0 flex-col gap-1 text-xs font-semibold sm:block">
        <span className="sm:hidden">From</span>
        <input className={dateInput} aria-label="From date" type="date" value={value.from} max={value.to || undefined} onChange={e => onChange({ ...value, from: e.target.value })}/>
      </label>
      <span className="hidden sm:block">–</span>
      <label className="flex min-w-0 flex-col gap-1 text-xs font-semibold sm:block">
        <span className="sm:hidden">To</span>
        <input className={dateInput} aria-label="To date" type="date" value={value.to} min={value.from || undefined} onChange={e => onChange({ ...value, to: e.target.value })}/>
      </label>
    </div>
    <div className="flex w-full items-center gap-0.5 rounded-[9px] bg-[#edf3f0] p-[3px] sm:w-auto">
      {(['Today','Week','Month'] as const).map(k => <button key={k} aria-pressed={selected === k} className={cx(presetButton, "flex-1 sm:flex-none", selected === k ? presetActive : presetIdle)} onClick={() => preset(k)}>{k}</button>)}
    </div>
  </div>;
}
export function Pagination({ page, total, size, onChange }: { page: number; total: number; size: number; onChange: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / size));
  const button = 'inline-flex items-center justify-center gap-2 rounded-[10px] border border-line bg-white px-2.5 py-[7px] text-xs font-semibold whitespace-nowrap transition hover:bg-soft disabled:cursor-not-allowed disabled:opacity-50';
  return <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-line px-5 py-[14px] text-[13px] text-muted">
    <span>Showing {total ? (page-1)*size+1 : 0}–{Math.min(page*size,total)} of {total}</span>
    <div className="flex gap-[7px]"><button className={button} disabled={page <= 1} onClick={() => onChange(page-1)}><Icon name="left" size={16}/> Previous</button>
      <button className={button} disabled={page >= pages} onClick={() => onChange(page+1)}>Next <Icon name="right" size={16}/></button></div>
  </div>;
}
