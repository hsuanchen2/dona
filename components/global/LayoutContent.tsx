"use client";
// import type { Metadata } from "next";
import AppBar from "@mui/material/AppBar";
import localFont from "next/font/local";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import WbSunnyOutlinedIcon from "@mui/icons-material/WbSunnyOutlined";
import AppDrawer from "@/components/global/Drawer";
import BreadCrumb from "@/components/global/BreadCrumb";
import MenuOpenOutlinedIcon from "@mui/icons-material/MenuOpenOutlined";
import LastPageOutlinedIcon from "@mui/icons-material/LastPageOutlined";
import Divider from "@mui/material/Divider";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme, ThemeProvider, createTheme } from "@mui/material/styles";
import {
  CustomThemeProvider,
  ColorModeContext,
} from "@/theme/CustomThemeProvider";
import { useState, useEffect, useContext } from "react";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

const DRAWER_WIDTH = 240;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const toggleColorMode = useContext(ColorModeContext);
  console.log(toggleColorMode);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [desktopOpen, setDesktopOpen] = useState<boolean>(true);
  // const isLargerThanSmallScreen = useMediaQuery(theme.breakpoints.up("sm"));
  const isLargerThanSmallScreen = true;
  useEffect(() => {
    setDesktopOpen(isLargerThanSmallScreen);
  }, [isLargerThanSmallScreen]);

  const handleDrawerToggle = (): void => {
    setMobileOpen(!mobileOpen);
  };

  const toggleDesktopDrawer = (): void => {
    setDesktopOpen((prevValue: boolean) => !prevValue);
  };

  const handleDrawerClose = (): void => {
    setMobileOpen(false);
  };

  return (
    <html lang="en">
      <CustomThemeProvider>
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased`}
          style={{ padding: 0, margin: 0 }}
        >
          <Box sx={{ display: "flex", minHeight: "100vh" }}>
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
                backgroundColor: "transparent",
              }}
            >
              <Toolbar
                variant="dense"
                sx={{ display: "flex", gap: 1, width: "100%" }}
              >
                <IconButton
                  onClick={
                    isLargerThanSmallScreen
                      ? toggleDesktopDrawer
                      : handleDrawerToggle
                  }
                  size="small"
                  aria-label="toggleDrawer"
                >
                  {!desktopOpen || !isLargerThanSmallScreen ? (
                    <LastPageOutlinedIcon />
                  ) : (
                    <MenuOpenOutlinedIcon />
                  )}
                </IconButton>
                <Divider
                  orientation="vertical"
                  variant="middle"
                  flexItem
                ></Divider>
                <BreadCrumb />
                <IconButton onClick={toggleColorMode} sx={{ ml: "auto" }}>
                  <DarkModeOutlinedIcon />
                </IconButton>
              </Toolbar>
            </AppBar>
            <AppDrawer
              mobileOpen={mobileOpen}
              desktopOpen={desktopOpen}
              handleDrawerToggle={toggleDesktopDrawer}
              handleDrawerClose={handleDrawerClose}
            />
            <Box
              component="main"
              sx={{
                flexGrow: 1,
                p: 3,
                mt: "48px",
                ml: {
                  xs: 0,
                  sm: desktopOpen ? 0 : `-${DRAWER_WIDTH}px`,
                },
              }}
            >
              {children}
            </Box>
          </Box>
        </body>
      </CustomThemeProvider>
    </html>
  );
}
