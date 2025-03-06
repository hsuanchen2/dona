"use client";
import localFont from "next/font/local";
import { LayoutContent } from "@/layouts/LayoutContent";
import { CustomThemeProvider } from "@/theme/CustomThemeProvider";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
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
