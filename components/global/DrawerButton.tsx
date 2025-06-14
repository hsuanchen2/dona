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
  to: string;
  textColor: string;
  isSelected: boolean;
  IconComponent: SvgIconComponent;
}
export default function DrawerButton(props: DrawerButtonProps) {
  const { text, to, textColor, isSelected, IconComponent } = props;
  return (
    <>
      <ListItem dense={true} disablePadding>
        <Link
          href={{
            pathname: to,
          }}
          style={{
            width: "100%",
            textDecoration: "none",
            color: textColor,
          }}
        >
          <ListItemButton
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
            <ListItemText primary={text} />
          </ListItemButton>
        </Link>
      </ListItem>
    </>
  );
}
