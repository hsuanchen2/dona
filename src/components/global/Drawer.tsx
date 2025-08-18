"use client";
import { ListSubheader, Box, Drawer, List, Divider } from "@mui/material";
import { SvgIconComponent } from "@mui/icons-material";
import DrawerButton from "@/components/global/DrawerButton";
import Groups2OutlinedIcon from "@mui/icons-material/Groups2Outlined";
import PersonSearchOutlinedIcon from "@mui/icons-material/PersonSearchOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { useTheme } from "@/hooks/useTheme";
import Link from "next/link";

const DRAWER_WIDTH = 250;

interface AppDrawerProps {
  mobileOpen: boolean;
  desktopOpen: boolean;
  handleDrawerToggle: () => void;
  handleDrawerClose: () => void;
}

interface DrawerItems {
  text: string;
  to?: string;
  query?: string;
  icon: SvgIconComponent;
  onClick?: () => void;
}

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
  const router = useRouter();
  const { theme } = useTheme();
  const handleNavigation = (type: "stock" | "director") => {
    const symbol =
      localStorage.getItem("directorLatestHoldingStockSymbol") || "";
    const director = localStorage.getItem("currentDirector") || "魏哲家";

    if (type === "stock" && symbol) {
      router.push(`/holdings/director-holders/${symbol}`);
    } else if (type === "director" && director) {
      router.push(`/holdings/director-holdings/${director}`);
    }

    handleDrawerClose();
  };
  const sideDrawerItems: DrawerItems[] = [
    {
      text: "董監持股明細",
      to: `/holdings/director-holders`,
      icon: Groups2OutlinedIcon,
      onClick: () => handleNavigation("stock"),
    },
    {
      text: "董監姓名查詢",
      to: `/holdings/director-holdings`,
      icon: PersonSearchOutlinedIcon,
      onClick: () => handleNavigation("director"),
    },
  ];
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
        <Link href="/" style={{ textDecoration: "none" }}>
          <Box
            component={"img"}
            sx={{
              width: 90,
              boxSizing: "border-box",
              marginLeft: 2,
              cursor: "pointer",
              "&:hover": {
                opacity: 0.8,
              },
            }}
            src={
              theme.palette.mode === "dark"
                ? "/DONA_logo_white.svg"
                : "/DONA_logo_black.svg"
            }
          />
        </Link>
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
        {sideDrawerItems.map((item) => (
          <DrawerButton
            key={item.text}
            text={item.text}
            // to={item.to}
            textColor={theme.palette.primary.main}
            isSelected={isSelected(item.to as string)}
            IconComponent={item.icon}
            onClick={item.onClick}
          />
        ))}

        {/* 聯絡我們按鈕 */}
        <Box
          sx={{
            marginTop: "auto",
          }}
        >
          <DrawerButton
            text={contactUsButton.text}
            to={contactUsButton.to}
            textColor={theme.palette.primary.main}
            isSelected={isSelected(contactUsButton.to as string)}
            IconComponent={contactUsButton.icon}
          />
        </Box>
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
      {/* TODO: 應該要把組件統一 */}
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
