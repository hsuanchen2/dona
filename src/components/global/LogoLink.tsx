import Link from "next/link";
import { Box } from "@mui/material";
import { useTheme } from "@/hooks/global/useTheme";
export default function LogoLink() {
  const { theme } = useTheme();
  return (
    <>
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
    </>
  );
}
