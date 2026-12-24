import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { SignIn } from '../components/SignIn';
export default async function Home() {
  const { userId } = await auth();
  if (userId) redirect('/dashboard');
  return <SignIn/>;
}
