import { LayoutContent } from "@/layouts/holdings/LayoutContent";
import { CustomThemeProvider } from "@/theme/CustomThemeProvider";
import { ThemeProvider } from "next-themes";
import { GoogleAnalytics } from "@next/third-parties/google";

import "../../app/globals.css";

export default function HoldingsLayout({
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
          <CustomThemeProvider>
            <LayoutContent>{children}</LayoutContent>
          </CustomThemeProvider>
        </ThemeProvider>
      </body>
      <GoogleAnalytics gaId="G-K630181WXC" />
    </html>
  );
}
