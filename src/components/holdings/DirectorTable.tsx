import React from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import Chip from "@mui/material/Chip";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { Typography, Box } from "@mui/material";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import NextLink from "next/link";
import {
  type MonthlyDirectorData,
  type Month,
  type DirectorTableHeaders,
  type Holder,
} from "@/types/DirectorHoldings";
import MonthPicker from "@/components/holdings/MonthPicker";
import { numberWithCommas } from "@/utils/gloabl/utils";
import { useTheme } from "@/hooks/global/useTheme";
import { Path } from "@/enums/global/path";
import { Theme } from "@mui/material/styles";

interface TableProps {
  holderData: MonthlyDirectorData[];
  height?: number;
  selectedMonth: string;
  months: Month[];
  headers: DirectorTableHeaders[];
  selectMonth: (selectedMonth: string) => void;
}

const RenderCell = (
  row: MonthlyDirectorData | Holder,
  key: string,
  index: number,
  theme: Theme
) => {
  if (!row.hasOwnProperty(key)) return null;
  const value = row[key as keyof (MonthlyDirectorData | Holder)];
  if (key === "name") {
    const rowData = row as MonthlyDirectorData;
    return (
      <TableCell align="left">
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
          }}
        >
          <NextLink
            href={`${Path.DirectorHoldings}/${rowData.name}`}
            style={{
              textDecoration: "none",
              color: theme.palette.link.primary,
            }}
          >
            <Typography
              sx={{
                fontSize: 14,
                cursor: "pointer",
                "&:hover": {
                  textDecoration: "underline",
                },
              }}
            >
              {rowData.name}
            </Typography>
          </NextLink>
          {/* here */}
          {rowData.symbol && rowData.stockName && (
            <Chip
              component={NextLink}
              href={`${Path.DirectorHolders}/${rowData.symbol}`}
              label={`${rowData.symbol} ${rowData.stockName}`}
              size="small"
              deleteIcon={<KeyboardArrowRightIcon />}
              onDelete={() => {}}
              clickable
              sx={{
                fontSize: "12px",
                marginTop: 1,
                color: theme.palette.chip.primary,
                backgroundColor: theme.palette.chip.secondary,
                borderColor: theme.palette.chip.primary,
                textDecoration: "none",
              }}
            />
          )}
        </Box>
      </TableCell>
    );
  }

  if (key === "stockName") {
    const rowData = row as MonthlyDirectorData;
    return (
      <TableCell align="left">
        <NextLink
          href={`${Path.DirectorHolders}/${rowData.symbol}`}
          style={{
            textDecoration: "none",
            color: theme.palette.link.primary,
          }}
        >
          <Typography
            sx={{
              fontSize: 14,
              cursor: "pointer",
              "&:hover": {
                textDecoration: "underline",
              },
            }}
          >
            {rowData.symbol} {rowData.stockName}
          </Typography>
        </NextLink>
      </TableCell>
    );
  }

  if (key === "titles" && Array.isArray(value)) {
    return (
      <TableCell align="left">
        {value.map((title: string) => (
          <Typography sx={{ fontSize: 14 }} key={`${title}-${index}`}>
            {title}
          </Typography>
        ))}
      </TableCell>
    );
  }

  if (key === "lots")
    return (
      <TableCell align="left">{numberWithCommas(value as number)}</TableCell>
    );

  if (key === "onboardLots")
    return (
      <TableCell align="left">{numberWithCommas(value as number)}</TableCell>
    );

  if (key === "rate") return <TableCell align="left">{value}%</TableCell>;

  if (key === "pledgeLots")
    return (
      <TableCell align="left">{numberWithCommas(value as number)}</TableCell>
    );

  if (key === "withRelatedPartyLots")
    return (
      <TableCell align="left">
        {numberWithCommas(row.withRelatedPartyLots)}
      </TableCell>
    );

  if (key === "withRelatedPartyRate")
    return (
      <TableCell align="left">
        {numberWithCommas(row.withRelatedPartyRate)}%
      </TableCell>
    );

  if (key === "withRelatedPartyPledgeLots")
    return (
      <TableCell align="left">
        {numberWithCommas(row.withRelatedPartyPledgeLots)}
      </TableCell>
    );
};

export const DirectorTable = (tableProps: TableProps) => {
  const { holderData, height, selectedMonth, months, headers, selectMonth } =
    tableProps;
  const { theme } = useTheme();
  // TODO: 顯示 loading 狀態
  if (!holderData) return null;
  return (
    <>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            height: "36px",
          }}
        >
          <Typography
            sx={{
              fontSize: "1.25rem",
              fontWeight: "bold",
              color: theme.palette.primary.main,
            }}
          >
            {selectedMonth}
          </Typography>
          <MonthPicker
            months={months}
            label={"選擇月份"}
            defaultValue={selectedMonth}
            onSelect={selectMonth}
          />
        </Box>
        <TableContainer
          sx={{
            overflowX: "auto",
            height: `${height ? height : height}px`,
          }}
        >
          <Box
            sx={{
              width: "100%",
              display: "table",
              tableLayout: "fixed",
            }}
          >
            <Table
              stickyHeader
              sx={{
                minWidth: 700,
                maxHeight: height,
                "& .MuiTableCell-root": {
                  minWidth: "120px",
                  fontSize: "0.875rem",
                },
                // 只對 TableBody 中的 cell 添加相對定位和左邊框（除了第一個）
                "& .MuiTableBody-root .MuiTableCell-root": {
                  position: "relative",
                },
                "& .MuiTableBody-root .MuiTableCell-root:not(:first-of-type)": {
                  "&::before": {
                    content: '""',
                    position: "absolute",
                    left: 0,
                    top: "10%", // 從 10% 開始
                    bottom: "10%", // 到 90% 結束，總共 80% 高度
                    width: "1px",
                    borderLeft: `1px dashed ${theme.palette.divider}`,
                  },
                },
              }}
            >
              <TableHead>
                <TableRow>
                  {headers.map((header) => (
                    <TableCell
                      key={header.text}
                      sx={{
                        backgroundColor: theme.palette.background.tableHeader,
                        color: theme.palette.secondary.light,
                        paddingY: 1,
                        lineHeight: 1.2,
                      }}
                    >
                      {header.text}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {holderData.map((row: MonthlyDirectorData, index: number) => (
                  <TableRow
                    key={row.name}
                    sx={{
                      "&:last-child td, &:last-child th": { border: 0 },
                      color: theme.palette.text.secondary,
                    }}
                  >
                    {headers.map((header: { text: string; key: string }) => (
                      <React.Fragment
                        key={`${row.name}-${header.key}-${index}`}
                      >
                        {RenderCell(row, header.key, index, theme)}
                      </React.Fragment>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </TableContainer>
      </Box>
    </>
  );
};
