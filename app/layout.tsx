import localFont from "next/font/local";
import { Noto_Sans_TC, Roboto } from "next/font/google";
import { LayoutContent } from "@/layouts/LayoutContent";
import { CustomThemeProvider } from "@/theme/CustomThemeProvider";
import { ThemeProvider } from "next-themes";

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
          enableSystem={true}
          storageKey="theme-mode"
        >
          <CustomThemeProvider>
            <LayoutContent>{children}</LayoutContent>
          </CustomThemeProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
