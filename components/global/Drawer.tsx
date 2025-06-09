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
import { useMemo } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useTheme } from "@/hooks/useTheme";
import { Path } from "@/enums/global/path";

const DRAWER_WIDTH = 250;

interface AppDrawerProps {
  mobileOpen: boolean;
  desktopOpen: boolean;
  handleDrawerToggle: () => void;
  handleDrawerClose: () => void;
}

interface DrawerItems {
  text: string;
  to: string;
  query: string;
}
const sideDrawerItems: DrawerItems[] = [
  {
    text: "董監持股明細",
    to: "/holdings/insider-ownership/2330",
    query: "2330",
  },
  {
    text: "董監姓名查詢",
    to: "/holdings/director-name/魏哲家",
    query: "魏哲家",
  },
];

export default function AppDrawer({
  mobileOpen,
  desktopOpen,
  handleDrawerClose,
}: AppDrawerProps) {
  const path = usePathname();
  const { theme } = useTheme();
  const isSelected = useMemo(
    () =>
      (destination: string): boolean => {
        const currentPath = path.slice(1).split("/");
        currentPath.pop();
        return destination.startsWith(`/${currentPath.join("/")}`);
      },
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
        <ListSubheader
          sx={{
            color: theme.palette.primary.main,
          }}
        >
          籌碼
        </ListSubheader>
        <Divider variant="middle" />
        {sideDrawerItems.map((item, index) => (
          <ListItem key={item.text} dense={true} disablePadding>
            <Link
              href={{
                pathname: item.to,
              }}
              style={{
                width: "100%",
                textDecoration: "none",
                color: theme.palette.primary.main,
              }}
            >
              <ListItemButton
                // 判斷 route
                selected={isSelected(item.to)}
                sx={{
                  borderRadius: 2,
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <ListItemIcon sx={{ width: 24 }}>
                  <Groups2OutlinedIcon />
                </ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </Link>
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
