import { ThemeProvider } from "next-themes";
import { GoogleAnalytics } from "@next/third-parties/google";

import "./globals.css";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          storageKey="theme-mode"
          enableSystem={true}
        >
          {children}
        </ThemeProvider>
      </body>
      <GoogleAnalytics gaId="G-K630181WXC" />
    </html>
  );
}
