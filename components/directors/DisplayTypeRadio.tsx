import { DisplayedDataType } from "@/types/DirectorHoldings";
import {
  FormControl,
  RadioGroup,
  FormControlLabel,
  Radio,
} from "@mui/material";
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
          sx={{
            "&.Mui-checked": {
              color: "#505050",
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
          sx={{
            "&.Mui-checked": {
              color: "#505050",
            },
          }}
        />
      ),
    },
  ];
  return (
    <FormControl>
      <RadioGroup
        row
        aria-labelledby="radio-buttons-group-label"
        name="radio-buttons-group"
        value={displayedDataType}
        onChange={handleDisplayedDataTypeChange}
      >
        {radioButtons.map((radioButton) => (
          <FormControlLabel
            key={radioButton.value}
            value={radioButton.value}
            control={radioButton.control}
            label={radioButton.label}
            sx={{
              color: radioButton.color,
              margin: { xs: "0 auto", sm: "0 8px" },
              lineHeight: 1,
            }}
          />
        ))}
      </RadioGroup>
    </FormControl>
  );
};

export default DisplayTypeRadio;
