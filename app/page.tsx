"use client";
import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import { useState, useEffect, useMemo } from "react";
import { debounce } from "@mui/material/utils";
import type { StockDetail, StockOption } from "@/types/SearchMenu";
import InputAdornment from "@mui/material/InputAdornment";

export default function Home() {
  const [inputValue, setInputValue] = useState<string | null>(null);
  const [options, setOptions] = useState<StockDetail[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const defaultProps = {
    options,
    getOptionLabel: (option: StockDetail) =>
      `${option.symbol} ${option.stockName}`,
  };

  const fetchData = async (keyword: string): Promise<void> => {
    setLoading(true);
    try {
      const response = await fetch(
        `http://localhost:3001/autocomplete?keyword=${keyword}`,
        {
          method: "GET",
        }
      );

      const data = await response.json();
      setOptions(data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const debouncedFetchData = useMemo(
    () => debounce((keyword: string) => fetchData(keyword), 200),
    []
  );

  useEffect(() => {
    if (inputValue) {
      debouncedFetchData(inputValue);
    } else {
      setOptions([]);
      debouncedFetchData.clear();
    }
  }, [inputValue, debouncedFetchData]);

  return (
    <>
      <Autocomplete
        sx={{ width: 300 }}
        {...defaultProps}
        disableClearable={false}
        options={options}
        filterOptions={(x) => x}
        noOptionsText="查無資料"
        onChange={(event: any, newValue: any) => {
          setOptions(newValue ? [newValue, ...options] : options);
        }}
        onInputChange={(event, newInputValue) => {
          setInputValue(newInputValue);
        }}
        loading={loading}
        renderInput={(params) => (
          <TextField
            {...params}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "50px",
              },
            }}
            label="輸入股票名稱或代號"
            variant="outlined"
          />
        )}
      />
    </>
  );
}
