"use client";

import {
  DarkModeOutlined,
  WbSunnyOutlined,
  MenuOpenOutlined,
  LastPageOutlined,
} from "@mui/icons-material";
import { AppBar, Box, Toolbar, IconButton, Divider } from "@mui/material";
import { useTheme as useNextTheme } from "next-themes";
import AppDrawer from "@/components/global/Drawer";
import BreadCrumb from "@/components/global/BreadCrumb";
import SearchInput from "@/components/directors/SearchInput";
import SearchInput2 from "@/components/global/SearchInput2";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";

import { useState, useEffect, ReactNode } from "react";

const DRAWER_WIDTH = 240;
export const LayoutContent = ({ children }: { children: ReactNode }) => {
  const { setTheme } = useNextTheme();
  const theme = useTheme();
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [desktopOpen, setDesktopOpen] = useState<boolean>(true);
  const isLargerThanMd = useMediaQuery(theme.breakpoints.up("md"));

  useEffect(() => {
    setDesktopOpen(isLargerThanMd);
  }, [isLargerThanMd]);

  useEffect(() => {
    if (!isLargerThanMd) {
      setDesktopOpen(false);
    }
  }, [isLargerThanMd]);

  const handleDrawerToggle = (): void => {
    if (isLargerThanMd) {
      setDesktopOpen(!desktopOpen);
      // setMobileOpen(!mobileOpen);
    } else {
      setMobileOpen(!mobileOpen);
    }
  };

  const toggleDesktopDrawer = (): void => {
    setDesktopOpen((prevValue: boolean) => !prevValue);
  };

  const handleDrawerClose = (): void => {
    if (!isLargerThanMd) {
      setMobileOpen(false);
    }
  };

  const toggleColorMode = (): void => {
    setTheme(theme.palette.mode === "dark" ? "light" : "dark");
  };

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
          width: {
            sm: desktopOpen ? `calc(100% - ${DRAWER_WIDTH}px)` : "100%",
          },
          ml: { sm: `${DRAWER_WIDTH}px` },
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
            // borderBottom: 1,
          }}
        >
          <IconButton
            onClick={handleDrawerToggle}
            size="small"
            aria-label="toggleDrawer"
          >
            {(!desktopOpen && isLargerThanMd) ||
            (!mobileOpen && !isLargerThanMd) ? (
              <LastPageOutlined />
            ) : (
              <MenuOpenOutlined />
            )}
          </IconButton>
          <Divider orientation="vertical" variant="middle" flexItem />
          <BreadCrumb />
          <SearchInput2 />
          <IconButton onClick={toggleColorMode} sx={{ ml: "auto" }}>
            {theme.palette.mode === "dark" ? (
              <WbSunnyOutlined />
            ) : (
              <DarkModeOutlined />
            )}
          </IconButton>
        </Toolbar>
      </AppBar>
      <AppDrawer
        mobileOpen={mobileOpen}
        desktopOpen={desktopOpen}
        handleDrawerToggle={toggleDesktopDrawer}
        handleDrawerClose={handleDrawerClose}
      />
      {/* 頁面內容 */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          mt: "48px",
          backgroundColor: theme.palette.background.default,
          ml: {
            xs: 0,
            sm: desktopOpen ? 0 : `-${DRAWER_WIDTH}px`,
          },
        }}
      >
        {children}
      </Box>
    </Box>
  );
};
