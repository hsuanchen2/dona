"use client";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import Divider from "@mui/material/Divider";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import InboxIcon from "@mui/icons-material/MoveToInbox";
import MailIcon from "@mui/icons-material/Mail";
import ListSubheader from "@mui/material/ListSubheader";
import Groups2OutlinedIcon from "@mui/icons-material/Groups2Outlined";
import { useState } from "react";

const DRAWER_WIDTH = 250;

interface AppDrawerProps {
  mobileOpen: boolean;
  desktopOpen: boolean;
  handleDrawerToggle: () => void;
  handleDrawerClose: () => void;
}

export default function AppDrawer({
  mobileOpen,
  desktopOpen,
  handleDrawerToggle,
  handleDrawerClose,
}: AppDrawerProps) {
  const [isClosing, setIsClosing] = useState(false);

  const handleDrawerTransitionEnd = () => {
    setIsClosing(false);
  };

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
      <List sx={{ paddingX: 1 }}>
        <ListSubheader>籌碼</ListSubheader>
        {["董監持股明細", "你好請說", "Hello World", "105 OR 1=1"].map(
          (text, index) => (
            <ListItem key={text} dense={true} disablePadding>
              <ListItemButton sx={{ borderRadius: 2 }}>
                <ListItemIcon sx={{ width: 24 }}>
                  <Groups2OutlinedIcon />
                </ListItemIcon>
                <ListItemText primary={text} />
              </ListItemButton>
            </ListItem>
          )
        )}
      </List>
      <Divider />
      <List>
        {["All mail", "Trash", "Spam"].map((text, index) => (
          <ListItem key={text} disablePadding>
            <ListItemButton>
              <ListItemIcon>
                {index % 2 === 0 ? <InboxIcon /> : <MailIcon />}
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
        <Drawer
          variant="temporary"
          hideBackdrop={false}
          open={mobileOpen}
          onTransitionEnd={handleDrawerTransitionEnd}
          onClose={handleDrawerClose}
          ModalProps={{
            keepMounted: true, // Better open performance on mobile.
            hideBackdrop: false,
          }}
          sx={{
            display: { xs: "block", sm: "none" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: DRAWER_WIDTH,
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="persistent"
          sx={{
            display: { xs: "none", sm: "block" },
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
