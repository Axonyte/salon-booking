import localFont from 'next/font/local';
import './globals.css';

import { SidebarProvider } from '@/context/SidebarContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { BranchProvider } from '@/context/BranchContext';
import { AmountDisplayProvider } from '@/context/AmountDisplayContext';
import QueryProvider from '@/providers/QueryProvider';
import { Toaster } from 'react-hot-toast';
import { I18nProvider } from "@/i18n/I18nProvider";

const outfit = localFont({
  src: [
    {
      path: '../../node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2',
      style: 'normal',
    },
  ],
  display: 'swap',
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const lang = localStorage.getItem('language') || 'en';
                document.documentElement.lang = lang;
                document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className={`${outfit.className} dark:bg-gray-900`}>
        <I18nProvider>
          <QueryProvider>
            <ThemeProvider>
              <SidebarProvider>
                <AmountDisplayProvider>
                  <BranchProvider>
                    {children}
                    <Toaster position="bottom-right" />
                  </BranchProvider>
                </AmountDisplayProvider>
              </SidebarProvider>
            </ThemeProvider>
          </QueryProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
