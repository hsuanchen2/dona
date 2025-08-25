"use client";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { useTheme } from "next-themes";
import { useState, useEffect, useMemo } from "react";
import { Noto_Sans_TC, Roboto } from "next/font/google";
import { Shadows } from "@mui/material";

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
export const CustomThemeProvider = ({
  children,
  forceLight = false,
}: {
  children: React.ReactNode;
  forceLight?: boolean;
}) => {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // 避免 hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const theme = useMemo(
    () =>
      createTheme({
        typography: {
          fontFamily: [
            notoSans.style.fontFamily,
            roboto.style.fontFamily, // 英文
            "system-ui",
            "sans-serif",
          ].join(","),
        },
        breakpoints: {
          values: {
            xs: 0,
            sm: 600,
            md: 900,
            lg: 1200,
            xl: 1536,
          },
        },
        shadows: [
          "none",
          "2px 2px 8px rgba(30, 30, 31, 0.1)", // main card shadow
          ...Array(23).fill("none"), // Ensure exactly 25 elements
        ] as Shadows,
        palette: {
          mode: forceLight
            ? "light"
            : resolvedTheme === "dark"
            ? "dark"
            : "light",
          ...(!forceLight && resolvedTheme === "dark"
            ? {
                primary: {
                  main: "#EAECEE",
                  contrastText: "#323337",
                },
                secondary: {
                  main: "#ff4081",
                  light: "#989B9E",
                },
                background: {
                  default: "#1C1C1F",
                  paper: "#232426",
                  tableHeader: "#232426",
                },
                text: {
                  primary: "#EAECEE", // Main Text Color
                  secondary: "#EAECEE", // General Text Color
                  disabled: "#989B9E", // Light text color
                },
                link: {
                  primary: "#4D97CB",
                  secondary: "#989B9E",
                },
                chip: {
                  primary: "#ADAFB2",
                  secondary: "#4E5052",
                },
              }
            : {
                primary: {
                  main: "#272944",
                  contrastText: "#323337",
                },
                secondary: {
                  main: "#ff4081",
                  light: "#6f6f71", // table title
                },
                background: {
                  default: "#f8f8f8",
                  paper: "#ffffff",
                  tableHeader: "#eaecee",
                },
                text: {
                  primary: "#272944", // Main Text Color
                  secondary: "#323337", // General Text Color
                  disabled: "#6F6F71", // Light text color
                },
                link: {
                  primary: "#4D97CB", // Link color
                  secondary: "#6F6F71", // Light text color
                },
                chip: {
                  primary: "#979797",
                  secondary: "#E3E3E3",
                },
              }),
        },
      }),
    [resolvedTheme, forceLight]
  );

  // 在客戶端渲染之前返回 null 或基礎佈局
  if (!mounted) {
    return null;
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
};
