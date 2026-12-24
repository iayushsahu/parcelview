"use client";
import { useAuth } from "@clerk/nextjs";
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toOrder, type Order } from "../lib/orders";

type OrdersStore = {
  orders: Order[];
  loading: boolean;
  error: string;
  ensureOrders: () => void;
  invalidateOrders: () => void;
  refreshOrders: () => void;
};
const OrdersContext = createContext<OrdersStore | null>(null);

function OrdersCache({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const phase = useRef<"idle" | "loading" | "ready" | "error">("idle");
  const generation = useRef(0);
  const invalidateOrders = useCallback(() => {
    generation.current++;
    phase.current = "idle";
    setLoading(true);
    setError("");
  }, []);
  const ensureOrders = useCallback(() => {
    if (phase.current !== "idle") return;
    phase.current = "loading";
    const request = generation.current;
    setLoading(true);
    setError("");
    void (async () => {
      try {
        const response = await fetch("/api/orders");
        const body = await response.json();
        if (!response.ok || body?.success === false)
          throw new Error(body.error || "Could not load orders.");
        let rows: unknown = Array.isArray(body)
          ? body
          : (body.orders ?? body.data ?? body.rows);
        if (Array.isArray(rows) && Array.isArray(rows[0])) {
          const [headers, ...values] = rows as unknown[][];
          rows = values.map((r) =>
            Object.fromEntries(headers.map((h, i) => [String(h), r[i]])),
          );
        }
        if (!Array.isArray(rows))
          throw new Error(
            "The Apps Script response must contain an orders, data or rows array.",
          );
        if (request !== generation.current) return;
        setOrders(
          rows
            .filter((r) => r && typeof r === "object")
            .map((r) => toOrder(r as Record<string, unknown>, true)),
        );
        phase.current = "ready";
      } catch (e) {
        if (request !== generation.current) return;
        phase.current = "error";
        setError(e instanceof Error ? e.message : "Could not load orders.");
      } finally {
        if (request === generation.current) setLoading(false);
      }
    })();
  }, []);
  const refreshOrders = useCallback(() => {
    invalidateOrders();
    ensureOrders();
  }, [invalidateOrders, ensureOrders]);
  return (
    <OrdersContext.Provider
      value={{
        orders,
        loading,
        error,
        ensureOrders,
        invalidateOrders,
        refreshOrders,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

export function OrdersProvider({ children }: { children: ReactNode }) {
  const { userId } = useAuth();
  return <OrdersCache key={userId || "signed-out"}>{children}</OrdersCache>;
}
export function useOrdersStore() {
  const store = useContext(OrdersContext);
  if (!store) throw new Error("OrdersProvider is required.");
  return store;
}
