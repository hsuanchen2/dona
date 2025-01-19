"use client";
import { useState, createContext } from "react";
import { createTheme, PaletteMode, ThemeProvider } from "@mui/material/styles";
import { CssBaseline } from "@mui/material";
export const ColorModeContext = createContext<any>(null);

export const CustomThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [mode, setMode] = useState<PaletteMode>("light");
  const toggleColorMode = (): void => {
    console.log("toggled");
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
              paper: "#f5f5f5",
            },
            text: {
              primary: "#000000",
              secondary: "#333333",
            },
          }
        : {
            palette: {
              mode: "dark",
              primary: {
                main: "#ffffff",
              },
              secondary: {
                main: "#ff4081",
              },
              background: {
                default: "#121212",
                paper: "#1d1d1d",
              },
              text: {
                primary: "#ffffff",
                secondary: "#bbbbbb",
              },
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
