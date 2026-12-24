import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { WorkspaceShell } from './WorkspaceShell';
import type { ReactNode } from 'react';
export async function Workspace({ children }: { children: ReactNode }) {
  const { userId } = await auth();
  if (!userId) redirect('/');
  return <WorkspaceShell>{children}</WorkspaceShell>;
}
