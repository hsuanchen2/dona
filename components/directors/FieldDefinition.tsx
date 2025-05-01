import { Box, Typography, Icon, Card } from "@mui/material";
import CircleIcon from "@mui/icons-material/Circle";
import { useTheme } from "@mui/material/styles";

interface FieldDefinition {
  title: string;
  content: string | string[];
}

const fieldDefinition: FieldDefinition[] = [
  {
    title: "選任時持股",
    content: "董事經選任後，應向主管機關申報，其選任當時所持有之公司股份數額。",
  },
  {
    title: "包含關係人持股張數",
    content:
      "關係人則包括 （一）內部人之配偶、未成年子女及利用他人名義持有者 （二）法人董事（監察人）代表人、代表人之配偶、未成年子女及利用他人名義持有者 （三）金融控股公司持股百分之百子公司董事、監察人、經理人之本人及其配偶、未成年子女及利用他人名義持有者。",
  },
  {
    title: "設質",
    content:
      "即「設定質權」。持股人以持股為抵押品給債權人，作為擔保，以借錢或取得相當對價。在此表示該內部人的持股中，有多少張數或比例目前為設質狀態。",
  },
  {
    title: "持股比例",
    content: "持股比例以集保中心資料算得。",
  },
];
export const FieldDefinition = () => {
  const theme = useTheme();
  return (
    <>
      <Box>
        <Typography
          variant="h3"
          sx={{
            fontSize: "1.25rem",
            fontWeight: "bold",
          }}
        >
          指標解釋
        </Typography>
      </Box>
      <Card
        sx={{
          backgroundColor: theme.palette.background.tableHeader,
          padding: 4,
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}
        >
          {fieldDefinition.map((field) => {
            return (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                }}
                key={field.title}
              >
                <Typography
                  variant="h3"
                  key={field.title}
                  sx={{
                    fontSize: "1rem",
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    marginBottom: 0.5,
                    // color: theme.palette.text.primary,
                    color: "#5b5c5d",
                    fontWeight: "bold",
                  }}
                >
                  <CircleIcon sx={{ fontSize: "0.9rem" }} /> {field.title}
                </Typography>
                <Typography
                  variant="subtitle1"
                  sx={{
                    color: theme.palette.secondary.light,
                    fontSize: "0.9rem",
                  }}
                >
                  {field.content}
                </Typography>
              </Box>
            );
          })}
          {/* <Typography
          variant="h3"
          sx={{
            fontSize: "1.1rem",
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <CircleIcon sx={{ fontSize: "0.9rem" }} /> 選任時持股
        </Typography>
        <Typography variant="subtitle1">
          董事經選任後，應向主管機關申報，其選任當時所持有之公司股份數額。
        </Typography> */}
        </Box>
      </Card>
    </>
  );
};
