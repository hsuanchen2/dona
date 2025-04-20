import localFont from "next/font/local";
import { Noto_Sans_TC, Roboto } from "next/font/google";
import { LayoutContent } from "@/layouts/LayoutContent";
import { CustomThemeProvider } from "@/theme/CustomThemeProvider";
import { ThemeProvider } from "next-themes";

import "./globals.css";

const notoSans = Noto_Sans_TC({
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
  style: "normal",
  preload: true, // 確保預載入
});
const roboto = Roboto({
  weight: ["100", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      suppressHydrationWarning
      className={`${notoSans.className} ${roboto.className}`}
    >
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
