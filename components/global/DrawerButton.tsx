import Link from "next/link";
import { SvgIconComponent } from "@mui/icons-material";
import {
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from "@mui/material";

interface DrawerButtonProps {
  text: string;
  to?: string;
  textColor: string;
  isSelected: boolean;
  IconComponent: SvgIconComponent;
  onClick?: () => void;
}
export default function DrawerButton(props: DrawerButtonProps) {
  const { text, textColor, to, isSelected, IconComponent, onClick } = props;
  return (
    <>
      {!to && (
        <ListItem dense disablePadding>
          <ListItemButton
            onClick={onClick}
            selected={isSelected}
            sx={{
              borderRadius: 2,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <ListItemIcon sx={{ width: 24 }}>
              <IconComponent />
            </ListItemIcon>
            <ListItemText primary={text} sx={{ color: textColor }} />
          </ListItemButton>
        </ListItem>
      )}
      {to && (
        <ListItem dense disablePadding>
          <Link
            href={to}
            style={{
              width: "100%",
              textDecoration: "none",
              color: textColor,
            }}
          >
            <ListItemButton
              onClick={onClick}
              selected={isSelected}
              sx={{
                borderRadius: 2,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <ListItemIcon sx={{ width: 24 }}>
                <IconComponent />
              </ListItemIcon>
              <ListItemText primary={text} sx={{ color: textColor }} />
            </ListItemButton>
          </Link>
        </ListItem>
      )}
    </>
  );
}
