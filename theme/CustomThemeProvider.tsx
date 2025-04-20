"use client";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { useTheme } from "next-themes";
import { useState, useEffect, useMemo } from "react";

export const CustomThemeProvider = ({
  children,
}: {
  children: React.ReactNode;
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
          fontFamily: ["'Noto Sans TC'", "roboto"].join(","),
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
        palette: {
          // todo 修正 darkmode中對應的顏色
          mode: resolvedTheme === "dark" ? "dark" : "light",
          ...(resolvedTheme === "dark"
            ? {
                primary: {
                  main: "#272944",
                  contrastText: "#323337",
                },
                secondary: {
                  main: "#ff4081",
                },
                background: {
                  default: "#1a1a1a",
                  paper: "#343434",
                },
                text: {
                  primary: "#272944", // Main Text Color
                  secondary: "#323337", // General Text Color
                  disabled: "#989b9e", // Light text color
                },
              }
            : {
                primary: {
                  main: "#272944",
                  contrastText: "#323337",
                },
                secondary: {
                  main: "#ff4081",
                },
                background: {
                  default: "#f8f8f8",
                  paper: "#ffffff",
                },
                text: {
                  primary: "#272944", // Main Text Color
                  secondary: "#323337", // General Text Color
                  disabled: "#989b9e", // Light text color
                },
              }),
        },
      }),
    [resolvedTheme]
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
