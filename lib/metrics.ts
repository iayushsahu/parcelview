import { statusKey, type Order, type OrderAmounts } from './orders';

const FINAL = new Set(['DELIVERED', 'CUSTOMER_RETURN', 'RETURN_TO_ORIGIN', 'CANCELLED']);
export function isFinalized(order: Order) { return FINAL.has(statusKey(order.status)); }
const number = (value: string) => Number.isFinite(Number(value)) ? Number(value) : 0;

export function amounts(order: Order): OrderAmounts {
  const status = statusKey(order.status);
  const qty = number(order.qty);
  const income = order.reportedAmounts?.income ?? (status === 'CUSTOMER_RETURN' ? 0 : number(order.sellPrice) * qty);
  const stockCost = number(order.buyPrice) * qty;
  const cost = order.reportedAmounts?.cost ?? stockCost + number(order.packaging) + number(order.shipping)
    + number(order.marketplaceFees) + number(order.returnCharges);
  return { income, cost, profit: order.reportedAmounts?.profit ?? income - cost };
}
export function summarize(orders: Order[]) {
  let income = 0, cost = 0, pending = 0, finalized = 0, delivered = 0, customerReturn = 0, rto = 0;
  for (const order of orders) {
    const a = amounts(order), status = statusKey(order.status);
    income += a.income; cost += a.cost;
    if (status === 'PENDING') pending++;
    if (isFinalized(order)) finalized++;
    if (status === 'DELIVERED') delivered++;
    if (status === 'CUSTOMER_RETURN') customerReturn++;
    if (status === 'RETURN_TO_ORIGIN') rto++;
  }
  return { income, cost, profit: income-cost, pending, finalized, delivered, customerReturn, rto };
}
export const money = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
export const percent = (n: number, total: number) => `${total ? (n / total * 100).toFixed(1) : '0.0'}%`;
