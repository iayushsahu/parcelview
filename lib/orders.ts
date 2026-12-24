import * as XLSX from 'xlsx';
import { normalizeSku } from './skus';

export const STATUSES = ['DELIVERED', 'SHIPPED', 'READY_TO_SHIP', 'PENDING', 'CANCELLED', 'RETURN_TO_ORIGIN', 'CUSTOMER_RETURN'] as const;
export const FIELDS = [
  ['orderDate', 'Order date', 'date'], ['platform', 'Platform', 'text'], ['orderId', 'Order ID', 'text'],
  ['state', 'State', 'text'], ['productName', 'Product', 'text'], ['status', 'Status', 'status'],
  ['qty', 'Qty', 'number'], ['buyPrice', 'Buy price', 'number'], ['sellPrice', 'Sell price', 'number'],
  ['packaging', 'Packaging', 'number'], ['shipping', 'Shipping', 'number'],
  ['marketplaceFees', 'Marketplace fees', 'number'], ['returnCharges', 'Return charges', 'number']
] as const;
export type Field = typeof FIELDS[number][0];
export type OrderAmounts = { income: number; cost: number; profit: number };
export type Order = Record<Field, string> & { reportedAmounts?: Partial<OrderAmounts> };
export type Draft = Order & { uid: number; sku: string; duplicate?: boolean };
export const BATCH_SIZE = 50;
const aliases: Partial<Record<Field, string[]>> = {
  orderDate: ['orderdate', 'date'], orderId: ['suborderno', 'orderid', 'orderno'],
  state: ['customerstate', 'state'], productName: ['skuid', 'sku', 'productname', 'product'],
  status: ['status', 'reasonforcreditentry'], qty: ['quantity', 'qty'],
  buyPrice: ['buypriceunit', 'buyprice'],
  sellPrice: ['supplierdiscountedprice', 'sellpriceunit', 'sellprice'],
  returnCharges: ['returnothercharges', 'returncharges', 'othercharges']
};
const normalize = (v: unknown) => String(v ?? '').toLowerCase().replace(/[^a-z]/g, '');
function optionalAmount(value: unknown): number | undefined {
  if (value === null || value === undefined || String(value).trim() === '') return undefined;
  const text = String(value).replace(/,/g, '').replace(/[^0-9.-]/g, '');
  if (!text || !/^-?\d+(\.\d+)?$/.test(text)) return undefined;
  const amount = Number(text);
  return Number.isFinite(amount) ? amount : undefined;
}
export function dateValue(value: unknown): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  if (typeof value === 'number') {
    const d = XLSX.SSF.parse_date_code(value);
    return d ? `${d.y}-${pad(d.m)}-${pad(d.d)}` : '';
  }
  const s = String(value ?? '').trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const m = s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/);
  if (m) return `${m[3]}-${pad(+m[2])}-${pad(+m[1])}`;
  const named = s.match(/^(\d{1,2})[-\s]([A-Za-z]{3})[A-Za-z]*[-\s](\d{4})$/);
  if (named) {
    const month = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(named[2].toLowerCase()) + 1;
    if (month) return `${named[3]}-${pad(month)}-${pad(+named[1])}`;
  }
  return '';
}
export function toOrder(row: Record<string, unknown>, includeReportedAmounts = false): Order {
  const entries = Object.entries(row).map(([k,v]) => [normalize(k),v] as const);
  const result = {} as Order;
  for (const [field,,type] of FIELDS) {
    const keys = [normalize(field), ...(aliases[field] ?? [])];
    const found = keys.map(k => entries.find(([name]) => name === k || (field === 'sellPrice' && name.startsWith(k)))).find(Boolean);
    const v = found?.[1] ?? '';
    result[field] = field === 'orderDate' ? dateValue(v) : type === 'number' ? String(v).replace(/[^0-9.-]/g, '') : String(v).trim();
  }
  if (includeReportedAmounts) {
    const reportedAmounts: Partial<OrderAmounts> = {};
    const amountKeys = { income: ['income'], cost: ['totalcost', 'cost'], profit: ['profit'] };
    for (const key of ['income', 'cost', 'profit'] as const) {
      const entry = amountKeys[key].map(name => entries.find(([heading]) => heading === name)).find(Boolean);
      const value = optionalAmount(entry?.[1]);
      if (value !== undefined) reportedAmounts[key] = value;
    }
    if (Object.keys(reportedAmounts).length) result.reportedAmounts = reportedAmounts;
  }
  return result;
}
export async function readOrders(file: File): Promise<Draft[]> {
  const book = file.name.toLowerCase().endsWith('.csv')
    ? XLSX.read(await file.text(), { type: 'string', raw: true })
    : XLSX.read(await file.arrayBuffer());
  const sheet = book.Sheets[book.SheetNames[0]];
  if (!sheet) throw new Error('The workbook has no sheets.');
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: true, defval: '' });
  const h = rows.findIndex(r => r.some(v => ['suborderno','orderid','orderno'].includes(normalize(v))));
  if (h < 0) throw new Error('An Order ID or Sub Order No column is required.');
  const headers = rows[h].map(String);
  const skuColumn = headers.findIndex(header => ['skuid','sku','productsku'].includes(normalize(header)));
  const seen = new Set<string>();
  return rows.slice(h + 1).map((row, uid) => {
    const record = Object.fromEntries(headers.map((key, i) => [key, row[i] ?? '']));
    const order = toOrder(record);
    const skuCell = skuColumn >= 0 ? sheet[XLSX.utils.encode_cell({ r: h + 1 + uid, c: skuColumn })] : undefined;
    const sku = String(skuCell?.w ?? (skuColumn >= 0 ? row[skuColumn] ?? '' : order.productName)).trim() || order.productName;
    order.productName = normalizeSku(sku);
    if (!order.platform) order.platform = 'Meesho';
    if (!order.packaging) order.packaging = '3';
    if (!order.shipping) order.shipping = '0';
    if (!order.marketplaceFees) order.marketplaceFees = '0';
    if (statusKey(order.status) === 'CUSTOMER_RETURN' && (!order.returnCharges || Number(order.returnCharges) === 0)) order.returnCharges = '157';
    else if (!order.returnCharges) order.returnCharges = '0';
    const duplicate = seen.has(order.orderId);
    seen.add(order.orderId);
    return { ...order, uid, sku, duplicate };
  }).filter(o => o.orderId);
}
export function isValid(field: Field, value: string) {
  const type = FIELDS.find(f => f[0] === field)?.[2];
  if (type === 'number') return value.trim() !== '' && Number.isFinite(Number(value)) && Number(value) >= (field === 'qty' ? 1 : 0);
  if (field === 'orderDate') return /^\d{4}-\d{2}-\d{2}$/.test(value);
  return value.trim() !== '';
}
export function localDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
export function queryDate(iso: string) { return iso.split('-').reverse().join('-'); }
export function defaultRange() {
  const now = new Date();
  return { from: localDate(new Date(now.getFullYear(), now.getMonth(), 1)), to: localDate(now) };
}
export function statusKey(s: string) { return s.toUpperCase().replace(/[\s-]+/g, '_'); }
