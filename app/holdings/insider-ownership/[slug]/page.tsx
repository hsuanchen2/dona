"use client";
import { autocompleteClasses } from "@mui/material/Autocomplete";
import { numberWithCommas, getDefaultSelectedHolders } from "@/utils/utils";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import Check from "@mui/icons-material/Check";
import {
  Grid2 as Grid,
  TextField,
  Typography,
  Card,
  Autocomplete,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Checkbox,
  MenuItem,
  Divider,
  Button,
  Menu,
  Radio,
  FormControl,
  RadioGroup,
  FormControlLabel,
  Box,
  CircularProgress,
} from "@mui/material";
import { useState, useEffect, useMemo } from "react";
import { DisplayedDataType } from "@/types/directorHoldings";
import { debounce } from "@mui/material/utils";
import { searchStockHolders, getInsidersOwnership } from "@/services/holders";
import SearchIcon from "@mui/icons-material/Search";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import * as echarts from "echarts";
import { useTheme } from "@mui/material/styles";
import { convertInsiderOwnership } from "@/utils/utils";
import { useParams, useRouter } from "next/navigation";
import CircleUnchecked from "@mui/icons-material/RadioButtonUnchecked";
import type { StockOption } from "@/types/searchMenu";
// hydration issues with the way mui components imported
// https://github.com/mui/material-ui/issues/43517
export default function ShareHolders() {
  const params = useParams();
  const theme = useTheme();
  const initialSlug = params.slug as string;
  const router = useRouter();
  const [inputValue, setInputValue] = useState<string>("");
  const [stockName, setStockName] = useState<string | null>(null);
  const [legendColors, setLegendColors] = useState<string[]>([]);
  const [stockSymbol, setStockSymbol] = useState<string | null>(null);
  const [stockOwnershipData, setStockOwnershipData] = useState<any>(null);
  const [options, setOptions] = useState<StockOption[]>([]);
  const [isFetchingSearchResult, setIsFetchingSearchResult] =
    useState<boolean>(false);
  const [isLoadingChartData, setIsLoadingChartData] = useState<boolean>(true);
  const [chartInstance, setChartInstance] = useState<echarts.ECharts | null>(
    null
  );
  const [displayedDataType, setDisplayedDataType] = useState<DisplayedDataType>(
    DisplayedDataType.Lots
  );
  const [latestHolderData, setLatestHolderData] = useState<{
    [key: string]: number;
  }>({});
  const [uniqueHolderNames, setUniqueHolderNames] = useState<any>([]);
  const [checkedHolders, setCheckedHolders] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const listStatus = useMemo<string>(() => {
    const latestHolderKeys = Object.keys(latestHolderData).filter(
      (item) => item !== "date"
    );
    const isLatestHolders =
      checkedHolders.length === latestHolderKeys.length &&
      checkedHolders.every((holder) => latestHolderKeys.includes(holder));
    if (checkedHolders.length === uniqueHolderNames.size) {
      return "全選";
    } else if (!checkedHolders.length) {
      return "全不選";
    } else if (isLatestHolders) {
      return "只選最新一個月";
    } else {
      return "自訂";
    }
  }, [checkedHolders]);

  const formatValue = (
    value: number,
    displayType: DisplayedDataType
  ): string => {
    if (displayType === DisplayedDataType.Rate) {
      return `${numberWithCommas(value)}%`;
    }
    return numberWithCommas(value);
  };

  const generateTooltipContent = (
    params: any,
    displayType: DisplayedDataType
  ): string => {
    const month = params[0].axisValueLabel;
    const currentMonthDataset = params[0].data;

    const paramsSortedByValue = [...params].sort((a: any, b: any) => {
      const aValue = currentMonthDataset[a.seriesName] || 0;
      const bValue = currentMonthDataset[b.seriesName] || 0;
      return bValue - aValue;
    });

    const tooltipContent = paramsSortedByValue
      .map((param: any) => {
        const value = currentMonthDataset[param.seriesName];
        if (value === undefined) return null;
        return `
        <tr>
          <td style="padding-right: 10px; word-wrap: break-word">
          ${param.marker} ${param.seriesName}
          </td>
          <td style="text-align: right">${formatValue(value, displayType)}</td>
        </tr>`;
      })
      .filter(Boolean)
      .join("");

    return `
    <div>
      ${month}
      <hr style="border: 0; height: 1px; background: #e5e5e5; margin: 5px 0"/>
      <table style="max-width: 250px; border-spacing: 0;">
        ${tooltipContent}
      </table>
    </div>`;
  };

  const handleDisplayedDataTypeChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ): void => {
    const newDisplayType = event.target.value as DisplayedDataType;
    setDisplayedDataType(event.target.value as DisplayedDataType);
    const currentOption: any = chartInstance?.getOption();
    if (event.target.value === DisplayedDataType.Lots) {
      currentOption!.dataset[0].source = stockOwnershipData.lots;
    } else {
      currentOption!.dataset[0].source = stockOwnershipData.rate;
    }
    currentOption.tooltip[0].formatter = (params: any) =>
      generateTooltipContent(params, newDisplayType);
    chartInstance?.setOption(currentOption);
  };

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
    setAnchorEl(null);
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
    setAnchorEl(null);
  };

  const getListCheckboxColor = (index: number): string => {
    const colorPaletteLength = legendColors.length;
    if (index <= colorPaletteLength - 1) {
      return legendColors[index];
    }
    return legendColors[index % colorPaletteLength];
  };

  // 拿圖表資料
  const getStockOwnership = async (symbol: string): Promise<void> => {
    try {
      setIsLoadingChartData(true);
      const data = await getInsidersOwnership(symbol);
      const convertedData = convertInsiderOwnership(data.data.holderData);
      const latestData = convertedData.lots[convertedData.lots.length - 1];

      // 批次更新所有狀態
      setStockOwnershipData(convertedData);
      setLatestHolderData(latestData);
      setDefaultSelectedHolders(latestData);
      setStockName(data.data.stockName);
      setStockSymbol(data.data.symbol);
    } catch (error: any) {
      console.log(error);
    } finally {
      setIsLoadingChartData(false); // 只在最後設置一次
    }
  };

  const handleListClick = (
    event: React.SyntheticEvent,
    value: StockOption | null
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
    let myChart: echarts.ECharts | null = null;

    const handleResize = () => {
      myChart?.resize();
    };

    // suspend 狀態結束，且有資料
    if (!isLoadingChartData && stockOwnershipData) {
      const chartDom = document.getElementById("chart");
      if (chartDom && !chartInstance) {
        myChart = echarts.init(chartDom);
        setChartInstance(myChart);
      } else {
        myChart = chartInstance;
      }

      window.addEventListener("resize", handleResize);

      return () => {
        window.removeEventListener("resize", handleResize);
        myChart?.dispose();
      };
    }
  }, [isLoadingChartData, stockOwnershipData]);

  useEffect(() => {
    // 在掛載之前清除舊的圖表, 避免重複渲染
    // if (chartInstance || stockOwnershipData) {
    //   chartInstance?.clear();
    // }

    if (!chartInstance || !stockOwnershipData || isLoadingChartData) return;
    if (!isLoadingChartData && stockOwnershipData) {
      const chartDom = document.getElementById("chart");
      if (chartDom && !chartInstance) {
        const myChart = echarts.init(chartDom);

        window.addEventListener("resize", () => {
          myChart.resize();
        });
        setChartInstance(myChart);
      }
    }
    const uniqueHolders = new Set<string>();
    // 讓最新的持股人名稱在最前面
    for (let i = stockOwnershipData.lots.length - 1; i >= 0; i--) {
      Object.keys(stockOwnershipData.lots[i])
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
        source: stockOwnershipData.lots,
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
        formatter: (params: any, displayedDataType: DisplayedDataType) =>
          generateTooltipContent(params, displayedDataType),
      },
      legend: {
        show: false,
        type: "scroll",
        icon: "circle",
        padding: [0, 20, 0, 20],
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
      },
      series: series,
    };
    // 渲染圖表
    if (!isLoadingChartData) {
      chartInstance?.setOption(option);
    }
    chartInstance?.on("legendselectchanged", handleLegendSelectChanged);
    const colors = chartInstance?.getOption().color as string[];
    setLegendColors(colors);
    return () => {
      chartInstance?.clear();
    };
  }, [chartInstance, stockOwnershipData, isLoadingChartData]);

  const defaultProps = {
    options,
    getOptionLabel: (option: StockOption) =>
      `${option.symbol} ${option.stockName}`,
  };

  const fetchData = async (keyword: string): Promise<void> => {
    try {
      setIsFetchingSearchResult(true);
      chartInstance?.showLoading();
      const data = await searchStockHolders(keyword);
      setOptions(data.data.stocks);
    } catch (error) {
      console.error(error);
    } finally {
      chartInstance?.showLoading();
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
          <FormControl>
            <RadioGroup
              row
              aria-labelledby="radio-buttons-group-label"
              name="radio-buttons-group"
              value={displayedDataType}
              onChange={handleDisplayedDataTypeChange}
            >
              <FormControlLabel
                value={DisplayedDataType.Lots}
                control={
                  <Radio
                    disabled={isLoadingChartData}
                    color="primary"
                    sx={{
                      "&.Mui-checked": {
                        color: "#505050",
                      },
                    }}
                  />
                }
                label="張數"
                sx={{
                  color: theme.palette.primary.main,
                }}
              />
              <FormControlLabel
                value={DisplayedDataType.Rate}
                control={
                  <Radio
                    disabled={isLoadingChartData}
                    color="primary"
                    sx={{
                      "&.Mui-checked": {
                        color: "#505050",
                      },
                    }}
                  />
                }
                label="比例"
                sx={{
                  color: theme.palette.primary.main,
                }}
              />
            </RadioGroup>
          </FormControl>
        </Box>
        <Card
          sx={{
            display: "flex",
            width: "100%",
            position: "relative",
            height: 350,
          }}
        >
          {isLoadingChartData ? (
            <Box
              sx={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
              }}
            >
              <CircularProgress
                color="primary"
                sx={{
                  width: "100%",
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                }}
              />
            </Box>
          ) : (
            <Box sx={{ display: "flex", width: "100%", height: "100%" }}>
              <Box sx={{ flexGrow: 1, position: "relative" }}>
                <Box
                  component="div"
                  id="chart"
                  width="100%"
                  height={350}
                  sx={{ position: "absolute", top: 0, left: 0, paddingY: 2 }}
                ></Box>
              </Box>
              <Box
                sx={{
                  width: "300px",
                  borderLeft: "1px solid #e5e5e5",
                }}
              >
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
                      {listStatus}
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
                        <ListItemIcon>
                          {listStatus === "全選" ? (
                            <CheckBoxIcon />
                          ) : (
                            <CheckBoxOutlineBlankIcon />
                          )}
                        </ListItemIcon>
                        全選
                      </MenuItem>
                      <MenuItem
                        onClick={() => {
                          handleSelectAll(false);
                        }}
                      >
                        <ListItemIcon>
                          <ListItemIcon>
                            {listStatus === "全不選" ? (
                              <CheckBoxIcon />
                            ) : (
                              <CheckBoxOutlineBlankIcon />
                            )}
                          </ListItemIcon>
                        </ListItemIcon>
                        全不選
                      </MenuItem>
                      <MenuItem
                        onClick={() => {
                          resetSelectedHolders();
                        }}
                      >
                        <ListItemIcon>
                          <ListItemIcon>
                            {listStatus === "只選最新一個月" ? (
                              <CheckBoxIcon />
                            ) : (
                              <CheckBoxOutlineBlankIcon />
                            )}
                          </ListItemIcon>
                        </ListItemIcon>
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
                              key={`${value}-${index}`}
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
                                            : getListCheckboxColor(index),
                                      },
                                      "&.Mui-checked": {
                                        color: getListCheckboxColor(index),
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
              </Box>
            </Box>
          )}
        </Card>
      </>
    </>
  );
}
