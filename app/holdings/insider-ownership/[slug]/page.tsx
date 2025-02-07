"use client";
import { autocompleteClasses } from "@mui/material/Autocomplete";
import { numberWithCommas, getDefaultSelectedHolders } from "@/utils/utils";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import {
  Grid2 as Grid,
  TextField,
  Typography,
  CircularProgress,
  Card,
  Autocomplete,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Checkbox,
  MenuList,
  Paper,
  MenuItem,
  Divider,
  Button,
  Menu,
  Radio,
} from "@mui/material";
import { useState, useEffect, useMemo, useRef } from "react";
import { debounce } from "@mui/material/utils";
import { searchStockHolders, getInsidersOwnership } from "@/services/holders";
import SearchIcon from "@mui/icons-material/Search";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import Check from "@mui/icons-material/Check";
import Box from "@mui/material/Box";
import * as echarts from "echarts";
import { useTheme } from "@mui/material/styles";
import { convertInsiderOwnership } from "@/utils/utils";
import { useParams, useRouter } from "next/navigation";
import CircleChecked from "@mui/icons-material/CheckCircleOutline";
import CircleCheckedFilled from "@mui/icons-material/CheckCircle";
import CircleUnchecked from "@mui/icons-material/RadioButtonUnchecked";
import Head from "next/head";
import type {
  SearchMenuApiResponse,
  Stocks,
  StockOption,
} from "@/types/searchMenu";
// hydration issues with the way mui components imported
// https://github.com/mui/material-ui/issues/43517
export default function ShareHolders() {
  const params = useParams();
  const theme = useTheme();
  const DEFAULT_SELECTED_HOLDERS_NUMBER = 10;
  const initialSlug = params.slug as string;
  const router = useRouter();
  const [inputValue, setInputValue] = useState<string>("");
  const [stockName, setStockName] = useState<string | null>(null);
  const [legendColors, setLegendColors] = useState<string[]>([]);
  const [stockSymbol, setStockSymbol] = useState<string | null>(null);
  const [stockOwnershipData, setStockOwnershipData] = useState<any>(null);
  const [options, setOptions] = useState<Stocks[]>([]);
  const [isFetchingSearchResult, setIsFetchingSearchResult] =
    useState<boolean>(false);
  const [isLoadingChartData, setIsLoadingChartData] = useState<boolean>(false);
  const [chartInstance, setChartInstance] = useState<echarts.ECharts | null>(
    null
  );
  const [latestHolderData, setLatestHolderData] = useState<{
    [key: string]: number;
  }>({});
  const [uniqueHolderNames, setUniqueHolderNames] = useState<any>([]);
  const [checkedHolders, setCheckedHolders] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleLegendSelectChanged = (params: any) => {
    const toggledLegend: string = params.name;
    const status: boolean = params.selected[toggledLegend];
    if (status) {
      setCheckedHolders((prev) => [...prev, toggledLegend]);
    } else {
      setCheckedHolders((prev) =>
        prev.filter((holder) => holder !== toggledLegend)
      );
    }
  };

  // 要用dispatchAction 來觸發echarts legend select的事件
  const handleListItemClick = (value: any) => {
    const currentOption: any = chartInstance?.getOption();
    const statuses = currentOption?.legend[0].selected;
    statuses[value] = !statuses[value];
    // dispatchAction 會觸發 echarts 的 legendToggleSelect 事件
    chartInstance?.dispatchAction({
      type: "legendToggleSelect",
      name: value,
    });
  };

  const handleSelectAll = (status: boolean) => {
    const currentOption: any = chartInstance?.getOption();
    const statuses = currentOption?.legend[0].selected;
    // update built in legend status on the chart
    Object.keys(statuses).forEach((holder: string) => {
      statuses[holder] = status;
    });
    chartInstance?.setOption(currentOption);

    // update custom checkedHolders list state
    if (status) {
      // every holder is selected
      setCheckedHolders(Array.from(uniqueHolderNames));
    } else {
      setCheckedHolders([]);
    }
  };

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>): void => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = (): void => {
    setAnchorEl(null);
  };

  // 讓 list 選取狀態回到預設(只選最新一個月的董監)
  const setDefaultSelectedHolders = (data: { [key: string]: any }): void => {
    // maybe can cache this
    const defaultSelectedHolders = getDefaultSelectedHolders(data);
    setCheckedHolders(defaultSelectedHolders);
  };

  // 拿預設的legend選取狀態(只選最新一個月的董監)
  const getDefaultSelectedHoldersStatus = (
    uniqueHolders: Set<string>
  ): {
    [key: string]: boolean;
  } => {
    const defaultSelectedHolders: {
      // 董監名稱: 是否被選取 (boolean)
      [key: string]: boolean;
    } = {};
    uniqueHolders.forEach((holder: string) => {
      defaultSelectedHolders[holder] = latestHolderData.hasOwnProperty(holder);
    });
    return defaultSelectedHolders;
  };

  // 重設董監選取狀態到預設
  const resetSelectedHolders = (): void => {
    const currentOption = chartInstance?.getOption();
    // 更新右側選單選取狀態
    setDefaultSelectedHolders(latestHolderData);
    // 更新圖表上的 legend 選取狀態
    const defaultLegendStatus =
      getDefaultSelectedHoldersStatus(uniqueHolderNames);
    const updatedOption = {
      ...currentOption,
      legend: [
        {
          selected: defaultLegendStatus,
        },
      ],
    };
    chartInstance?.setOption(updatedOption);
  };

  const listCheckboxColor = (index: number) => {
    const colorPaletteLength = legendColors.length;
    if (index <= colorPaletteLength - 1) {
      return legendColors[index];
    }
    return legendColors[index % colorPaletteLength];
  };

  // 拿圖表資料
  const getStockOwnership = async (symbol: string): Promise<void> => {
    try {
      const data = await getInsidersOwnership(symbol);
      // console.time("convertInsiderOwnership");
      const convertedData = convertInsiderOwnership(data.data.holderData);
      // console.timeEnd("convertInsiderOwnership");
      const latestData = convertedData[convertedData.length - 1];
      // console.log("latestData", latestData);
      setStockOwnershipData(convertedData);
      setLatestHolderData(latestData);
      setDefaultSelectedHolders(latestData);
      setStockName(data.data.stockName);
      setStockSymbol(data.data.symbol);
    } catch (error: any) {
      console.log(error);
    }
  };

  const handleListClick = (
    event: React.SyntheticEvent,
    value: Stocks | null
  ): void => {
    if (!value) return;
    event.preventDefault();
    const symbol = value.symbol;
    router.push(`/holdings/insider-ownership/${symbol}`);
  };

  useEffect(() => {
    if (initialSlug) {
      getStockOwnership(initialSlug);
    }
  }, []);

  useEffect(() => {
    const chartDom = document.getElementById("chart");
    if (chartDom) {
      const myChart = echarts.init(chartDom);
      setChartInstance(myChart);
    }

    return () => {
      chartInstance?.clear();
    };
  }, []);

  useEffect(() => {
    // 在掛載之前清除舊的圖表, 避免重複渲染
    if (chartInstance || stockOwnershipData) {
      chartInstance?.clear();
    }

    if (!stockOwnershipData?.length) return;

    const uniqueHolders = new Set<string>();

    // 讓最新的持股人名稱在最前面
    for (let i = stockOwnershipData.length - 1; i >= 0; i--) {
      Object.keys(stockOwnershipData[i])
        .filter((key) => key !== "date")
        .forEach((holder) => uniqueHolders.add(holder));
    }
    setUniqueHolderNames(uniqueHolders);

    const series = Array.from(uniqueHolders).map((holder) => ({
      name: holder,
      type: "line",
      smooth: true,
      showSymbol: false,
    }));

    const defaultSelectedHolders =
      getDefaultSelectedHoldersStatus(uniqueHolders);

    const option = {
      dataset: {
        dimensions: ["date", ...Array.from(uniqueHolders)],
        source: stockOwnershipData,
      },
      emphasis: {
        focus: "series",
      },

      tooltip: {
        confine: true,
        show: true,
        appendTo: "body",
        // appendTo: () => document.getElementById("chart"),
        trigger: "axis",
        position: "inside",
        // position: [10, 10],
        formatter: (params: any) => {
          const month = params[0].axisValueLabel;
          const currentMonthDataset = params[0].data;
          // 讓 tooltip 人名依照持股張數排序
          const paramsSortedByValue = [...params].sort((a: any, b: any) => {
            const aValue = currentMonthDataset[a.seriesName] || 0;
            const bValue = currentMonthDataset[b.seriesName] || 0;
            return bValue - aValue;
          });
          const tooltipContent = paramsSortedByValue
            .map((param: any) => {
              // value 是持股張數
              // seriesName 是持股人名稱
              const value = currentMonthDataset[param.seriesName];
              if (value === undefined) {
                return null;
              }
              return `
              <tr>
                <td style="padding-right: 10px; word-wrap: break-word">
                ${param.marker} ${param.seriesName}
                </td>
                <td style="text-align: right">${numberWithCommas(value)}</td>
              </tr>`;
            })
            .filter((item: any) => item !== null)
            .join("");
          // console.log(tooltipContent);
          return `
          <div>
            ${month}
            <hr style="border: 0; height: 1px; background: #e5e5e5; margin: 5px 0"/>
            <table style="max-width: 250px; border-spacing: 0;">
              ${tooltipContent}
            </table>
            </div>
          `;
        },
      },
      legend: {
        show: false,
        type: "scroll",
        icon: "circle",
        padding: [0, 20, 0, 20],
        // selected: {
        //   "吳清源": false,
        // },
        selected: defaultSelectedHolders,
      },
      grid: {
        left: "2%",
        right: "2%",
        bottom: "2%",
        top: "2%",
        containLabel: true,
      },
      toolbox: {},
      xAxis: {
        type: "category",
        boundaryGap: true,
      },
      yAxis: {
        type: "value",
        // name: "持股張數",
      },
      series: series,
    };

    chartInstance?.setOption(option);
    chartInstance?.on("legendselectchanged", handleLegendSelectChanged);
    const colors = chartInstance?.getOption().color as string[];
    setLegendColors(colors);
    return () => {
      chartInstance?.clear();
    };
  }, [stockOwnershipData]);

  const defaultProps = {
    options,
    getOptionLabel: (option: StockOption) =>
      `${option.symbol} ${option.stockName}`,
  };

  const fetchData = async (keyword: string): Promise<void> => {
    setIsFetchingSearchResult(true);
    try {
      const data = await searchStockHolders(keyword);
      setOptions(data.data.stocks);
    } catch (error) {
      console.error(error);
    } finally {
      setIsFetchingSearchResult(false);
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
        sx={{
          fontSize: "14px",
          width: 300,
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
        onInputChange={(event, newInputValue) => {
          setInputValue(newInputValue);
        }}
        popupIcon={
          <SearchIcon
            sx={{
              width: 22,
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
      {isLoadingChartData ? (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height={350}
        >
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Box
            sx={{
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <Typography
              sx={{
                fontSize: "18px",
                fontWeight: "bold",
                color: theme.palette.primary.main,
                mt: 2,
                mb: 1,
              }}
              variant="h1"
              gutterBottom
            >
              {stockName} ({stockSymbol})
            </Typography>
          </Box>
          <Card
            sx={{
              display: "flex",
              width: "100%",
              position: "relative",
              height: 350,
            }}
          >
            <Grid container spacing={1} width="100%" height="100%">
              <Grid size={10} sx={{ position: "relative" }}>
                <Box
                  component="div"
                  id="chart"
                  width="100%"
                  height={350}
                  sx={{ position: "absolute", top: 0, left: 0, paddingY: 2 }}
                ></Box>
              </Grid>
              <Grid size={2} sx={{ borderLeft: "1px solid #e5e5e5" }}>
                <Box width="100%" height="100%">
                  <div style={{ padding: "10px" }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      id="basic-button"
                      aria-controls={open ? "basic-menu" : undefined}
                      aria-haspopup="true"
                      aria-expanded={open ? "true" : undefined}
                      onClick={handleClick}
                      endIcon={<ArrowDropDownIcon />}
                      sx={{ paddingY: 0 }}
                    >
                      選擇顯示
                    </Button>
                    <Menu
                      id="basic-menu"
                      anchorEl={anchorEl}
                      open={open}
                      onClose={handleClose}
                      MenuListProps={{
                        "aria-labelledby": "basic-button",
                        sx: { width: anchorEl && anchorEl.offsetWidth },
                        dense: true,
                      }}
                    >
                      <MenuItem
                        onClick={() => {
                          handleSelectAll(true);
                        }}
                      >
                        全選
                      </MenuItem>
                      <MenuItem
                        onClick={() => {
                          handleSelectAll(false);
                        }}
                      >
                        全不選
                      </MenuItem>
                      <MenuItem
                        onClick={() => {
                          resetSelectedHolders();
                        }}
                      >
                        只選最新一個月
                      </MenuItem>
                    </Menu>
                  </div>
                  <Divider />
                  <Box
                    sx={{
                      position: "relative",
                    }}
                  >
                    <List
                      sx={{
                        width: "100%",
                        bgcolor: "background.paper",
                        height: 300,
                        overflowY: "scroll",
                      }}
                    >
                      {Array.from(uniqueHolderNames).map(
                        (value, index: number) => {
                          const labelId = `checkbox-list-label-${value}`;

                          return (
                            <ListItem
                              key={value as string}
                              disablePadding
                              sx={{
                                color: (): string => {
                                  return checkedHolders.indexOf(
                                    value as string
                                  ) !== -1
                                    ? theme.palette.primary.main
                                    : "lightgrey";
                                },
                              }}
                            >
                              <ListItemButton
                                role={undefined}
                                onClick={() => handleListItemClick(value)}
                                dense
                              >
                                <ListItemIcon color="primary">
                                  <Checkbox
                                    icon={<CircleUnchecked />}
                                    checkedIcon={<FiberManualRecordIcon />}
                                    edge="start"
                                    tabIndex={-1}
                                    disableRipple
                                    checked={
                                      checkedHolders.indexOf(
                                        value as string
                                      ) !== -1
                                    }
                                    sx={{
                                      paddingY: 0,
                                      transform: "scale(0.8)",
                                      "&.MuiCheckbox-root": {
                                        color:
                                          checkedHolders.indexOf(
                                            value as string
                                          ) === -1
                                            ? "lightgrey"
                                            : listCheckboxColor(index),
                                      },
                                      "&.Mui-checked": {
                                        color: listCheckboxColor(index),
                                      },
                                    }}
                                    inputProps={{ "aria-labelledby": labelId }}
                                  />
                                </ListItemIcon>
                                <ListItemText
                                  id={labelId}
                                  primary={`${value}`}
                                />
                              </ListItemButton>
                            </ListItem>
                          );
                        }
                      )}
                    </List>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Card>
        </>
      )}
    </>
  );
}
