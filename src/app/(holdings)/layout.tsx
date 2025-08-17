import { LayoutContent } from "@/layouts/holdings/LayoutContent";
import { CustomThemeProvider } from "@/theme/CustomThemeProvider";
import { ThemeProvider } from "next-themes";

export default function HoldingsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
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
  );
}
