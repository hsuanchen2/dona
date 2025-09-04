import {
  TextField,
  Autocomplete,
  Box,
  Modal,
  IconButton,
  InputAdornment,
  Divider,
} from "@mui/material";
import { autocompleteClasses } from "@mui/material/Autocomplete";
import type { SearchOption } from "@/types/SearchMenu";
import React, { useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { debounce } from "@mui/material/utils";
import { searchStockOrHolder } from "@/services/global/search/search";
import { useTheme } from "@/hooks/global/useTheme";
import { CiSearch } from "react-icons/ci";
import useMediaQuery from "@mui/material/useMediaQuery";
import { Theme } from "@mui/material/styles";

interface SearchAutoCompleteProps {
  defaultProps: {
    options: SearchOption[];
    getOptionLabel: (option: SearchOption) => string;
  };
  options: SearchOption[];
  handleSearchResultClick: (
    _: React.SyntheticEvent<Element, Event>,
    value: SearchOption | null
  ) => void;
  handleInputChange: (
    _: React.SyntheticEvent<Element, Event>,
    value: string
  ) => void;
  theme: Theme;
  width?: number;
  height?: number;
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
  width,
  height,
}: SearchAutoCompleteProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => setIsFocused(false);

  const handleInputChangeWithState = (
    event: React.SyntheticEvent<Element, Event>,
    value: string
  ) => {
    setInputValue(value);
    handleInputChange(event, value);
  };

  return (
    <Autocomplete
      {...defaultProps}
      options={options}
      autoHighlight
      forcePopupIcon={false}
      groupBy={(option: SearchOption) =>
        option.type === "stock" ? "公司" : "董監名稱"
      }
      renderGroup={(params) => (
        <div key={params.key}>
          <Box
            sx={{
              fontSize: "0.875rem",
              color: theme.palette.text.secondary,
              px: 1,
              my: 1,
              fontWeight: 500,
              "&:after": {
                content: '""',
                flex: "1 1",
                borderBottom: `2px solid ${theme.palette.divider}`,
                margin: "auto",
              },
            }}
          >
            <Divider>{params.group}</Divider>
          </Box>
          {params.children}
        </div>
      )}
      sx={{
        fontSize: "14px",
        background: theme.palette.background.paper,
        borderRadius: "50px",
        width: {
          xs: "100%",
          md: width ? `${width}px` : "300px",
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
      onInputChange={handleInputChangeWithState}
      clearOnBlur={false}
      renderInput={(params) => (
        <TextField
          {...params}
          onFocus={handleFocus}
          onBlur={handleBlur}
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
              shrink: isFocused || inputValue !== "",
              sx: {
                marginLeft: isFocused || inputValue !== "" ? 0 : "32px",
              },
            },
          }}
          sx={{
            fontSize: 14,
            "& .MuiOutlinedInput-root": {
              borderRadius: "50px",
              boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
            },
          }}
          label="輸入公司代號 / 董監姓名"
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
    bgcolor: theme.palette.background.paper,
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

interface SearchInputProps {
  width?: number;
  height?: number;
  shouldDisplayModalOnSmallScreen?: boolean;
}
const SearchInput = ({
  width,
  height,
  shouldDisplayModalOnSmallScreen = true,
}: SearchInputProps) => {
  const { theme } = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("md"));
  const router = useRouter();
  const [options, setOptions] = useState<SearchOption[]>([]); // 之後要加上董監姓名 interface
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const debouncedFetchSearchResultList = useMemo(
    () =>
      debounce(async (keyword: string) => {
        try {
          if (!keyword) return;

          const data = await searchStockOrHolder(keyword);
          const stocks = data.data.stocks.map((stock) => ({
            ...stock,
            type: "stock" as const,
          }));
          const directors = data.data.directors.map((director) => ({
            ...director,
            type: "director" as const,
          }));
          setOptions([...stocks, ...directors]);
        } catch (error) {
          console.error(error);
        }
      }, 250),
    []
  );
  const defaultProps = useMemo(
    () => ({
      options: options, // 加入 options
      getOptionLabel: (option: SearchOption) =>
        option.type === "stock"
          ? `${option.symbol} ${option.stockName}`
          : `${option.name}`,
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
    value: SearchOption | null
  ) => {
    if (!value) return;
    const isStock = value?.type === "stock";
    if (isStock) {
      router.push(`/holdings/director-holders/${value.symbol}`);
    } else {
      router.push(`/holdings/director-holdings/${value.name}`);
    }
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
      {isSmallScreen && shouldDisplayModalOnSmallScreen ? (
        <SearchAutoCompleteModal
          handleOpen={handleOpen}
          handleClose={handleClose}
          modalOpen={modalOpen}
          children={
            <SearchAutoComplete
              defaultProps={defaultProps}
              options={options}
              handleSearchResultClick={handleSearchResultClick}
              handleInputChange={handleInputChange}
              theme={theme}
              width={width}
              height={height}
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
          width={width}
          height={height}
        />
      )}
    </>
  );
};

export default SearchInput;
