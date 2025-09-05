"use client";
import { DarkModeOutlined, WbSunnyOutlined } from "@mui/icons-material";
import { AppBar, Box, Toolbar, IconButton } from "@mui/material";
// import { useTheme } from "@mui/material/styles";
import { useTheme } from "@mui/material/styles";
import { useThemeToggle } from "@/hooks/global/useColorModeToggle";
import { ReactNode } from "react";
import LogoLink from "@/components/global/LogoLink";

export default function LayoutContent({ children }: { children: ReactNode }) {
  const { toggleColorMode } = useThemeToggle();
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
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <LogoLink />
          <IconButton onClick={toggleColorMode}>
            {theme.palette.mode === "dark" ? (
              <WbSunnyOutlined />
            ) : (
              <DarkModeOutlined />
            )}
          </IconButton>
        </Toolbar>
      </AppBar>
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
}
