import { DisplayedDataType } from "@/types/DirectorHoldings";
import {
  FormControl,
  RadioGroup,
  FormControlLabel,
  Radio,
} from "@mui/material";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material";
import { JSX } from "react";
interface Props {
  displayedDataType: DisplayedDataType;
  isLoadingChartData: boolean;
  handleDisplayedDataTypeChange: (
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
}
interface RadioButton {
  value: DisplayedDataType;
  label: string;
  color: string;
  style: {
    "&.Mui-checked": {
      color: string;
    };
  };
  control: JSX.Element;
}
const DisplayTypeRadio: React.FC<Props> = (props) => {
  const {
    displayedDataType,
    isLoadingChartData,
    handleDisplayedDataTypeChange,
  } = props;
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down("xs"));
  const radioButtons: RadioButton[] = [
    {
      value: DisplayedDataType.LOTS,
      label: "張數",
      color: theme.palette.primary.main,
      style: {
        "&.Mui-checked": {
          color: "#505050",
        },
      },
      control: (
        <Radio
          size="small"
          disabled={isLoadingChartData}
          color="primary"
          disableRipple
          sx={{
            "&.Mui-checked": {
              color: "#505050",
            },
            "MuiRadio-root": {
              padding: 0,
            },
          }}
        />
      ),
    },
    {
      value: DisplayedDataType.RATE,
      label: "比例",
      color: theme.palette.primary.main,
      style: {
        "&.Mui-checked": {
          color: "#505050",
        },
      },
      control: (
        <Radio
          size="small"
          disabled={isLoadingChartData}
          color="primary"
          disableRipple
          sx={{
            "&.Mui-checked": {
              color: "#505050",
            },
            "MuiRadio-root": {
              padding: 0,
            },
          }}
        />
      ),
    },
  ];
  return (
    <FormControl
      sx={{
        flexGrow: 0,
        display: "flex",
      }}
    >
      <RadioGroup
        row={!isXs}
        aria-labelledby="radio-buttons-group-label"
        name="radio-buttons-group"
        value={displayedDataType}
        onChange={handleDisplayedDataTypeChange}
        sx={{
          flexGrow: 0,
          flexDirection: {
            sm: "row",
            xs: "column",
          },
        }}
      >
        {radioButtons.map((radioButton) => (
          <FormControlLabel
            key={radioButton.value}
            value={radioButton.value}
            control={radioButton.control}
            label={radioButton.label}
            sx={{
              color: radioButton.color,
              lineHeight: 1,
            }}
          />
        ))}
      </RadioGroup>
    </FormControl>
  );
};

export default DisplayTypeRadio;
