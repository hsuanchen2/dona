import { useState } from "react";
import { Typography, MenuItem, FormControl, Box } from "@mui/material";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import { useTheme } from "@mui/material/styles";

interface Month {
  month: string;
  value: string;
}

interface MonthPickerProps {
  months?: Month[];
  label?: string;
  defaultValue?: string;
  onSelect: (month: string) => void;
}

export default function SelectSmall(props: MonthPickerProps) {
  const { months, label, onSelect, defaultValue } = props;
  const theme = useTheme();
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
      }}
    >
      <Typography
        sx={{
          fontWeight: "bold",
        }}
      >
        {label}
      </Typography>
      <Select
        sx={{
          m: 1,
          minWidth: 120,
          display: "flex",
          borderRadius: 6,
          backgroundColor: theme.palette.background.paper,
          height: 30,
          boxShadow: theme.shadows[1],
          color: theme.palette.text.secondary,
        }}
        labelId="demo-select-small-label"
        id="demo-select-small"
        value={defaultValue ? defaultValue : ""}
        onChange={(event: SelectChangeEvent) => {
          onSelect(event.target.value);
        }}
        size="small"
        MenuProps={{ PaperProps: { sx: { maxHeight: 220 } } }}
      >
        {months?.map((month) => (
          <MenuItem key={month.value} value={month.value}>
            {month.month}
          </MenuItem>
        ))}
      </Select>
    </Box>
  );
}
