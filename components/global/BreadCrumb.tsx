"use client";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { usePathname } from "next/navigation";
import { useTheme } from "@mui/material/styles";

enum PathMap {
  "holdings" = "籌碼",
  "insider-ownership" = "董監持股明細",
}

const BreadCrumb = () => {
  const theme = useTheme();
  const path = usePathname();
  const pathParams = path.split("/").filter((item) => item !== "");
  const breadcrumbs = pathParams?.map((item, index) => {
    // 最後一個是股號，不顯示在 breadcrumb (TBD)
    if (index !== pathParams.length - 1) {
      return (
        <Typography
          key={index}
          sx={{ color: theme.palette.primary.main, fontSize: 14 }}
        >
          {PathMap[item as keyof typeof PathMap]}
        </Typography>
      );
    }
  });

  return (
    <Stack spacing={2}>
      <Breadcrumbs
        separator={<NavigateNextIcon fontSize="small" />}
        aria-label="breadcrumb"
      >
        {breadcrumbs}
      </Breadcrumbs>
    </Stack>
  );
};

export default BreadCrumb;
