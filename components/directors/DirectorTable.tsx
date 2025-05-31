import React from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { Typography, Box } from "@mui/material";
import {
  type MonthlyDirectorData,
  type Month,
  type DirectorTableHeaders,
  type Holder,
} from "@/types/DirectorHoldings";
import MonthPicker from "@/components/directors/MonthPicker";
import { numberWithCommas } from "@/utils/utils";
import { useTheme } from "@/hooks/useTheme";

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
  index: number
) => {
  if (!row.hasOwnProperty(key)) return null;
  const value = row[key as keyof MonthlyDirectorData];
  // 股票 OR 董監姓名
  if (key === "name") return <TableCell align="left">{row.name}</TableCell>;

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
    return <TableCell align="left">{row.withRelatedPartyPledgeLots}</TableCell>;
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
                        {RenderCell(row, header.key, index)}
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
