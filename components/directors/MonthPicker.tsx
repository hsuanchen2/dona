import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import { useState } from "react";
import Select, { SelectChangeEvent } from "@mui/material/Select";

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

  return (
    <>
      <FormControl sx={{ m: 1, minWidth: 120 }} size="small">
        <InputLabel id="">{label}</InputLabel>
        <Select
          labelId="demo-select-small-label"
          id="demo-select-small"
          value={defaultValue ? defaultValue : ""}
          label={label}
          onChange={(event: SelectChangeEvent) => {
            onSelect(event.target.value);
          }}
          MenuProps={{ PaperProps: { sx: { maxHeight: 220 } } }}
        >
          {months?.map((month) => (
            <MenuItem key={month.value} value={month.value}>
              {month.month}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </>
  );
}
