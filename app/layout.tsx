"use client";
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
import { LayoutContent } from "@/layouts/LayoutContent";
import { useTheme } from "@mui/material/styles";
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <CustomThemeProvider>
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        >
          <LayoutContent>{children}</LayoutContent>
        </body>
      </CustomThemeProvider>
    </html>
  );
}
