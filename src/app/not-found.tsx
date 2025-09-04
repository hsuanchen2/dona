import Link from "next/link";
import { Box, Typography, Button, Stack } from "@mui/material";
import LayoutContent from "@/layouts/notFound/NotFoundPageLayoutContent";
import { CustomThemeProvider } from "@/theme/CustomThemeProvider";
export default function NotFound() {
  return (
    <CustomThemeProvider>
      <LayoutContent>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "60vh",
            gap: 3,
            textAlign: "center",
          }}
        >
          <Typography variant="h4" component="h1" gutterBottom>
            找不到資料
          </Typography>

          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            抱歉，我們找不到您要查詢的資料
          </Typography>

          <Box>
            <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
              猜你想看
            </Typography>

            <Stack
              spacing={2}
              direction={{ xs: "column", sm: "row" }}
              sx={{ mb: 4 }}
            >
              <Link
                href="/holdings/director-holders/2330"
                style={{ textDecoration: "none" }}
              >
                <Button variant="outlined" color="primary">
                  台積電 董監持股資料
                </Button>
              </Link>

              <Link
                href="/holdings/director-holdings/魏哲家"
                style={{ textDecoration: "none" }}
              >
                <Button variant="outlined" color="primary">
                  魏哲家 董監持股
                </Button>
              </Link>
            </Stack>
          </Box>
        </Box>
      </LayoutContent>
    </CustomThemeProvider>
  );
}
