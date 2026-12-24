import { ClerkProvider } from '@clerk/nextjs';
import type { ReactNode } from 'react';
import { OrdersProvider } from '../components/OrdersProvider';
import './globals.css';

export const metadata = { title: 'Parcelview | Order workspace', description: 'Order operations and reporting workspace' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ClerkProvider appearance={{ elements: { footerAction: { display: "none" } } }}>
          <OrdersProvider>{children}</OrdersProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
