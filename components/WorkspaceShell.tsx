'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserButton } from '@clerk/nextjs';
import { Brand, Icon } from './Icons';
import type { ReactNode } from 'react';
import { cx, navLink, navActive } from '../lib/ui';

const nav = [
  { href: '/dashboard', name: 'Dashboard', icon: 'grid' },
  { href: '/orders', name: 'Orders', icon: 'layers' },
  { href: '/upload', name: 'Upload orders', icon: 'upload' }
];
export function WorkspaceShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  return <div className="min-h-screen md:flex">
    <aside className="flex flex-col border-b border-line bg-white px-[15px] py-3 md:sticky md:top-0 md:h-screen md:w-[232px] md:shrink-0 md:border-r md:border-b-0 md:px-4 md:pt-[26px] md:pb-[18px] max-lg:md:w-[185px]">
      <Link href="/dashboard" className="px-[6px] [&>span]:text-[23px] max-lg:[&>span]:text-[20px]"><Brand/></Link>
      <div className="mt-12 mr-3 mb-[13px] ml-3 text-[10px] font-[750] tracking-[.16em] text-[#778986] max-md:hidden">WORKSPACE</div>
      <nav className="grid gap-[5px] max-md:mt-2.5 max-md:flex max-md:flex-wrap">{nav.map(item => <Link key={item.href} href={item.href} className={cx(navLink, path === item.href && navActive)}><Icon name={item.icon}/>{item.name}</Link>)}</nav>
      <div className="mt-auto flex items-center gap-2.5 border-t border-line px-2 pt-[14px] text-[13px] max-md:hidden [&_strong]:block [&_small]:mt-[3px] [&_small]:block [&_small]:text-[11px] [&_small]:text-muted"><span className="grid rounded-[10px] bg-soft p-2 text-teal"><Icon name="box" size={20}/></span><div><strong>Parcelview</strong><small>Operations workspace</small></div></div>
    </aside>
    <div className="min-w-0 flex-1">
      <header className="flex h-[65px] items-center justify-between border-b border-line bg-white/80 px-[clamp(20px,3vw,48px)] text-sm text-muted max-md:h-11 [&_strong]:font-[650] [&_strong]:text-ink"><span>Workspace <span className="mx-2 text-[#a0aeaa]">/</span> <strong>{nav.find(n => n.href === path)?.name ?? 'Workspace'}</strong></span><UserButton/></header>
      <main className="mx-auto max-w-[1600px] px-[clamp(20px,3vw,48px)] pt-[34px] pb-[60px] max-md:pt-[22px]">{children}</main>
    </div>
  </div>;
}
