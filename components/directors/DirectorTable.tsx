import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { Typography, Box } from "@mui/material";
import { type MonthlyDirectorData } from "@/types/DirectorHoldings";
import { numberWithCommas } from "@/utils/utils";
import { useTheme } from "@mui/material/styles";
const headers: string[] = [
  "姓名",
  "職位",
  "選任時持股",
  "目前持股",
  "持股比例",
  "設質張數",
  "設質股數佔持股比例",
  "包含關係人持股張數",
  "包含關係人持股比例",
  "包含關係人設質張數",
];

interface TableProps {
  holderData: MonthlyDirectorData[];
  height?: number;
}

export const DirectorTable = (props: TableProps) => {
  const { holderData, height } = props;
  const theme = useTheme();
  if (!holderData) {
    // todo: 顯示 loading 狀態
    return null;
  }
  return (
    <>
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
            {/* headers */}
            <TableHead>
              <TableRow>
                {headers.map((header) => (
                  <TableCell
                    key={header}
                    sx={{
                      backgroundColor: theme.palette.background.tableHeader,
                      color: theme.palette.secondary.light,
                      paddingY: 1,
                      lineHeight: 1.2
                    }}
                  >
                    {header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {holderData.map((row: MonthlyDirectorData, index) => (
                <TableRow
                  key={row.name}
                  sx={{
                    "&:last-child td, &:last-child th": { border: 0 },
                    color: theme.palette.text.secondary,
                  }}
                >
                  <TableCell align="left">{row.name}</TableCell>
                  <TableCell align="left">
                    {row.titles.map((title: string) => {
                      return (
                        <Typography sx={{ fontSize: 14 }} key={title + index}>
                          {title}
                        </Typography>
                      );
                    })}
                  </TableCell>
                  <TableCell align="left">
                    {numberWithCommas(row.onboardLots)}
                  </TableCell>
                  <TableCell align="left">
                    {numberWithCommas(row.lots)}
                  </TableCell>
                  <TableCell align="left">{row.rate}%</TableCell>
                  <TableCell align="left">
                    {numberWithCommas(row.pledgeLots)}
                  </TableCell>
                  <TableCell align="left">
                    {row.withRelatedPartyRate}%
                  </TableCell>
                  <TableCell align="left">
                    {numberWithCommas(row.withRelatedPartyLots)}
                  </TableCell>
                  <TableCell align="left">
                    {numberWithCommas(row.withRelatedPartyRate)}%
                  </TableCell>
                  <TableCell align="left">
                    {numberWithCommas(row.withRelatedPartyPledgeLots)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </TableContainer>
    </>
  );
};
