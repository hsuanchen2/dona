"use client";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { usePathname } from "next/navigation";
import { useTheme } from "@mui/material/styles";

const PATH_MAP: Record<string, string> = {
  holdings: "籌碼",
  "director-holders": "董監持股明細",
  "director-holdings": "董監姓名查詢",
} as const;

const BreadCrumb = () => {
  const theme = useTheme();
  const path = usePathname();
  const pathParams = path.split("/").filter((item) => item !== "");
  const breadcrumbs = pathParams?.map((item, index) => {
    // 最後一個是股號，不顯示在 breadcrumb (TBD)
    if (index !== pathParams.length - 1) {
      const label = PATH_MAP[item];
      return (
        <Typography
          key={index + item}
          sx={{
            color:
              index === 0
                ? theme.palette.text.disabled
                : theme.palette.text.secondary,
            fontSize: 14,
          }}
        >
          {label}
        </Typography>
      );
    }
  });

  return (
    <Stack spacing={2}>
      <Breadcrumbs
        separator={
          <NavigateNextIcon
            fontSize="small"
            sx={{
              color: theme.palette.text.disabled,
            }}
          />
        }
        aria-label="breadcrumb"
      >
        {breadcrumbs}
      </Breadcrumbs>
    </Stack>
  );
};

export default BreadCrumb;
