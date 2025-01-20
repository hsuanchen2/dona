"use client";
import AppBar from "@mui/material/AppBar";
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
import { useTheme } from "@mui/material/styles";
import { ColorModeContext } from "@/theme/CustomThemeProvider";
import { useState, useEffect, useContext } from "react";

const DRAWER_WIDTH = 240;
export const LayoutContent = ({ children }: any) => {
  const toggleColorMode = useContext(ColorModeContext);
  const theme = useTheme();
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [desktopOpen, setDesktopOpen] = useState<boolean>(true);
  const isLargerThanSmallScreen = useMediaQuery(theme.breakpoints.up("sm"));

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
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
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
          variant="dense"
          sx={{ display: "flex", gap: 1, width: "100%" }}
        >
          <IconButton
            onClick={
              isLargerThanSmallScreen ? toggleDesktopDrawer : handleDrawerToggle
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
          <Divider orientation="vertical" variant="middle" flexItem></Divider>
          <BreadCrumb />
          <IconButton onClick={toggleColorMode} sx={{ ml: "auto" }}>
            {theme.palette.mode === "dark" ? (
              <WbSunnyOutlinedIcon />
            ) : (
              <DarkModeOutlinedIcon />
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
  );
};
