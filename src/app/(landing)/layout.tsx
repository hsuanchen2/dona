import { ThemeProvider } from "next-themes";
import { CustomThemeProvider } from "@/theme/CustomThemeProvider";
import { LayoutContent } from "@/layouts/landing/LandingLayoutContent";
export default function LandingPageLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // This layout is used for the landing page
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"     // 改為 light
      forcedTheme="light"      // 強制使用淺色主題
      enableSystem={false}     // 停用系統主題偵測
    >
      <CustomThemeProvider forceLight={true}>
        <LayoutContent>{children}</LayoutContent>
      </CustomThemeProvider>
    </ThemeProvider>
  );
}
