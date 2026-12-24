import { auth, currentUser } from '@clerk/nextjs/server';

const fail = (error: string, status: number) => Response.json({ success: false, error }, { status });

// Preserve the existing workspace access check for sheet operations.
async function access() {
  const { userId } = await auth();
  if (!userId) return fail('Please sign in.', 401);
  const allowed = (process.env.ALLOWED_EMAILS || '').toLowerCase().split(',').map(e => e.trim()).filter(Boolean);
  const email = (await currentUser())?.primaryEmailAddress;
  if (email?.verification?.status !== 'verified' || !allowed.includes(email.emailAddress.toLowerCase()))
    return fail('Your account is not allowed to access orders.', 403);
  return null;
}

export async function POST(request: Request) {
  const denied = await access();
  if (denied) return denied;
  const endpoint = process.env.APPS_SCRIPT_POST_URL || process.env.APPS_SCRIPT_URL;
  const key = process.env.APPS_SCRIPT_API_KEY;
  if (!endpoint || !key) return fail('The server is missing its Apps Script settings.', 500);
  try {
    const orders: unknown = await request.json();
    if (!Array.isArray(orders) || !orders.length || orders.length > 50) return fail('Send 1 to 50 orders.', 400);
    const url = new URL(endpoint);
    url.searchParams.set('key', key);
    const response = await fetch(url, { method: 'POST', body: JSON.stringify(orders), cache: 'no-store' });
    if (!response.ok) return fail('Apps Script could not store the orders.', 502);
    return Response.json(await response.json());
  } catch {
    return fail('Could not get a reply from Apps Script. Check the sheet before retrying.', 502);
  }
}

export async function GET() {
  const denied = await access();
  if (denied) return denied;
  const endpoint = process.env.APPS_SCRIPT_GET_URL || process.env.APPS_SCRIPT_URL;
  const key = process.env.APPS_SCRIPT_API_KEY;
  if (!endpoint || !key) return fail('The server is missing its Apps Script settings.', 500);
  try {
    const url = new URL(endpoint);
    url.searchParams.set('key', key);
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) return fail('Apps Script could not retrieve orders.', 502);
    return Response.json(await response.json());
  } catch {
    return fail('Could not retrieve orders from Apps Script.', 502);
  }
}
