import { TextField, Autocomplete, InputLabel, Box } from "@mui/material";
import { autocompleteClasses } from "@mui/material/Autocomplete";
import type { StockOption } from "@/types/SearchMenu";
import { CiSearch } from "react-icons/ci";
import { useState, useCallback, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { debounce } from "@mui/material/utils";
import { searchStockOrHolder, getInsidersOwnership } from "@/services/holders";
import { useTheme } from "@mui/material/styles";

const SearchInput2 = () => {
  const theme = useTheme();
  const router = useRouter();
  const [options, setOptions] = useState<StockOption[]>([]); // 之後要加上董監姓名 interface
  const debouncedFetchSearchResultList = useMemo(
    () =>
      debounce(async (keyword: string) => {
        try {
          const data = await searchStockOrHolder(keyword);
          setOptions(data.data.stocks);
        } catch (error) {
          console.error(error);
        }
      }, 250),
    []
  );
  const defaultProps = {
    options: options,
    getOptionLabel: (option: StockOption) =>
      `${option.symbol} ${option.stockName}`,
  };

  const handleInputChange = useCallback(
    (event: React.SyntheticEvent<Element, Event>, value: string) => {
      debouncedFetchSearchResultList(value);
    },
    [debouncedFetchSearchResultList]
  );

  const handleSearchResultClick = (
    event: React.SyntheticEvent<Element, Event>,
    value: StockOption | null
  ) => {
    console.log(value);
    // const symbol = value.symbol;
    // router.push(`/holdings/insider-ownership/${symbol}`);
  };

  return (
    <Autocomplete
      sx={{
        fontSize: "14px",
        width: {
          xs: "100%", // 0px and up (mobile first)
          md: "300px", // 900px and up
        },
        [`& .${autocompleteClasses.popupIndicator}`]: {
          transform: "none",
          marginRight: 0.5,
        },
      }}
      {...defaultProps}
      disableClearable={false}
      autoHighlight={true}
      options={options}
      slotProps={{
        popupIndicator: {
          title: "",
          onClick: () => {
            // console.log("click search");
          },
        },
        paper: {
          sx: {
            fontSize: 14,
            marginTop: 0.5,
            "& .MuiAutocomplete-listbox": {
              paddingX: 0.5,
              borderRadius: "0 0 4px 4px",
            },
            "& .MuiAutocomplete-option": {
              borderRadius: 2,
            },
          },
        },
      }}
      filterOptions={(x) => x}
      noOptionsText="查無資料"
      onChange={handleSearchResultClick}
      onInputChange={handleInputChange}
      popupIcon={
        <Box
          sx={{
            color: theme.palette.text.secondary,
            fontSize: "1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CiSearch />
        </Box>
      }
      clearOnBlur={false}
      renderInput={(params) => (
        <TextField
          {...params}
          slotProps={{
            inputLabel: {
              sx: {
                color: theme.palette.text.disabled,
                fontSize: 16,
              },
            },
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: "50px",
              boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
            },
            "& .MuiOutlinedInput-root.MuiInputBase-sizeSmall": {},
          }}
          label="輸入公司代號/簡稱"
          variant="outlined"
          size="small"
        />
      )}
    />
  );
};

export default SearchInput2;
