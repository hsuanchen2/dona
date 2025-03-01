"use client";
import { useState, createContext } from "react";
import { createTheme, PaletteMode, ThemeProvider } from "@mui/material/styles";
import { CssBaseline } from "@mui/material";
import { useEffect } from "react";
import useMediaQuery from "@mui/material/useMediaQuery";
export const ColorModeContext = createContext<any>(null);

export const CustomThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // https://mui.com/material-ui/customization/dark-mode/?srsltid=AfmBOoq1w1cUbVQb24KE7xQmzsFvaC9gTYInois8p23SGPGSEPfJVTtq
  const [mode, setMode] = useState<PaletteMode>("light");
  // 抓系統設定的顏色模式
  const prefersDarkMode = useMediaQuery<boolean>(
    "(prefers-color-scheme: dark)"
  );
  useEffect(() => {
    setMode(prefersDarkMode ? "dark" : "light");
  }, [prefersDarkMode]);
  const toggleColorMode = (): void => {
    setMode((prevMode: string) => (prevMode === "light" ? "dark" : "light"));
  };
  const theme = createTheme({
    breakpoints: {
      values: {
        xs: 0,
        sm: 600,
        md: 900,
        lg: 1200,
        xl: 1536,
      },
    },
    colorSchemes: {
      dark: false,
    },
    palette: {
      mode: mode,
      ...(mode === "light"
        ? {
            primary: {
              main: "#0a2540",
            },
            secondary: {
              main: "#ff4081",
            },
            background: {
              default: "#ffffff",
              paper: "#ffffff",
            },
            text: {
              primary: "#000000",
              secondary: "#333333",
            },
          }
        : {
            primary: {
              main: "#ffffff",
            },
            secondary: {
              main: "#ff4081",
            },
            background: {
              default: "#1a1a1a",
              paper: "#343434",
            },
            text: {
              primary: "#ffffff",
              secondary: "#bbbbbb",
            },
          }),
    },
  });

  return (
    <>
      <ColorModeContext.Provider value={toggleColorMode}>
        <CssBaseline />
        <ThemeProvider theme={theme}>{children}</ThemeProvider>
      </ColorModeContext.Provider>
    </>
  );
};
