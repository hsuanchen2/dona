"use client";
import { Box, Button, Typography } from "@mui/material";
import SearchInput from "@/components/global/SearchInput";
import { useTheme } from "@/hooks/global/useTheme";
export default function LandingPage() {
  const { theme } = useTheme();
  return (
    <Box
      sx={{
        width: "100%",
        height: "500px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 6,
      }}
    >
      <Box
        sx={{
          width: "240px",
        }}
        component={"img"}
        src="/DONA_logo_black.svg"
        alt="Description"
      />
      <SearchInput
        width={600}
        height={60}
        shouldDisplayModalOnSmallScreen={false}
      />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 2,
        }}
      >
        <Typography
          sx={{
            fontWeight: 600,
            fontSize: "1.25rem",
            color: theme.palette.text.secondary,
          }}
        >
          猜你想看
        </Typography>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Button
            sx={{
              borderRadius: 2,
            }}
            href="/holdings/director-holders/2330"
            variant="outlined"
          >
            台積電 董監持股資料
          </Button>
          <Button
            sx={{
              color: theme.palette.text.secondary,
              borderRadius: 2,
            }}
            href="holdings/director-holdings/魏哲家"
            variant="contained"
          >
            <Box
              sx={{
                color: theme.palette.background.tableHeader,
              }}
            >
              魏哲家 董監持股
            </Box>
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
