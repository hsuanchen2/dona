"use client";
import { AppBar, Box, Toolbar, IconButton } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { ReactNode } from "react";
import { DarkModeOutlined, WbSunnyOutlined } from "@mui/icons-material";
import { useThemeToggle } from "@/hooks/ColorModeToggle";

export const LayoutContent = ({ children }: { children: ReactNode }) => {
  const theme = useTheme();
  const { toggleColorMode } = useThemeToggle();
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
          <IconButton onClick={toggleColorMode} sx={{ ml: "auto" }}>
            {theme.palette.mode === "dark" ? (
              <WbSunnyOutlined />
            ) : (
              <DarkModeOutlined />
            )}
          </IconButton>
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
        }}
      >
        {children}
      </Box>
    </Box>
  );
};
