"use client";
import lineChartColors from "@/vendors/echarts/lineChartColors.json";
import DirectorList from "@/components/directors/DirectorList";
import DisplayTypeRadio from "@/components/directors/DisplayTypeRadio";
import { DirectorTable } from "@/components/directors/DirectorTable";
import { FieldDefinition } from "@/components/directors/FieldDefinition";
import MonthPicker from "@/components/directors/MonthPicker";
import { numberWithCommas } from "@/utils/utils";
import { styled } from "@mui/material/styles";
import {
  getDefaultSelectedHolders,
  convertInsiderOwnership,
  convertToTableData,
  getAllMonths,
} from "@/services/holders";
import { Margin, Menu } from "@mui/icons-material";
import {
  Grid2 as Grid,
  Typography,
  Card,
  Box,
  CircularProgress,
  Collapse,
  IconButton,
  Switch,
  FormControlLabel,
  FormGroup,
  Stack,
} from "@mui/material";
import { SwitchProps } from "@mui/material/Switch";
import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  DisplayedDataType,
  MonthlyDirectorData,
  Month,
} from "@/types/DirectorHoldings";
import { getInsidersOwnership } from "@/services/holders";
import * as echarts from "echarts";
import { useTheme } from "@mui/material/styles";
import { useParams } from "next/navigation";
import type { StockData } from "@/types/SearchMenu";
import useMediaQuery from "@mui/material/useMediaQuery";
// hydration issues with the way mui components imported
// https://github.com/mui/material-ui/issues/43517
const InsetSwitch = styled((props: SwitchProps) => (
  <Switch focusVisibleClassName=".Mui-focusVisible" disableRipple {...props} />
))(({ theme }) => ({
  width: 36,
  height: 18,
  padding: 0,
  marginRight: 4,
  marginTop: 2,
  "& .MuiSwitch-switchBase": {
    padding: 0,
    margin: 2,
    transitionDuration: "150ms",
    "&.Mui-checked": {
      transform: "translateX(16px)",
      color: "#fff",
      "& + .MuiSwitch-track": {
        backgroundColor: theme.palette.primary.main,
        opacity: 1,
        border: 0,
        ...theme.applyStyles("dark", {
          backgroundColor: "#2ECA45",
        }),
      },
      "&.Mui-disabled + .MuiSwitch-track": {
        opacity: 0.5,
      },
    },
    "&.Mui-focusVisible .MuiSwitch-thumb": {
      color: theme.palette.text.primary,
      border: "6px solid #fff",
    },
    "&.Mui-disabled .MuiSwitch-thumb": {
      color: theme.palette.text.disabled,
    },
    "&.Mui-disabled + .MuiSwitch-track": {
      opacity: 0.7,
      ...theme.applyStyles("dark", {
        opacity: 0.3,
      }),
    },
  },
  "& .MuiSwitch-thumb": {
    boxSizing: "border-box",
    width: 14,
    height: 14,
  },
  "& .MuiSwitch-track": {
    borderRadius: 26 / 2,
    backgroundColor: theme.palette.text.disabled,
    opacity: 1,
    transition: theme.transitions.create(["background-color"], {
      duration: 500,
    }),
    ...theme.applyStyles("dark", {
      backgroundColor: "#39393D",
    }),
  },
}));
export default function ShareHolders() {
  const params = useParams();
  const theme = useTheme();
  const [legendColors, setLegendColors] = useState<string[]>([]);
  const [isLoadingChartData, setIsLoadingChartData] = useState<boolean>(true);
  const [chartInstance, setChartInstance] = useState<echarts.ECharts | null>(
    null
  );
  const [displayedDataType, setDisplayedDataType] = useState<DisplayedDataType>(
    DisplayedDataType.LOTS
  );
  const [months, setMonths] = useState<Month[]>([]);
  const [uniqueHolderNames, setUniqueHolderNames] = useState<any>([]);
  const [checkedHolders, setCheckedHolders] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [displayRelated, setDisplayRelated] = useState<boolean>(false);
  const [tableData, setTableData] = useState<{
    [key: string]: MonthlyDirectorData[];
  }>({});
  const [currentTableData, setCurrentTableData] = useState<
    MonthlyDirectorData[] | null
  >(null);
  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const [showListOnSmall, setShowListOnSmall] = useState<boolean>(false);
  const isAboveMd = useMediaQuery(theme.breakpoints.up("md"));
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const resizeObserver = useRef<ResizeObserver | null>(null);
  const [stockData, setStockData] = useState<StockData>({
    ownershipData: null,
    latestHolderData: {},
    stockInfo: { name: "", symbol: "" },
  });

  const chartRef = useRef<HTMLDivElement | null>(null);
  const toggleDirectorListDisplay = (): void => {
    setShowListOnSmall((prev: boolean) => !prev);
  };
  const listStatus = useMemo<string>(() => {
    const latestHolderKeys = Object.keys(stockData.latestHolderData).filter(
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

  useEffect(() => {
    if (!chartRef?.current || !chartInstance) return;
    if (!resizeObserver.current) {
      resizeObserver.current = new ResizeObserver(() => {
        chartInstance.resize();
      });
    }
    const chartContainer = document.querySelector("#chartContainer");
    resizeObserver.current.observe(chartContainer as Element);

    return () => {
      resizeObserver.current?.disconnect();
    };
  }, [chartInstance]);

  useEffect(() => {
    if (!chartRef?.current || !chartInstance) return;
    // console.log(tableData);
    const latestDate = stockData.latestHolderData.date;
    setSelectedMonth(latestDate.toString());
    setCurrentTableData(tableData[latestDate]);
    // setCurrentTableData(latestTableData);
  }, [chartInstance]);

  useEffect(() => {
    // 在theme變動時更新圖表樣式
    if (!chartInstance) return;
    const currentChartOption: any = chartInstance.getOption();
    const primaryTextColor = theme.palette.text.primary;
    const paperBackgroundColor = theme.palette.background.paper;
    currentChartOption.xAxis[0].axisLabel.color = primaryTextColor;
    currentChartOption.yAxis[0].axisLabel.color = primaryTextColor;
    currentChartOption.tooltip[0].backgroundColor = paperBackgroundColor;
    currentChartOption.tooltip[0].textStyle.color = primaryTextColor;
    chartInstance?.setOption(currentChartOption);
  }, [theme]);

  const formatValue = (
    value: number,
    displayType: DisplayedDataType
  ): string => {
    if (displayType === DisplayedDataType.RATE) {
      return `${numberWithCommas(value)}%`;
    }
    return numberWithCommas(value);
  };

  const generateTooltipContent = (
    params: any,
    displayType: DisplayedDataType
  ): string => {
    const date = params[0].value.date;
    if (date && tableData[date] && currentTableData !== tableData[date]) {
      setCurrentTableData(tableData[date]);
      setSelectedMonth(date);
    }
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
        <td style="padding-right: 10px; text-wrap: wrap">
          ${param.marker} 
          <span style="max-width: 250px;font-weight: 300; color: ${
            theme.palette.text.secondary
          } ; word-wrap: break-word; display: inline-block; vertical-align: middle;">
            ${param.seriesName}
          </span>
        </td>
        <td style="text-align: right">${formatValue(value, displayType)}</td>
      </tr>`;
      })
      .filter(Boolean)
      .join("");

    return `
    <div style="min-width: 200px; max-height: 280px; overflow-y: auto;">
      <div style="margin-bottom: 4px; font-weight: 700; color: ${theme.palette.text.disabled}">${month}</div>
      <hr style="border: 0; height: 1px; background: #e5e5e5; margin: 4px 0"/>
      <div style="max-height: 240px; overflow-y: auto; padding-left: 4px; padding-right:4px">
        <table style="width: 100%; border-spacing: 0;">
          ${tooltipContent}
        </table>
      </div>
    </div>`;
  };

  const handleDisplayedDataTypeChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ): void => {
    const newDisplayType = event.target.value as DisplayedDataType;
    setDisplayedDataType(event.target.value as DisplayedDataType);
    const currentOption: any = chartInstance?.getOption();
    if (event.target.value === DisplayedDataType.LOTS) {
      currentOption!.dataset[0].source = stockData.ownershipData.lots;
    } else {
      currentOption!.dataset[0].source = stockData.ownershipData.rate;
    }
    currentOption.tooltip[0].formatter = (params: any) =>
      generateTooltipContent(params, newDisplayType);
    chartInstance?.setOption(currentOption);
  };

  const handleLegendSelectChanged = (params: any): void => {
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

  const handleListItemClick = (value: any) => {
    const currentOption: any = chartInstance?.getOption();
    const statuses = currentOption?.legend[0].selected;
    statuses[value] = !statuses[value];
    chartInstance?.dispatchAction({
      type: "legendToggleSelect",
      name: value,
    });
  };

  const toggleDisplayRelatedParty = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setDisplayRelated(event.target.checked);
    const displayRelatedParty = event.target.checked;
    const currentOption: any = chartInstance?.getOption();

    switch (displayedDataType) {
      case DisplayedDataType.LOTS:
        if (displayRelatedParty) {
          currentOption.dataset[0].source =
            stockData.ownershipData.withRelatedPartyLots;
        } else {
          currentOption.dataset[0].source = stockData.ownershipData.lots;
        }
        break;
      case DisplayedDataType.RATE:
        if (displayRelatedParty) {
          currentOption.dataset[0].source =
            stockData.ownershipData.withRelatedPartyRate;
        } else {
          currentOption.dataset[0].source = stockData.ownershipData.rate;
        }
        break;
    }

    chartInstance?.setOption(currentOption);
  };

  const toggleSelectAll = (status: boolean) => {
    const currentOption: any = chartInstance?.getOption();
    const statuses = currentOption?.legend[0].selected;
    Object.keys(statuses).forEach((holder: string) => {
      statuses[holder] = status;
    });
    chartInstance?.setOption(currentOption);
    if (status) {
      setCheckedHolders(Array.from(uniqueHolderNames));
    } else {
      setCheckedHolders([]);
    }
    setAnchorEl(null);
  };

  const setDefaultSelectedHolders = (data: { [key: string]: any }): void => {
    const defaultSelectedHolders = getDefaultSelectedHolders(data);
    setCheckedHolders(defaultSelectedHolders);
  };

  const getDefaultSelectedHoldersStatus = (
    uniqueHolders: Set<string>
  ): {
    [key: string]: boolean;
  } => {
    const defaultSelectedHolders: {
      [key: string]: boolean;
    } = {};
    uniqueHolders.forEach((holder: string) => {
      defaultSelectedHolders[holder] =
        stockData.latestHolderData.hasOwnProperty(holder);
    });
    return defaultSelectedHolders;
  };

  const resetSelectedHolders = (): void => {
    const currentOption = chartInstance?.getOption();
    setDefaultSelectedHolders(stockData.latestHolderData);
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

  // 拿圖表資料
  const getStockOwnership = async (symbol: string): Promise<void> => {
    try {
      setIsLoadingChartData(true);
      const data = await getInsidersOwnership(symbol);
      const convertedData = convertInsiderOwnership(
        data.data.holderData
      ) as any;
      // 儲存表格資料
      setTableData(convertToTableData(data.data.holderData));
      // console.log();
      setMonths(getAllMonths(data));
      const latestData = convertedData.lots[convertedData.lots.length - 1];
      // 圖表資料
      setStockData({
        ownershipData: convertedData,
        latestHolderData: latestData,
        stockInfo: {
          name: data.data.stockName,
          symbol: data.data.symbol,
        },
      });
      // 預設選取最新一個月的董監持股
      setDefaultSelectedHolders(latestData);
    } catch (error: any) {
      console.log(error);
    } finally {
      setIsLoadingChartData(false);
    }
  };

  const selectMonth = (selectedMonth: string): void => {
    setSelectedMonth(selectedMonth);
    setCurrentTableData(tableData[selectedMonth]);
  };

  useEffect(() => {
    if (!params.slug) return;
    getStockOwnership(params.slug as string);
  }, [params.slug]);

  useEffect(() => {
    setShowListOnSmall(false);
    chartInstance?.resize();
  }, [isAboveMd]);

  useEffect(() => {
    if (!chartRef.current || !params.slug) return;
    const chart = echarts.init(chartRef.current);
    setChartInstance(chart);
    const handleResize = () => {
      chart.resize();
    };
    window.addEventListener("resize", handleResize);
    if (!!stockData.ownershipData || !chartInstance || isLoadingChartData) {
      return;
    }
    return () => {
      chartInstance.off("legendselectchanged", handleLegendSelectChanged);
      chartInstance.clear();
      window.removeEventListener("resize", handleResize);
      chart.dispose(); // Clean up chart instance
    };
  }, [stockData.ownershipData]); // 只在組件掛載時執行一次

  useEffect(() => {
    if (!chartInstance || !stockData.ownershipData || isLoadingChartData)
      return;
    if (!isLoadingChartData && stockData.ownershipData) {
      if (chartRef.current && !chartInstance) {
        const myChart = echarts.init(chartRef.current);
        window.addEventListener("resize", () => {
          myChart.resize();
        });
        setChartInstance(myChart);
      }
    }
    const uniqueHolders = new Set<string>();
    for (let i = stockData.ownershipData.lots.length - 1; i >= 0; i--) {
      Object.keys(stockData.ownershipData.lots[i])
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
        source: stockData.ownershipData.lots,
      },
      color: lineChartColors,
      emphasis: {
        focus: "series",
      },
      tooltip: {
        confine: true,
        show: true,
        enterable: true,
        appendTo: document.querySelector("chartContainer"),
        trigger: "axis",
        position: "inside",
        backgroundColor: theme.palette.background.paper,
        textStyle: {
          color: theme.palette.text.primary,
          fontWeight: 300,
        },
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
        bottom: "6%",
        top: "6%",
        containLabel: true,
      },
      xAxis: {
        type: "category",
        boundaryGap: false,
        axisLabel: {
          color: theme.palette.text.disabled,
          verticalAlign: "top",
          margin: 24,
        },
        axisPointer: {
          snap: true,
          lineStyle: {
            color: "#7581BD",
            width: 1,
          },
        },
      },
      yAxis: {
        type: "value",
        axisLabel: {
          margin: 16,
          color: theme.palette.text.secondary,
        },
      },
      series: series,
    };
    if (!isLoadingChartData) {
      chartInstance?.setOption(option);
    }
    chartInstance?.on("legendselectchanged", handleLegendSelectChanged);
    const colors = chartInstance?.getOption().color as string[];
    // console.log(colors);
    setLegendColors(colors);

    return () => {
      chartInstance?.clear();
    };
  }, [chartInstance, stockData.ownershipData, isLoadingChartData]);

  return (
    <>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 2,
        }}
      >
        <Box
          sx={{
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            flexGrow: 1,
            flexDirection: {
              md: "row",
              xs: "column",
            },
            alignItems: {
              xs: "flex-start",
              md: "center",
            },
            marginTop: {
              xs: 2,
              md: 1,
            },
            gap: {
              xs: 1,
            },
          }}
        >
          <Typography
            sx={{
              fontSize: "1.25rem",
              fontWeight: "bold",
              color: theme.palette.primary.main,
              marginBottom: 0,
            }}
            variant="h1"
            gutterBottom
          >
            {stockData.stockInfo.name} ({stockData.stockInfo.symbol})
          </Typography>
          <Box
            sx={{
              display: "flex",
              gap: 2,
              alignItems: "center",
              justifyContent: "space-between",
              width: {
                xs: "100%",
                md: "auto",
              },
            }}
          >
            <DisplayTypeRadio
              displayedDataType={displayedDataType}
              isLoadingChartData={isLoadingChartData}
              handleDisplayedDataTypeChange={handleDisplayedDataTypeChange}
            />

            <FormGroup
              sx={{
                flexGrow: 1,
              }}
            >
              <FormControlLabel
                control={<InsetSwitch onChange={toggleDisplayRelatedParty} />}
                label="包含關係人"
                labelPlacement={isSmallScreen ? "top" : "end"}
              />
            </FormGroup>
            {!isAboveMd && !isLoadingChartData && (
              <IconButton onClick={toggleDirectorListDisplay} size="small">
                <Menu fontSize="inherit" />
              </IconButton>
            )}
          </Box>
        </Box>
        <Box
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
                sx={{
                  width: "100%",
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  color: theme.palette.primary.main,
                }}
              />
            </Box>
          ) : (
            <Box
              sx={{
                display: "flex",
                gap: 2,
                width: "100%",
                height: "100%",
              }}
            >
              <Card
                id="chartContainer"
                sx={{
                  display: "flex",
                  borderRadius: 4,
                  flexGrow: 1,
                  flexBasis: "100%", // 小尺寸時全寬
                  boxShadow: theme.shadows[1],
                  [theme.breakpoints.up("md")]: {
                    flexBasis: "auto", // 大尺寸時與 DirectorList 共享
                  },
                  position: "relative",
                }}
              >
                <Box
                  component="div"
                  id="chart"
                  width="100% !important"
                  height="100%"
                  ref={chartRef}
                  sx={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    bottom: 0,
                    right: 0,
                    paddingY: 2,
                    flexGrow: 1,
                  }}
                />
              </Card>
              {isAboveMd ? (
                <DirectorList
                  listStatus={listStatus}
                  toggleSelectAll={toggleSelectAll}
                  handleListItemClick={handleListItemClick}
                  resetSelectedHolders={resetSelectedHolders}
                  uniqueHolderNames={uniqueHolderNames}
                  checkedHolders={checkedHolders}
                  legendColors={legendColors}
                />
              ) : (
                <Collapse
                  in={showListOnSmall}
                  unmountOnExit
                  mountOnEnter
                  sx={{
                    position: "absolute",
                    right: 0,
                    top: 0,
                    zIndex: 1,
                  }}
                >
                  <DirectorList
                    listStatus={listStatus}
                    toggleSelectAll={toggleSelectAll}
                    handleListItemClick={handleListItemClick}
                    resetSelectedHolders={resetSelectedHolders}
                    uniqueHolderNames={uniqueHolderNames}
                    checkedHolders={checkedHolders}
                    legendColors={legendColors}
                  />
                </Collapse>
              )}
            </Box>
          )}
        </Box>
        <Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography
              sx={{
                fontSize: "1.25rem",
                fontWeight: "bold",
                color: theme.palette.primary.main,
              }}
            >
              {selectedMonth}
            </Typography>
            <MonthPicker
              months={months}
              label={"選擇月份"}
              defaultValue={selectedMonth}
              onSelect={selectMonth}
            />
          </Box>
          <DirectorTable
            holderData={currentTableData as MonthlyDirectorData[]}
            height={450}
          />
        </Box>
        <FieldDefinition />
      </Box>
    </>
  );
}
