"use client";
import { tableClass } from "../lib/ui";
import { useEffect, useMemo, useState } from "react";
import {
  defaultRange,
  FIELDS,
  queryDate,
  statusKey,
  type Order,
} from "../lib/orders";
import { amounts, money, percent, summarize } from "../lib/metrics";
import { useOrders, useFiltered, type Range } from "./useOrders";
import { DateRange, Pagination } from "./Controls";
import { Icon } from "./Icons";
import { panel, badgeClass, kpiIconClass } from "../lib/ui";

export function Kpis({ orders }: { orders: Order[] }) {
  const m = summarize(orders);
  const cards = [
    ["Total orders", orders.length.toLocaleString("en-IN"), "box", "teal"],
    ["Pending orders", m.pending.toLocaleString("en-IN"), "clock", "blue"],
    ["Total income", money(m.income), "money", "teal"],
    ["Total cost", money(m.cost), "layers", "amber"],
    ["Net profit", money(m.profit), "profit", m.profit < 0 ? "red" : "green"],
    ["Delivery rate", percent(m.delivered, m.finalized), "check", "green"],
    [
      "Customer return rate",
      percent(m.customerReturn, m.finalized),
      "return",
      "red",
    ],
    ["Return to origin rate", percent(m.rto, m.finalized), "truck", "amber"],
  ];
  return (
    <>
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map(([label, value, icon, color]) => (
          <div
            className="relative flex min-h-[100px] flex-col items-start justify-center rounded-2xl border border-line bg-white px-[17px] py-[15px] shadow-[0_2px_5px_#203d3108] [&>strong]:mt-[3px] [&>strong]:text-[clamp(20px,2.1vw,32px)] [&>strong]:leading-[1.2] [&>strong]:tracking-[-.055em] [&>strong]:wrap-anywhere"
            key={label}
          >
            <span className={kpiIconClass(color)}>
              <Icon name={icon} />
            </span>
            <div className="pr-7 text-xs font-semibold text-muted">{label}</div>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <details className="-mt-2 mb-[17px] text-xs text-muted [&_summary]:w-fit [&_summary]:cursor-pointer [&_p]:mt-[5px] [&_p]:max-w-[850px]">
        <summary>How these metrics are calculated</summary>
        <p>
          Income, cost and profit use the values supplied by the sheet when
          available. Otherwise, income is sell price × quantity except for
          customer returns, cost is buy price × quantity plus recorded fees,
          and profit is income minus cost. Rates use delivered, customer return,
          RTO and cancelled orders as the finalized total.
        </p>
      </details>
    </>
  );
}
export function Ledger({ orders, size }: { orders: Order[]; size: number }) {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<"desc" | "asc">("desc");
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const sorted = useMemo(
    () =>
      orders.filter((o) => o.orderId.toLowerCase().includes(query)).sort(
        (a, b) =>
          (sort === "desc" ? -1 : 1) * a.orderDate.localeCompare(b.orderDate),
      ),
    [orders, sort, query],
  );
  const safe = Math.min(page, Math.max(1, Math.ceil(sorted.length / size)));
  useEffect(() => {
    setPage(1);
  }, [orders, sort, query]);
  return (
    <section className={panel}>
      <div className="flex items-center justify-between gap-3 px-[21px] pt-5 pb-[15px] [&_p]:mt-1 [&_p]:text-[13px] max-md:px-4 max-md:pt-4 flex-wrap">
        <div>
          <h2>Order ledger</h2>
          <p>Detailed order records</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center bg-[#eaf0ed] px-[9px] py-[5px] text-[11px] font-bold text-[#52675e]">
            {sorted.length} orders
          </span>
          <button
            type="button"
            className="grid size-9 place-items-center rounded-lg border border-line bg-white text-teal-dark hover:bg-soft"
            aria-label={
              sort === "desc"
                ? "Sort oldest to latest"
                : "Sort latest to oldest"
            }
            title={
              sort === "desc"
                ? "Latest first · switch to oldest first"
                : "Oldest first · switch to latest first"
            }
            onClick={() => setSort(sort === "desc" ? "asc" : "desc")}
          >
            <Icon name={sort === "desc" ? "sortDesc" : "sortAsc"} size={18} />
          </button>
        </div>
      </div>
      <div className="px-[21px] pb-4 max-md:px-4">
        <div className="flex w-full items-center gap-2 rounded-lg border border-line bg-white px-3 text-muted sm:max-w-xs">
          <Icon name="search" size={18} />
          <input
            type="search"
            aria-label="Search by order ID"
            placeholder="Search by order ID"
            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-ink outline-none [&::-webkit-search-cancel-button]:appearance-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button type="button" aria-label="Clear order ID search" onClick={() => setSearch("")}>
              <Icon name="close" size={16} />
            </button>
          )}
        </div>
      </div>
      <div
        className="overflow-auto"
        tabIndex={0}
        role="region"
        aria-label="Scrollable order ledger"
      >
        <table className={tableClass}>
          <thead>
            <tr>
              {FIELDS.map(([f, label]) => (
                <th key={f}>{label}</th>
              ))}
              {["Income", "Cost", "Profit"].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.slice((safe - 1) * size, safe * size).map((o, i) => (
              <tr key={`${o.orderId}-${i}`}>
                {FIELDS.map(([f, , type]) => (
                  <td
                    key={f}
                    className={f === "orderId" ? "font-[650]" : undefined}
                  >
                    {f === "status" ? (
                      <span className={badgeClass(statusKey(o.status))}>
                        {o.status || "Unknown"}
                      </span>
                    ) : type === "number" && f !== "qty" && o[f] !== "" ? (
                      money(Number(o[f]))
                    ) : (
                      o[f] || "—"
                    )}
                  </td>
                ))}
                {Object.entries(amounts(o)).map(([key, value]) => (
                  <td key={key}>{money(value)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!sorted.length && (
        <div className="p-7 text-center text-sm text-muted">
          {query ? "No orders match this order ID." : "No orders match this date range and filters."}
        </div>
      )}
      <Pagination
        page={safe}
        total={sorted.length}
        size={size}
        onChange={setPage}
      />
    </section>
  );
}
function rangeFromUrl(): Range {
  const q = new URLSearchParams(window.location.search);
  const parse = (s: string | null) =>
    s && /^\d{2}-\d{2}-\d{4}$/.test(s) ? s.split("-").reverse().join("-") : "";
  const from = parse(q.get("from")),
    to = parse(q.get("to"));
  return from && to ? { from, to } : defaultRange();
}
export function OrdersPage() {
  const { orders, loading, error, refreshOrders } = useOrders();
  const [range, setRange] = useState<Range>(defaultRange);
  useEffect(() => {
    setRange(rangeFromUrl());
    const url = new URL(window.location.href);
    if (!url.searchParams.has("from") || !url.searchParams.has("to")) {
      const initial = defaultRange();
      url.searchParams.set("from", queryDate(initial.from));
      url.searchParams.set("to", queryDate(initial.to));
      window.history.replaceState(null, "", url);
    }
    const handler = () => setRange(rangeFromUrl());
    window.addEventListener("popstate", handler);
    return () => window.removeEventListener("popstate", handler);
  }, []);
  function change(r: Range) {
    setRange(r);
    const url = new URL(window.location.href);
    url.searchParams.set("from", queryDate(r.from));
    url.searchParams.set("to", queryDate(r.to));
    window.history.pushState(null, "", url);
  }
  const filtered = useFiltered(orders, range);
  return (
    <>
      <div className="mb-[25px] flex flex-wrap items-center justify-between gap-3 [&_h1]:mt-2 [&_h1]:mb-[5px] [&_h1]:text-[clamp(29px,2.7vw,38px)]">
        <div>
          <div className="flex items-center gap-2.5 text-[11px] font-[750] tracking-[.16em] text-teal">
            ORDER MANAGEMENT
          </div>
          <h1>Orders</h1>
          <p>Browse and review your order records.</p>
        </div>
        <button
          className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-transparent px-[17px] py-[11px] text-sm font-[650] whitespace-nowrap transition active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 border-line bg-white hover:bg-soft"
          disabled={loading}
          onClick={refreshOrders}
        >
          <Icon name="refresh" size={16} /> Refresh
        </button>
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-3.5 rounded-[15px] border border-line bg-white p-[15px] max-sm:p-3">
        <DateRange value={range} onChange={change} />
      </div>
      {loading ? (
        <p className="my-3.5 rounded-[10px] bg-[#e7f2ed] px-[15px] py-3 text-sm text-teal-dark">
          Loading orders…
        </p>
      ) : error ? (
        <p
          className="my-3.5 rounded-[10px] bg-[#e7f2ed] px-[15px] py-3 text-sm text-teal-dark bg-[#fce8e3] text-[#a23b26]"
          role="alert"
        >
          {error}
        </p>
      ) : (
        <>
          <Kpis orders={filtered} />
          <Ledger orders={filtered} size={50} />
        </>
      )}
    </>
  );
}
