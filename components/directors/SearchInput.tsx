import { TextField, Autocomplete } from "@mui/material";
import { autocompleteClasses } from "@mui/material/Autocomplete";
import type { StockOption } from "@/types/SearchMenu";
import { Search } from "@mui/icons-material";
interface Props {
  options: StockOption[];
  isFetchingSearchResult: boolean;
  handleListClick: (
    event: React.SyntheticEvent<Element, Event>,
    value: StockOption | null
  ) => void;
  handleSearchResultClick: (
    event: React.SyntheticEvent<Element, Event>,
    newInputValue: string
  ) => void;
}
const SearchInput: React.FC<Props> = (props) => {
  const {
    options,
    isFetchingSearchResult,
    handleListClick,
    handleSearchResultClick,
  } = props;
  const defaultProps = {
    options: options,
    getOptionLabel: (option: StockOption) =>
      `${option.symbol} ${option.stockName}`,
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
      onChange={handleListClick}
      onInputChange={handleSearchResultClick}
      popupIcon={
        <Search
          sx={{
            width: 24,
            pointerEvents: "none",
          }}
        />
      }
      loading={isFetchingSearchResult}
      clearOnBlur={false}
      renderInput={(params) => (
        <TextField
          {...params}
          slotProps={{}}
          size="small"
          sx={{
            fontSize: 14,
            "& .MuiOutlinedInput-root": {
              borderRadius: "50px",
              boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
            },
          }}
          label="輸入公司代號/簡稱"
          variant="outlined"
        />
      )}
    />
  );
};

export default SearchInput;
