import { useTheme as useMuiTheme } from "@mui/material/styles";
// import type { Theme } from "@mui/material/styles";
export const useTheme = () => {
  const theme = useMuiTheme();
  return {
    theme,
  };
};
