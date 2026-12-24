"use client";
import { tableClass } from "../lib/ui";
import { useMemo, useState } from "react";
import { defaultRange, statusKey, type Order } from "../lib/orders";
import map from "../lib/india-map.json";
import { useOrders, useFiltered, type Range } from "./useOrders";
import { DateRange } from "./Controls";
import { Kpis, Ledger } from "./OrdersPage";
import { RateBreakdown } from "./RateBreakdown";
import { Icon } from "./Icons";
import {
  cx,
  panel,
  mapState,
  mapActive,
  chip,
  chipActive,
  chipIdle,
} from "../lib/ui";

const colors = [
  "#168b80",
  "#5278d5",
  "#e4a34e",
  "#8a70cc",
  "#db7188",
  "#65a8bb",
  "#95a761",
];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
function group(orders: Order[], key: "productName" | "state" | "orderDate") {
  const counts = new Map<string, number>();
  orders.forEach((o) =>
    counts.set(o[key] || "Unknown", (counts.get(o[key] || "Unknown") || 0) + 1),
  );
  return [...counts].sort((a, b) => b[1] - a[1]);
}
function Card({
  title,
  subtitle,
  children,
  className = "",
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cx(panel, "pb-[18px]", className)}>
      <div className="flex items-center justify-between gap-3 px-[21px] pt-5 pb-[15px] [&_p]:mt-1 [&_p]:text-[13px] max-md:px-4 max-md:pt-4">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
function Bars({
  values,
  horizontal = false,
}: {
  values: [string, number][];
  horizontal?: boolean;
}) {
  const max = Math.max(1, ...values.map((v) => v[1]));
  if (!values.length)
    return (
      <div className="p-7 text-center text-sm text-muted">
        No data in this range
      </div>
    );
  return horizontal ? (
    <div className="grid gap-2 px-[21px] py-[3px]">
      {values.map(([name, n], i) => (
        <div
          className="grid grid-cols-[minmax(75px,150px)_1fr_35px] items-center gap-3 text-[13px] text-muted [&_strong]:text-right [&_strong]:text-ink"
          key={name}
        >
          <span>{name}</span>
          <div className="h-2 overflow-hidden rounded-full bg-[#eaf0ed] [&>div]:block [&>div]:h-full [&>div]:rounded-full">
            <div
              style={{
                width: `${(n / max) * 100}%`,
                background: colors[i % colors.length],
              }}
            />
          </div>
          <strong>{n}</strong>
        </div>
      ))}
    </div>
  ) : (
    <div className="vertical-bars h-[110px] w-full">
      {values.map(([name, n]) => (
        <div
          className="flex min-w-0 flex-1 flex-col items-center gap-[5px] text-[11px] text-muted"
          key={name}
        >
          <div className="vbar-track h-[85px]">
            <div
              className="w-[min(80%,36px)] rounded-t-[5px] bg-[linear-gradient(#45b6a2,#168b80)]"
              style={{ height: `${(n / max) * 100}%` }}
              title={`${name}: ${n}`}
            />
          </div>
          <span>{name}</span>
        </div>
      ))}
    </div>
  );
}
function Donut({ values }: { values: [string, number][] }) {
  const total = values.reduce((s, v) => s + v[1], 0);
  let offset = 0;
  const stops = values.map(([, n], i) => {
    const start = offset;
    offset += (n / total) * 100;
    return `${colors[i % colors.length]} ${start}% ${offset}%`;
  });
  return (
    <div className="flex flex-wrap items-center justify-evenly gap-3.5 px-5 py-3">
      <div
        className="grid aspect-square w-[clamp(110px,12vw,190px)] place-items-center rounded-full [&>div]:flex [&>div]:aspect-square [&>div]:w-[69%] [&>div]:flex-col [&>div]:items-center [&>div]:justify-center [&>div]:rounded-full [&>div]:bg-white [&_strong]:text-2xl [&_strong]:tracking-[-.06em] [&_small]:text-muted"
        style={{
          background: total ? `conic-gradient(${stops.join(",")})` : "#e8eeed",
        }}
      >
        <div>
          <strong>{total}</strong>
          <small>Orders</small>
        </div>
      </div>
      <div className="grid min-w-[120px] max-w-[230px] flex-1 gap-[9px] [&>div]:flex [&>div]:items-center [&>div]:gap-[7px] [&>div]:text-xs [&_i]:size-[9px] [&_i]:shrink-0 [&_i]:rounded-[3px] [&_span]:text-muted [&_span]:wrap-anywhere [&_strong]:ml-auto">
        {values.slice(0, 7).map(([name, n], i) => (
          <div key={name}>
            <i style={{ background: colors[i % colors.length] }} />
            <span>{name}</span>
            <strong>{Math.round((n / total) * 100)}%</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
function Trend({ values }: { values: [string, number][] }) {
  const sorted = [...values].sort((a, b) => a[0].localeCompare(b[0]));
  const max = Math.max(1, ...sorted.map((v) => v[1]));
  const pts = sorted.map((v, i) => [
    36 + (sorted.length === 1 ? 220 : (i / (sorted.length - 1)) * 420),
    145 - (v[1] / max) * 115,
  ]);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  if (!pts.length)
    return (
      <div className="p-7 text-center text-sm text-muted">
        No data in this range
      </div>
    );
  return (
    <svg
      className="mx-4 block w-[calc(100%-32px)] overflow-visible [&_text]:fill-[#738681] [&_text]:text-[10px]"
      viewBox="0 0 480 180"
      role="img"
      aria-label="Total orders by date"
    >
      <defs>
        <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#168b80" stopOpacity=".25" />
          <stop offset="1" stopColor="#168b80" stopOpacity=".02" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <path
            d={`M36 ${30 + i * 38.3}H456`}
            stroke="#e3eae8"
            strokeDasharray="4 4"
          />
          <text x="27" y={34 + i * 38.3} textAnchor="end">
            {Math.round(max * (1 - i / 3))}
          </text>
        </g>
      ))}
      <path
        d={`${line} L${pts[pts.length - 1][0]},145 L${pts[0][0]},145 Z`}
        fill="url(#trend-fill)"
      />
      <path
        d={line}
        fill="none"
        stroke="#168b80"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {pts.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={sorted.length < 35 ? 3 : 1.5}
          fill="#168b80"
        >
          <title>
            {sorted[i][0]}: {sorted[i][1]} orders
          </title>
        </circle>
      ))}
      {[
        ...new Set([0, Math.floor((sorted.length - 1) / 2), sorted.length - 1]),
      ].map((i) => (
        <text key={i} x={pts[i][0]} y="168" textAnchor="middle">
          {sorted[i][0].slice(5)}
        </text>
      ))}
    </svg>
  );
}
function stateKey(s: string) {
  const key = s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\band\b/g, "")
    .replace(/[^a-z]/g, "")
    .replace("nctofdelhi", "delhi")
    .replace("nicobarislands", "nicobarisland");
  if (
    [
      "dadaranagarhavelli",
      "dadranagarhaveli",
      "damandiu",
      "dadranagarhavelidamandiu",
    ].includes(key)
  )
    return "dadranagarhavelidamandiu";
  return key;
}
function IndiaMap({ orders }: { orders: Order[] }) {
  const [active, setActive] = useState("");
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  const stats = new Map<string, { total: number; delivered: number }>();
  orders.forEach((o) => {
    const key = stateKey(o.state);
    const s = stats.get(key) || { total: 0, delivered: 0 };
    s.total++;
    if (statusKey(o.status) === "DELIVERED") s.delivered++;
    stats.set(key, s);
  });
  const max = Math.max(1, ...[...stats.values()].map((s) => s.total));
  const current = stats.get(stateKey(active));
  return (
    <div className="relative flex min-h-0 flex-1 flex-col px-5 pb-1">
      <svg
        viewBox="0 0 525 610"
        className="block h-[340px] w-full lg:h-0 lg:min-h-0 lg:flex-1"
        aria-label="India orders by state"
        onMouseMove={(e) => {
          const rect = e.currentTarget.parentElement!.getBoundingClientRect();
          setPointer({
            x: Math.max(
              4,
              Math.min(e.clientX - rect.left + 12, rect.width - 174),
            ),
            y: Math.max(
              4,
              Math.min(e.clientY - rect.top + 12, rect.height - 85),
            ),
          });
        }}
        onMouseLeave={() => setPointer(null)}
      >
        {map.map((s) => {
          const n = stats.get(stateKey(s.name))?.total || 0;
          const shade = n ? `hsl(172 53% ${86 - (47 * n) / max}%)` : "#e3eeeb";
          return (
            <path
              key={s.name}
              d={s.path}
              fill={shade}
              className={cx(mapState, active === s.name && mapActive)}
              tabIndex={0}
              role="button"
              aria-label={`${s.name}: ${n} orders`}
              onMouseEnter={() => setActive(s.name)}
              onMouseLeave={() => setActive("")}
              onFocus={() => setActive(s.name)}
              onBlur={() => setActive("")}
              onClick={() => setActive(s.name)}
            >
              <title>
                {s.name}: {n} orders
              </title>
            </path>
          );
        })}
      </svg>
      {active && pointer && (
        <div
          className="pointer-events-none absolute z-10 grid w-[168px] gap-[3px] rounded-[10px] bg-[#163d38] px-3 py-2.5 text-xs text-[#f2faf6] shadow-[0_5px_16px_#153b3433]"
          style={{ left: pointer.x, top: pointer.y }}
        >
          <strong>{active}</strong>
          <span>{current?.total || 0} orders</span>
          <span>
            {current?.total
              ? Math.round((current.delivered / current.total) * 100)
              : 0}
            % delivered
          </span>
        </div>
      )}
      <div className="mt-2.5 mr-4 mb-2 flex shrink-0 items-center justify-end gap-2 text-[11px] text-muted [&_i]:h-[7px] [&_i]:w-[75px] [&_i]:rounded-full [&_i]:bg-[linear-gradient(90deg,#cfe9e0,#168b80)]">
        <span>Fewer</span>
        <i />
        <span>More</span>
      </div>
      <div
        className="mt-auto flex min-h-9 shrink-0 flex-wrap gap-[9px] rounded-[9px] border border-[#dae9e1] bg-[#eef6f2] px-3 py-[9px] text-xs text-teal-dark"
        aria-live="polite"
      >
        {active ? (
          <>
            <strong>{active}</strong>
            <span>
              {current?.total || 0} orders ·{" "}
              {current?.total
                ? Math.round((current.delivered / current.total) * 100)
                : 0}
              % delivered
            </span>
          </>
        ) : (
          <span>Hover over a state to explore</span>
        )}
      </div>
    </div>
  );
}
function ProductBreakdown({ orders }: { orders: Order[] }) {
  const rows = new Map<
    string,
    { orders: number; units: number; delivered: number; returns: number }
  >();
  orders.forEach((o) => {
    const key = o.productName || "Unknown";
    const row = rows.get(key) || {
      orders: 0,
      units: 0,
      delivered: 0,
      returns: 0,
    };
    row.orders++;
    row.units += Number(o.qty) || 0;
    if (statusKey(o.status) === "DELIVERED") row.delivered++;
    if (["CUSTOMER_RETURN", "RETURN_TO_ORIGIN"].includes(statusKey(o.status)))
      row.returns++;
    rows.set(key, row);
  });
  return (
    <div className="overflow-auto">
      <table className={tableClass}>
        <thead>
          <tr>
            {["Product", "Orders", "Units", "Delivered", "Returns & RTO"].map(
              (h) => (
                <th key={h}>{h}</th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {[...rows]
            .sort((a, b) => b[1].orders - a[1].orders)
            .map(([name, row]) => (
              <tr key={name}>
                <td className="font-[650]">{name}</td>
                <td>{row.orders}</td>
                <td>{row.units}</td>
                <td>{row.delivered}</td>
                <td>{row.returns}</td>
              </tr>
            ))}
        </tbody>
      </table>
      {!rows.size && (
        <div className="p-7 text-center text-sm text-muted">
          No data in this range
        </div>
      )}
    </div>
  );
}
export function Dashboard() {
  const { orders, loading, error, refreshOrders } = useOrders();
  const [range, setRange] = useState<Range>(defaultRange);
  const [product, setProduct] = useState(""),
    [state, setState] = useState(""),
    [status, setStatus] = useState("");
  const filtered = useFiltered(orders, range, product, state, status);
  const products = useMemo(() => group(filtered, "productName"), [filtered]);
  const dates = useMemo(() => group(filtered, "orderDate"), [filtered]);
  const stateCounts = useMemo(() => group(filtered, "state"), [filtered]);
  const states = [...new Set(orders.map((o) => o.state))]
    .filter(Boolean)
    .sort();
  const allProducts = [...new Set(orders.map((o) => o.productName))]
    .filter(Boolean)
    .sort();
  const statuses = [...new Set(orders.map((o) => statusKey(o.status)))]
    .filter(Boolean)
    .sort();
  const weekday: [string, number][] = days.map((d) => [d, 0]);
  filtered.forEach((o) => {
    const day = new Date(o.orderDate + "T12:00:00").getDay();
    if (Number.isFinite(day)) weekday[(day + 6) % 7][1]++;
  });
  return (
    <>
      <div className="mb-[25px] flex flex-wrap items-center justify-between gap-3 [&_h1]:mt-2 [&_h1]:mb-[5px] [&_h1]:text-[clamp(29px,2.7vw,38px)]">
        <div>
          <div className="flex items-center gap-2.5 text-[11px] font-[750] tracking-[.16em] text-teal">
            OPERATIONS OVERVIEW
          </div>
          <h1>Dashboard</h1>
          <p>Track order performance across your workspace.</p>
        </div>
        <button
          className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-transparent px-[17px] py-[11px] text-sm font-[650] whitespace-nowrap transition active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 border-line bg-white hover:bg-soft"
          disabled={loading}
          onClick={refreshOrders}
        >
          <Icon name="refresh" size={16} /> Refresh
        </button>
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-3.5 rounded-[15px] border border-line bg-white p-[15px] max-sm:flex-col max-sm:items-stretch max-sm:gap-3 max-sm:p-3">
        <DateRange value={range} onChange={setRange} />
        <div className="ml-auto flex items-center gap-2 text-muted max-sm:ml-0 max-sm:w-full">
          <Icon name="filter" size={18} />
          <span className="text-xs font-semibold sm:hidden">State</span>
          <select
            className="max-sm:min-w-0 max-sm:flex-1"
            aria-label="State filter"
            value={state}
            onChange={(e) => setState(e.target.value)}
          >
            <option value="">All states</option>
            {states.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
      </div>
      {loading ? (
        <p className="my-3.5 rounded-[10px] bg-[#e7f2ed] px-[15px] py-3 text-sm text-teal-dark">
          Loading dashboard…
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
          <RateBreakdown orders={filtered} />
          <div className="mb-[18px] flex flex-wrap items-center gap-[7px] rounded-xl border border-line bg-[#eaf1ed] p-3 [&>span]:inline-flex [&>span]:items-center [&>span]:gap-[5px] [&>span]:text-xs [&>span]:font-semibold [&>span]:text-muted">
            <span>
              <Icon name="filter" size={17} /> Cross-filter
            </span>
            <div
              className="flex flex-wrap items-center gap-[7px]"
              aria-label="Product filter"
            >
              {["", ...allProducts].map((v) => (
                <button
                  key={v}
                  aria-pressed={product === v}
                  className={cx(chip, product === v ? chipActive : chipIdle)}
                  onClick={() => setProduct(v)}
                >
                  {v || "All products"}
                </button>
              ))}
            </div>
            <div
              className="flex flex-wrap items-center gap-[7px]"
              aria-label="Status filter"
            >
              {["", ...statuses].map((v) => (
                <button
                  key={v}
                  aria-pressed={status === v}
                  className={cx(chip, status === v ? chipActive : chipIdle)}
                  onClick={() => setStatus(v)}
                >
                  {v || "All statuses"}
                </button>
              ))}
            </div>
          </div>
          <div className="mb-5 grid grid-cols-1 gap-4">
            <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
              <Card
                title="Total orders by date"
                subtitle="Order activity over the selected period"
              >
                <Trend values={dates} />
              </Card>
              <Card
                title="Orders by product"
                subtitle="Share of orders by product"
              >
                <Donut values={products} />
              </Card>
            </div>
            <div className="grid min-w-0 grid-cols-1 gap-4 lg:min-h-[380px] lg:aspect-[2/1] lg:grid-cols-2 lg:grid-rows-[minmax(0,1fr)]">
              <Card
                title="Orders by State"
                subtitle="Explore regional order performance"
                className="flex min-h-0 min-w-0 flex-col"
              >
                <IndiaMap orders={filtered} />
              </Card>
              <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-1 lg:grid-rows-[repeat(2,minmax(0,1fr))]">
                <Card
                  title="Orders by Day"
                  subtitle="Monday through Sunday"
                  className="flex min-h-0 flex-col"
                >
                  <div className="flex min-h-0 flex-1 items-center">
                    <Bars values={weekday} />
                  </div>
                </Card>
                <Card
                  title="Top states"
                  subtitle="States ranked by order count"
                  className="flex min-h-0 flex-col"
                >
                  <div className="flex min-h-0 flex-1 items-center">
                    <div className="w-full">
                      <Bars values={stateCounts.slice(0, 5)} horizontal />
                    </div>
                  </div>
                </Card>
              </div>
            </div>
            <Card
              title="Product Breakdown"
              subtitle="Order volume and delivery outcomes by product"
            >
              <ProductBreakdown orders={filtered} />
            </Card>
          </div>
          <Ledger orders={filtered} size={10} />
        </>
      )}
    </>
  );
}
