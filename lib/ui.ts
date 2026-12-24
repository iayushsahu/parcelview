export function cx(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
export const panel = 'min-w-0 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_2px_5px_#203d3108]';
export const presetButton = 'rounded-[7px] border-0 px-[11px] py-[7px] text-[13px] font-semibold';
export const presetActive = 'bg-white text-teal-dark shadow-sm';
export const presetIdle = 'bg-transparent text-[#536963] hover:bg-white hover:text-teal-dark';
export const chip = 'rounded-lg border border-line px-2.5 py-[6px] text-[11px] font-[650]';
export const chipActive = 'border-teal bg-teal text-white';
export const chipIdle = 'bg-white hover:bg-soft';
export const badge = 'inline-flex items-center rounded-full px-[9px] py-[5px] text-[11px] font-bold';
const badgeColors: Record<string,string> = {
  DELIVERED: 'bg-[#def2e4] text-[#287446]',
  SHIPPED: 'bg-[#e4ecfc] text-[#345aab]',
  READY_TO_SHIP: 'bg-[#e4ecfc] text-[#345aab]',
  CANCELLED: 'bg-[#fcebdc] text-[#93551b]',
  CUSTOMER_RETURN: 'bg-[#fcebdc] text-[#93551b]',
  RETURN_TO_ORIGIN: 'bg-[#fcebdc] text-[#93551b]'
};
export function badgeClass(status: string) {
  return cx(badge, badgeColors[status] || 'bg-[#eaf0ed] text-[#52675e]');
}
export const navLink = 'flex items-center gap-3 rounded-[10px] p-3 text-[13px] font-semibold text-[#536764] hover:bg-soft hover:text-teal-dark max-md:gap-1.5 max-md:p-2 max-md:text-xs [&_svg]:size-[18px] max-md:[&_svg]:size-4';
export const navActive = 'bg-soft text-teal-dark shadow-[inset_3px_0_var(--color-teal)]';
export const mapState = 'cursor-pointer [stroke:white] [stroke-linejoin:round] [stroke-width:1.2] hover:[stroke:#245e53] hover:[stroke-width:2]';
export const mapActive = '[stroke:#245e53] [stroke-width:2]';
const kpiColors: Record<string,string> = {
  teal: 'bg-[#e1f2ee] text-teal',
  green: 'bg-[#e7f4e4] text-[#398342]',
  blue: 'bg-[#e6edfc] text-[#476bc1]',
  amber: 'bg-[#fff0d9] text-[#a56a16]',
  red: 'bg-[#fbe8e5] text-[#b83e30]'
};
export function kpiIconClass(color: string) {
  return cx('absolute top-[13px] right-[13px] grid size-[29px] place-items-center rounded-[9px] max-md:hidden [&_svg]:size-4', kpiColors[color]);
}

export const tableClass = "w-full border-collapse text-left text-[13px] [&_th]:bg-[#f3f7f5] [&_th]:px-4 [&_th]:py-3 [&_th]:text-[11px] [&_th]:font-bold [&_th]:tracking-[.07em] [&_th]:whitespace-nowrap [&_th]:text-[#60746e] [&_th]:uppercase [&_td]:border-t [&_td]:border-[#e8eeeb] [&_td]:px-4 [&_td]:py-3 [&_td]:whitespace-nowrap";
