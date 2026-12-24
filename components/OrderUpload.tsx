'use client';
import { useMemo, useRef, useState } from 'react';
import { BATCH_SIZE, FIELDS, STATUSES, isValid, readOrders, statusKey, type Draft, type Field } from '../lib/orders';
import { cx, panel, tableClass } from '../lib/ui';
import { Icon } from './Icons';
import { useOrdersStore } from './OrdersProvider';

const primary = 'inline-flex items-center justify-center gap-2 rounded-[10px] border border-transparent bg-teal px-[17px] py-[11px] text-sm font-semibold whitespace-nowrap text-white shadow-sm hover:bg-teal-dark disabled:cursor-not-allowed disabled:opacity-50';
const secondary = 'inline-flex items-center justify-center gap-2 rounded-[10px] border border-line bg-white px-[17px] py-[11px] text-sm font-semibold whitespace-nowrap hover:bg-soft disabled:cursor-not-allowed disabled:opacity-50';
const heading = 'flex flex-wrap items-center justify-between gap-3 px-[21px] pt-5 pb-[15px] [&_p]:mt-1 [&_p]:text-[13px]';
const priceInput = 'w-full rounded-[7px] border border-line bg-white px-3 py-2 text-sm';
const invalid = 'border-[#d16d56]! bg-[#fff3ef]!';

export default function OrderUpload() {
  const { invalidateOrders } = useOrdersStore();
  const [orders, setOrders] = useState<Draft[]>([]);
  const [files, setFiles] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const nextUid = useRef(0);
  const products = useMemo(() => {
    const prices = new Map<string,string>();
    for (const order of orders) {
      if (order.duplicate || !order.productName.trim()) continue;
      if (!prices.has(order.productName) || !prices.get(order.productName)) prices.set(order.productName, order.buyPrice);
    }
    return [...prices];
  }, [orders]);

  async function load(file?: File) {
    if (!file || busy) return;
    if (!/\.(xlsx|xls|csv)$/i.test(file.name)) {
      setMessage('Choose an .xlsx, .xls or .csv file.');
      if (input.current) input.current.value = '';
      return;
    }
    setBusy(true);
    try {
      const rows = await readOrders(file);
      if (!rows.length) { setMessage('No order rows were found.'); return; }
      const seen = new Set(orders.map(o => o.orderId));
      const prices = new Map(products);
      const appended = rows.map(row => {
        const duplicate = seen.has(row.orderId);
        seen.add(row.orderId);
        if (prices.has(row.productName)) row.buyPrice = prices.get(row.productName) || '';
        else prices.set(row.productName, row.buyPrice);
        return { ...row, uid: nextUid.current++, duplicate };
      });
      setOrders(current => [...current, ...appended]);
      setFiles(current => [...current, file.name]);
      setMessage('');
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Could not read this file.'); }
    finally { setBusy(false); if (input.current) input.current.value = ''; }
  }
  function reset() {
    setOrders([]); setFiles([]); setMessage(''); setDragging(false); nextUid.current = 0;
    if (input.current) input.current.value = '';
  }
  function setPrice(product: string, value: string) {
    setOrders(list => list.map(o => o.productName === product ? { ...o, buyPrice: value } : o));
  }
  function update(uid: number, field: Field, value: string) {
    setOrders(list => {
      const current = list.find(o => o.uid === uid);
      if (!current) return list;
      if (field === 'buyPrice') return list.map(o => o.productName === current.productName ? { ...o, buyPrice: value } : o);
      return list.map(o => {
        if (o.uid !== uid) return o;
        if (field === 'status') {
          const returning = statusKey(value) === 'CUSTOMER_RETURN';
          const wasReturn = statusKey(o.status) === 'CUSTOMER_RETURN';
          return { ...o, status: value, returnCharges: returning ? '157' : wasReturn && o.returnCharges === '157' ? '0' : o.returnCharges };
        }
        if (field === 'productName') {
          const existing = list.find(x => x.uid !== uid && x.productName === value && !x.duplicate);
          return { ...o, productName: value, buyPrice: existing?.buyPrice ?? o.buyPrice };
        }
        return { ...o, [field]: value };
      });
    });
  }
  async function store() {
    const pending = orders.filter(o => !o.duplicate);
    if (!pending.length) return;
    if (pending.some(o => FIELDS.some(([f]) => !isValid(f, o[f])))) {
      setMessage('Complete the highlighted fields before storing orders.'); return;
    }
    setBusy(true);
    let added = 0, skipped = 0;
    try {
      for (let i = 0; i < pending.length; i += BATCH_SIZE) {
        const batch = pending.slice(i, i + BATCH_SIZE);
        setMessage(`Storing orders ${i + 1}–${i + batch.length} of ${pending.length}…`);
        const response = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(batch.map(({ uid, sku, duplicate, ...order }) => ({
            ...order, qty: Number(order.qty), buyPrice: Number(order.buyPrice), sellPrice: Number(order.sellPrice),
            packaging: Number(order.packaging), shipping: Number(order.shipping),
            marketplaceFees: Number(order.marketplaceFees), returnCharges: Number(order.returnCharges)
          }))) });
        const result = await response.json();
        if (!response.ok || result.success === false) throw new Error(result.error || 'Could not store orders.');
        invalidateOrders();
        const skippedIds: string[] = Array.isArray(result.skipped) ? result.skipped.map((v: unknown) => typeof v === 'object' && v ? String((v as {orderId?: string}).orderId) : String(v)) : [];
        skipped += skippedIds.length;
        added += Array.isArray(result.added) ? result.added.length : batch.length - skippedIds.length;
        const sent = new Set(batch.map(o => o.uid));
        setOrders(list => list.flatMap(o => !sent.has(o.uid) ? [o] : skippedIds.includes(o.orderId) ? [{ ...o, duplicate: true }] : []));
      }
      setMessage(`Stored ${added} orders. Skipped ${skipped} existing orders.`);
    } catch (e) { setMessage(`Stored ${added} orders. ${e instanceof Error ? e.message : 'Upload stopped.'}`); }
    finally { setBusy(false); }
  }

  return <>
    <div className="mb-[25px] flex flex-wrap items-center justify-between gap-3 [&_h1]:mt-2 [&_h1]:mb-[5px] [&_h1]:text-[clamp(29px,2.7vw,38px)]">
      <div><div className="text-[11px] font-[750] tracking-[.16em] text-teal">DATA INTAKE</div><h1>Upload orders</h1><p>Import a spreadsheet and review your order details before saving.</p></div>
    </div>
    <input ref={input} hidden type="file" accept=".xlsx,.xls,.csv" onChange={e => void load(e.target.files?.[0])}/>
    {!files.length ? <section className={cx('rounded-[18px] border-2 border-dashed border-[#a7c8bb] bg-[#f8fcf9] px-5 py-[38px] text-center [&_p]:mt-[5px] [&_p]:mb-[17px] [&_small]:mt-3 [&_small]:block [&_small]:text-muted', dragging && 'border-teal bg-[#ddf3e9]')}
      onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); void load(e.dataTransfer.files[0]); }}>
      <div className="mx-auto mb-3.5 grid size-[55px] place-items-center rounded-2xl bg-soft text-teal"><Icon name="upload" size={26}/></div>
      <h2>Drop your order file here</h2><p>or choose a file from your computer</p>
      <button className={primary} disabled={busy} onClick={() => input.current?.click()}><Icon name="file" size={17}/> Browse files</button>
      <small>Supports XLSX, XLS and CSV</small>
    </section> : <section className={panel}>
      <div className={heading}><div><h2>Uploaded files</h2><p>{files.join(' · ')}</p></div>
        <div className="flex flex-wrap gap-2">
          <button className={primary} disabled={busy} onClick={() => input.current?.click()}><Icon name="plus" size={17}/> Add more</button>
          <button className={secondary} disabled={busy} onClick={reset}><Icon name="reset" size={17}/> Reset</button>
        </div>
      </div>
    </section>}
    {message && <p className="my-3.5 rounded-[10px] bg-[#e7f2ed] px-[15px] py-3 text-sm text-teal-dark" role="status">{message}</p>}
    {files.length > 0 && <>
      {!!products.length && <section className={cx(panel, 'mt-5')}>
        <div className={heading}><div><h2>Buying prices</h2><p>Enter the price per unit for each mapped product.</p></div></div>
        <div className="grid grid-cols-1 gap-3 px-[21px] pb-5 sm:grid-cols-2 xl:grid-cols-3">
          {products.map(([product, price]) => <label key={product} className="grid gap-1.5 text-[13px] font-semibold text-ink">
            <span className="break-all">{product}</span>
            <small className="break-all font-normal text-muted">SKU: {[...new Set(orders.filter(o => o.productName === product).map(o => o.sku))].join(', ')}</small>
            <div className="relative"><span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">₹</span>
              <input aria-label={`Buying price for ${product}`} type="number" min="0" step="any" value={price} disabled={busy}
                className={cx(priceInput, 'pl-7', !price && invalid)} onChange={e => setPrice(product, e.target.value)}/>
            </div>
          </label>)}
        </div>
      </section>}
      <section className={cx(panel, 'mt-5')}>
        <div className={heading}><div><h2>Review orders</h2><p>{orders.length} rows</p></div>
          <button className={primary} disabled={busy || !orders.some(o => !o.duplicate)} onClick={() => void store()}>Store orders <Icon name="arrow" size={17}/></button>
        </div>
        <div className="overflow-auto"><table className={`${tableClass} [&_input]:w-[140px] [&_input]:rounded-[7px] [&_input]:border [&_input]:border-line [&_input]:bg-white [&_input]:p-[7px] [&_input]:text-[13px] [&_select]:w-[140px] [&_td]:p-2`}>
          <thead><tr>{FIELDS.map(([f,label]) => <th key={f}>{label}</th>)}<th/></tr></thead>
          <tbody>{orders.map(o => <tr key={o.uid} className={o.duplicate ? 'bg-[#fff5d9]' : undefined}>
            {FIELDS.map(([f,label,type]) => <td key={f}>
              {type === 'status' ? <select aria-label={label} value={o[f]} onChange={e => update(o.uid, f, e.target.value)} disabled={busy}>
                {!STATUSES.some(s => s === o[f]) && <option value={o[f]}>{o[f] || 'Choose status'}</option>}
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select> : <input aria-label={label} type={type} min={type === 'number' ? 0 : undefined} step={type === 'number' ? 'any' : undefined}
                value={o[f]} disabled={busy} className={isValid(f,o[f]) ? undefined : invalid} onChange={e => update(o.uid, f, e.target.value)}/>}
            </td>)}
            <td><button className="inline-grid size-[34px] place-items-center rounded-lg text-[#a64a37] hover:bg-[#fbe8e5] disabled:opacity-50" disabled={busy}
              aria-label={`Delete order ${o.orderId}`} title={o.duplicate ? 'Delete duplicate row' : 'Delete row'} onClick={() => setOrders(l => l.filter(x => x.uid !== o.uid))}><Icon name="trash" size={18}/></button></td>
          </tr>)}</tbody>
        </table></div>
      </section>
    </>}
  </>;
}
