"use client";
import { AppBar, Box, Toolbar } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { ReactNode } from "react";

export const LayoutContent = ({ children }: { children: ReactNode }) => {
  const theme = useTheme();
  return (
    <Box
      sx={{
        display: "flex",
        bgcolor: "background.default",
      }}
    >
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: "100%",
          borderBottom: 1,
          borderColor: "divider",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
        }}
      >
        <Toolbar
          sx={{
            display: "flex",
            gap: 2,
            alignItems: "center",
            width: "100%",
          }}
        >
          <Box
            component={"img"}
            sx={{ width: 90, boxSizing: "border-box", marginLeft: 2 }}
            src={
              theme.palette.mode === "dark"
                ? "/DONA_logo_white.svg"
                : "/DONA_logo_black.svg"
            }
          />
        </Toolbar>
      </AppBar>
      {/* 頁面內容 */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          mt: "48px",
          backgroundColor: theme.palette.background.default,
          maxWidth: "1200px",
          marginX: "auto",
        }}
      >
        {children}
      </Box>
    </Box>
  );
};
