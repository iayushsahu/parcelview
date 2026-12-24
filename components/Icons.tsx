import type { SVGProps } from "react";
const paths: Record<string, React.ReactNode> = {
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  box: (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="M3 8v9l9 5 9-5V8M12 13v9M7.5 5.5l9 5" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V3m-5 5 5-5 5 5" />
      <path d="M4 15v5h16v-5" />
    </>
  ),
  chart: (
    <>
      <path d="M4 3v17h17M8 15l4-5 4 3 5-8" />
    </>
  ),
  arrow: (
    <>
      <path d="M4 12h15m-6-6 6 6-6 6" />
    </>
  ),
  left: <path d="m15 6-6 6 6 6" />,
  right: <path d="m9 6 6 6-6 6" />,
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 3v4m10-4v4M3 10h18" />
    </>
  ),
  check: <path d="m4 12 5 5L20 6" />,
  truck: (
    <>
      <path d="M3 6h12v11H3zM15 10h4l3 4v3h-7" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="18" cy="18" r="2" />
    </>
  ),
  return: (
    <>
      <path d="M4 10h11a6 6 0 0 1 0 12M4 10l5-5m-5 5 5 5" />
    </>
  ),
  file: (
    <>
      <path d="M6 2h8l5 5v15H6zM14 2v6h5M9 13h7m-7 4h7" />
    </>
  ),
  filter: (
    <>
      <path d="M3 6h18M6 12h12m-8 6h4" />
    </>
  ),
  logout: (
    <>
      <path d="M10 4H4v16h6m5-13 5 5-5 5m-7-5h12" />
    </>
  ),
  trash: (
    <>
      <path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  reset: (
    <>
      <path d="M3 4v6h6" />
      <path d="M4 10a8 8 0 1 1 2 8" />
    </>
  ),
  money: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 8h8m-8 4h8m-5-4c5 0 5 5 0 5H9l6 5" />
    </>
  ),
  profit: (
    <>
      <path d="M3 19h18M5 15l5-5 4 3 7-9m-6 0h6v6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 5v6h-6" />
      <path d="M19.5 11a8 8 0 1 0-1.8 6.3" />
    </>
  ),
  sortDesc: (
    <>
      <path d="M7 4v16m-3-3 3 3 3-3M13 6h8m-8 5h6m-6 5h4" />
    </>
  ),
  sortAsc: (
    <>
      <path d="M7 20V4M4 7l3-3 3 3m3-1h4m-4 5h6m-6 5h8" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" />
    </>
  ),
};
export function Icon({
  name,
  size = 20,
  ...props
}: SVGProps<SVGSVGElement> & { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
export function Brand() {
  return (
    <span className="inline-flex items-center gap-[11px] whitespace-nowrap text-[25px] font-[750] tracking-[-.065em]">
      <span className="grid size-[41px] place-items-center rounded-[13px] bg-teal text-white shadow-[0_5px_12px_#137e7224]">
        <Icon name="box" size={25} />
      </span>
      <span>
        Parcelview<span className="text-[#24a38f]">.</span>
      </span>
    </span>
  );
}
