'use client';
import { useEffect, useMemo } from 'react';
import { dateValue, statusKey, type Order } from '../lib/orders';
import { useOrdersStore } from './OrdersProvider';

export function useOrders() {
  const store = useOrdersStore();
  const { ensureOrders } = store;
  useEffect(() => { ensureOrders(); }, [ensureOrders]);
  return store;
}
export type Range = { from: string; to: string };
export function useFiltered(orders: Order[], range: Range, product = '', state = '', status = '') {
  return useMemo(() => orders.filter(o => {
    const date = dateValue(o.orderDate);
    return (!range.from || date >= range.from) && (!range.to || date <= range.to)
      && (!product || o.productName === product) && (!state || o.state === state)
      && (!status || statusKey(o.status) === status);
  }), [orders, range, product, state, status]);
}
