"use client";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import Divider from "@mui/material/Divider";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import ListSubheader from "@mui/material/ListSubheader";
import Groups2OutlinedIcon from "@mui/icons-material/Groups2Outlined";
import { useState, useMemo } from "react";
import {
  useRouter,
  usePathname,
  useSelectedLayoutSegment,
} from "next/navigation";
import { Path } from "@/enums/global/path";

const DRAWER_WIDTH = 250;

interface AppDrawerProps {
  mobileOpen: boolean;
  desktopOpen: boolean;
  handleDrawerToggle: () => void;
  handleDrawerClose: () => void;
}
const sideDrawerItems = ["董監持股明細"];

export default function AppDrawer({
  mobileOpen,
  desktopOpen,
  handleDrawerToggle,
  handleDrawerClose,
}: AppDrawerProps) {
  const path = usePathname();
  const isOwnerShipPage = useMemo(
    () => path.startsWith(Path.InsiderOwnership),
    [path]
  );
  const drawer = (
    <div>
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          height: 48,
          alignItems: "center",
          mt: 1,
        }}
      >
        <Box
          component={"img"}
          sx={{ width: 90, boxSizing: "border-box", marginLeft: 2 }}
          src="/netflix-logo.png"
        />
      </Box>
      <List
        sx={{ paddingX: 1, flexDirection: "column", display: "flex", gap: 0.5 }}
      >
        <ListSubheader>籌碼</ListSubheader>
        <Divider variant="middle" />
        {sideDrawerItems.map((text, index) => (
          <ListItem key={text} dense={true} disablePadding>
            <ListItemButton
              selected={isOwnerShipPage}
              sx={{
                borderRadius: 2,
                display: "flex",
                justifyContent: "center",
                // paddingLeft: 8,
              }}
            >
              <ListItemIcon sx={{ width: 24 }}>
                <Groups2OutlinedIcon />
              </ListItemIcon>
              <ListItemText primary={text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </div>
  );

  return (
    <div>
      <Box
        component="nav"
        sx={{ width: { sm: DRAWER_WIDTH }, flexShrink: { sm: 0 } }}
        aria-label="mailbox folders"
      >
        {/* md 以下 drawer */}
        <Drawer
          variant="temporary"
          hideBackdrop={false}
          open={mobileOpen}
          onClose={handleDrawerClose}
          ModalProps={{
            keepMounted: true, // Better open performance on mobile.
            hideBackdrop: false,
          }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: DRAWER_WIDTH,
            },
          }}
        >
          {drawer}
        </Drawer>

        {/* md 以上 drawer  */}
        <Drawer
          variant="persistent"
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: DRAWER_WIDTH,
            },
          }}
          open={desktopOpen}
        >
          {drawer}
        </Drawer>
      </Box>
    </div>
  );
}
