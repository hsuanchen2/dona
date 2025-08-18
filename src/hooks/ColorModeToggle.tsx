"use client";

import { useTheme } from "@mui/material/styles";
import { useTheme as useNextTheme } from "next-themes";

export const useThemeToggle = () => {
  const theme = useTheme();
  const { setTheme } = useNextTheme();

  const toggleColorMode = (): void => {
    setTheme(theme.palette.mode === "dark" ? "light" : "dark");
  };

  const isDarkMode = theme.palette.mode === "dark";

  return {
    toggleColorMode,
    isDarkMode,
    currentMode: theme.palette.mode,
  };
};
