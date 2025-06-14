"use client";
import {
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Box,
  Drawer,
  List,
  Divider,
} from "@mui/material";
import { SvgIconComponent } from "@mui/icons-material";
import DrawerButton from "@/components/global/DrawerButton";
import Groups2OutlinedIcon from "@mui/icons-material/Groups2Outlined";
import PersonSearchOutlinedIcon from "@mui/icons-material/PersonSearchOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { useMemo } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useTheme } from "@/hooks/useTheme";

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
  query?: string;
  icon: SvgIconComponent;
}
const sideDrawerItems: DrawerItems[] = [
  {
    text: "董監持股明細",
    to: "/holdings/insider-ownership/2330",
    query: "2330",
    icon: Groups2OutlinedIcon,
  },
  {
    text: "董監姓名查詢",
    to: "/holdings/director-name/魏哲家",
    query: "魏哲家",
    icon: PersonSearchOutlinedIcon,
  },
];

const contactUsButton: DrawerItems = {
  text: "聯絡我們",
  to: "/contact",
  icon: InfoOutlinedIcon,
};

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
        if (currentPath.length > 1) {
          currentPath.pop();
        }
        return destination.startsWith(`/${currentPath.join("/")}`);
      },
    [path]
  );

  const drawer = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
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
        sx={{
          paddingX: 1,
          flexDirection: "column",
          display: "flex",
          gap: 0.5,
          height: "100%",
        }}
      >
        <ListSubheader
          sx={{
            color: theme.palette.primary.main,
          }}
        >
          籌碼
        </ListSubheader>
        <Divider variant="middle" />
        {sideDrawerItems.map((item, _) => (
          <DrawerButton
            key={item.text}
            text={item.text}
            to={item.to}
            textColor={theme.palette.primary.main}
            isSelected={isSelected(item.to)}
            IconComponent={item.icon}
          />
        ))}
        <Box
          sx={{
            marginTop: "auto",
          }}
        >
          <DrawerButton
            text={contactUsButton.text}
            to={contactUsButton.to}
            textColor={theme.palette.primary.main}
            isSelected={isSelected(contactUsButton.to)}
            IconComponent={contactUsButton.icon}
          />
        </Box>
        {/* <ListItem
          sx={{
            marginTop: "auto",
          }}
        >
          <Link
            href={{
              pathname: "contact",
            }}
            style={{
              width: "100%",
              textDecoration: "none",
              color: theme.palette.primary.main,
              marginTop: "auto",
            }}
          >
            <ListItemButton
              sx={{
                borderRadius: 2,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <ListItemIcon sx={{ width: 24 }}>
                <Groups2OutlinedIcon />
              </ListItemIcon>
              <ListItemText primary={"聯絡我們"} />
            </ListItemButton>
          </Link>
        </ListItem> */}
      </List>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{
        width: { sm: DRAWER_WIDTH },
        flexShrink: { sm: 0 },
        height: "100%",
      }}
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
          position: "relative",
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
  );
}
