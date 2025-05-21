import {
  TextField,
  Autocomplete,
  Box,
  Modal,
  IconButton,
  InputAdornment,
} from "@mui/material";
import { autocompleteClasses } from "@mui/material/Autocomplete";
import type { StockOption } from "@/types/SearchMenu";
import React, { useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { debounce } from "@mui/material/utils";
import { searchStockOrHolder } from "@/services/holders";
// import { useTheme } from "@mui/material/styles";
import { useTheme } from "@/hooks/useTheme";
import { CiSearch } from "react-icons/ci";
import useMediaQuery from "@mui/material/useMediaQuery";
// TODO 在中小尺寸要改為 modal

interface SearchAutoCompleteProps {
  defaultProps: {
    options: StockOption[];
    getOptionLabel: (option: StockOption) => string;
  };
  options: StockOption[];
  handleSearchResultClick: (
    _: React.SyntheticEvent<Element, Event>,
    value: StockOption | null
  ) => void;
  handleInputChange: (
    _: React.SyntheticEvent<Element, Event>,
    value: string
  ) => void;
  theme: any;
}

interface ModalSearchProps {
  handleOpen: () => void;
  handleClose: () => void;
  modalOpen: boolean;
  children: React.ReactNode;
}

const SearchAutoComplete = ({
  options,
  defaultProps,
  handleSearchResultClick,
  handleInputChange,
  theme,
}: SearchAutoCompleteProps) => {
  return (
    <Autocomplete
      {...defaultProps}
      options={options}
      forcePopupIcon={false}
      sx={{
        fontSize: "14px",
        width: {
          xs: "100%",
          md: "300px",
        },
        [`& .${autocompleteClasses.popupIndicator}`]: {
          transform: "none",
          marginRight: 0.5,
        },
      }}
      disableClearable={false}
      slotProps={{
        popupIndicator: {
          title: "",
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
      clearOnBlur={false}
      renderInput={(params) => (
        <TextField
          {...params}
          slotProps={{
            input: {
              ...params.InputProps,
              startAdornment: (
                <InputAdornment
                  position="start"
                  sx={{
                    "& svg": {
                      fontSize: "1.25rem",
                      color: theme.palette.text.secondary,
                    },
                    ml: 1,
                  }}
                >
                  <CiSearch />
                </InputAdornment>
              ),
            },
            inputLabel: {
              shrink: true,
            },
          }}
          sx={{
            fontSize: 14,
            "& .MuiOutlinedInput-root": {
              borderRadius: "50px",
              boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
            },
          }}
          label="輸入公司代號/簡稱"
          variant="outlined"
          size="small"
        />
      )}
    />
  );
};

const SearchAutoCompleteModal = ({
  handleOpen,
  modalOpen,
  handleClose,
  children,
}: ModalSearchProps) => {
  const { theme } = useTheme();
  const modalStyle = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "80%",
    maxWidth: "450px",
    bgcolor: "white",
    borderRadius: "16px",
    border: "1px solid lightgrey",
    boxShadow: theme.shadows[1],
    p: 4,
  };
  return (
    <>
      <IconButton onClick={handleOpen}>
        <CiSearch />
      </IconButton>
      <Modal open={modalOpen} onClose={handleClose}>
        <Box sx={modalStyle}>{children}</Box>
      </Modal>
    </>
  );
};

const SearchInput = () => {
  const { theme } = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("md"));
  const router = useRouter();
  const [options, setOptions] = useState<StockOption[]>([]); // 之後要加上董監姓名 interface
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const debouncedFetchSearchResultList = useMemo(
    () =>
      debounce(async (keyword: string) => {
        try {
          if (!keyword) return;
          const data = await searchStockOrHolder(keyword);
          setOptions(data.data.stocks);
        } catch (error) {
          console.error(error);
        }
      }, 250),
    []
  );
  const defaultProps = useMemo(
    () => ({
      options: options, // 加入 options
      getOptionLabel: (option: StockOption) =>
        `${option.symbol} ${option.stockName}`,
    }),
    [options]
  );

  const handleInputChange = useCallback(
    (_: React.SyntheticEvent<Element, Event>, value: string) => {
      debouncedFetchSearchResultList(value);
    },
    [debouncedFetchSearchResultList]
  );

  const handleSearchResultClick = (
    _: React.SyntheticEvent<Element, Event>,
    value: StockOption | null
  ) => {
    if (!value) return;
    const symbol = value?.symbol;
    router.push(`/holdings/insider-ownership/${symbol}`);
    setModalOpen(false);
  };

  const handleOpen = (): void => {
    setModalOpen(true);
  };

  const handleClose = (): void => {
    setModalOpen(false);
  };

  return (
    <>
      {isSmallScreen ? (
        <SearchAutoCompleteModal
          handleOpen={handleOpen}
          handleClose={handleClose}
          modalOpen={modalOpen}
          children={
            <SearchAutoComplete
              // {...defaultProps}
              defaultProps={defaultProps}
              options={options}
              handleSearchResultClick={handleSearchResultClick}
              handleInputChange={handleInputChange}
              theme={theme}
            />
          }
        />
      ) : (
        <SearchAutoComplete
          defaultProps={defaultProps}
          options={options}
          handleSearchResultClick={handleSearchResultClick}
          handleInputChange={handleInputChange}
          theme={theme}
        />
      )}
    </>
  );
};

export default SearchInput;
