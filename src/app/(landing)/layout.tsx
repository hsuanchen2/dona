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
      defaultTheme="system"
      storageKey="theme-mode"
      enableSystem={true}
    >
      <CustomThemeProvider forceLight={true}>
        <LayoutContent>{children}</LayoutContent>
      </CustomThemeProvider>
    </ThemeProvider>
  );
}
