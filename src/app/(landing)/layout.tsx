import { ThemeProvider } from "next-themes";
import { CustomThemeProvider } from "@/theme/CustomThemeProvider";
import { LayoutContent } from "@/layouts/landing/LandingLayoutContent";
export default function LandingPageLayout() {
  // This layout is used for the landing page
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      storageKey="theme-mode"
      enableSystem={true}
    >
      <CustomThemeProvider>
        <LayoutContent>
          <div>I'm landing page</div>
        </LayoutContent>
      </CustomThemeProvider>
    </ThemeProvider>
  );
}
