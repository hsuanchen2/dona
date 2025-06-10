import { useState, useRef, useMemo, useEffect } from "react";
import useMediaQuery from "@mui/material/useMediaQuery";
import DirectorList from "@/components/directors/DirectorList";
import { DirectorTable } from "@/components/directors/DirectorTable";
import DisplayTypeRadio from "@/components/directors/DisplayTypeRadio";
import InsetSwitch from "@/components/global/InsetSwitch";
import * as echarts from "echarts";
import { BorderAllRounded, Menu } from "@mui/icons-material";
import { numberWithCommas } from "@/utils/utils";
import lineChartColors from "@/vendors/echarts/lineChartColors.json";
import {
  DisplayedDataType,
  MonthlyDirectorData,
  Month,
  StockData,
  APIResponse,
  HolderData,
  ChartModuleType,
  HoldingData,
  DirectorHolding,
  HolderDataWithDate,
  DirectorTableHeaders,
} from "@/types/DirectorHoldings";
import {
  Typography,
  Card,
  Box,
  CircularProgress,
  Collapse,
  IconButton,
} from "@mui/material";

import {
  getDefaultSelectedHolders,
  convertToChartData,
  convertToTableData,
  getAllMonths,
  convertToHoldingChartData,
  convertDirectorNameHoldingToTable,
} from "@/services/holders";

import { useTheme } from "@/hooks/useTheme";

interface LineChartProps {
  isLoadingChartData: boolean;
  rawData: APIResponse<HolderData | DirectorHolding> | null;
  type: ChartModuleType;
}

const LineChart = (props: LineChartProps) => {
  /**
   * TODO:
   * 把 chart 初始化邏輯寫成 custom hook?
   */
  const { isLoadingChartData, rawData, type } = props;
  const [moduleData, setModuleData] = useState<any>({
    ownershipData: null,
    latestHolderData: { date: "" },
    stockInfo: { name: "", symbol: "" },
  });

  useEffect(() => {
    if (!rawData) return;
    const isHolderType = type === ChartModuleType.Holder;
    const data = isHolderType
      ? (rawData.data as HolderData)?.holderData
      : (rawData.data as DirectorHolding)?.holdingData;
    const convertedData = isHolderType
      ? convertToChartData(data as HolderDataWithDate[])
      : convertToHoldingChartData(data as HoldingData[]);
    const tableData = isHolderType
      ? convertToTableData(data as HolderDataWithDate[])
      : convertDirectorNameHoldingToTable(data);
    const months = getAllMonths(rawData);
    const latestData = convertedData.lots[convertedData.lots.length - 1];

    setModuleData(
      isHolderType
        ? {
            ownershipData: convertedData,
            latestHolderData: latestData,
            stockInfo: {
              name: (rawData.data as HolderData).stockName,
              symbol: (rawData.data as HolderData).symbol,
            },
          }
        : {
            ownershipData: convertedData,
            latestHolderData: latestData,
            directorData: {
              name: rawData.data.name,
            },
          }
    );
    setTableData(tableData);
    setMonths(months);
    setDefaultSelectedHolders(latestData);
  }, [rawData]);
  const { theme } = useTheme();
  const chartRef = useRef<HTMLDivElement | null>(null);
  const isAboveMd = useMediaQuery(theme.breakpoints.up("md"));
  const [chartInstance, setChartInstance] = useState<echarts.ECharts | null>(
    null
  );
  const [legendColors, setLegendColors] = useState<string[]>([]);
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
  const resizeObserver = useRef<ResizeObserver | null>(null);

  const toggleDirectorListDisplay = (): void => {
    setShowListOnSmall((prev: boolean) => !prev);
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

  const handleListItemClick = (value: string): void => {
    const currentOption: any = chartInstance?.getOption();
    const statuses = currentOption?.legend[0].selected;
    statuses[value] = !statuses[value];
    chartInstance?.dispatchAction({
      type: "legendToggleSelect",
      name: value,
    });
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
        moduleData.latestHolderData.hasOwnProperty(holder);
    });
    return defaultSelectedHolders;
  };

  const setDefaultSelectedHolders = (data: { [key: string]: any }): void => {
    const defaultSelectedHolders = getDefaultSelectedHolders(data);
    setCheckedHolders(defaultSelectedHolders);
  };

  const resetSelectedHolders = (): void => {
    const currentOption = chartInstance?.getOption();
    setDefaultSelectedHolders(moduleData.latestHolderData);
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

  const listStatus = useMemo<string>(() => {
    const latestHolderKeys = Object.keys(moduleData.latestHolderData).filter(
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

  const selectMonth = (selectedMonth: string): void => {
    setSelectedMonth(selectedMonth);
    setCurrentTableData(tableData[selectedMonth]);
  };

  const formatValue = useMemo(
    () =>
      (value: number, displayType: DisplayedDataType): string => {
        if (displayType === DisplayedDataType.RATE) {
          return `${numberWithCommas(value)}%`;
        }
        return numberWithCommas(value);
      },
    []
  );
  /**
   * https://github.com/apache/echarts/issues/20335
   * charts 客戶端會報錯
   */
  const generateTooltipContent = useMemo(() => {
    return (params: any, displayType: DisplayedDataType): string => {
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
        <td style="text-align: right" color: ${
          theme.palette.text.secondary
        }>${formatValue(value, displayType)}</td>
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
  }, [theme.palette.mode]);

  // 在 theme 改變時更新整個 tooltip 配置
  useEffect(() => {
    if (!chartInstance) return;
    const currentOption: any = chartInstance.getOption();

    // 更新軸標籤顏色
    currentOption.xAxis[0].axisLabel.color = theme.palette.text.secondary;
    currentOption.yAxis[0].axisLabel.color = theme.palette.text.secondary;

    // 更新整個 tooltip 配置
    currentOption.tooltip[0] = {
      ...currentOption.tooltip[0],
      backgroundColor: theme.palette.background.paper,
      textStyle: {
        color: theme.palette.text.secondary,
      },
      formatter: (params: any) =>
        generateTooltipContent(params, displayedDataType),
    };

    chartInstance.setOption(currentOption);
  }, [theme.palette.mode, generateTooltipContent]);

  const handleDisplayedDataTypeChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ): void => {
    const newDisplayType = event.target.value as DisplayedDataType;
    setDisplayedDataType(event.target.value as DisplayedDataType);
    const currentOption: any = chartInstance?.getOption();
    if (event.target.value === DisplayedDataType.LOTS) {
      currentOption!.dataset[0].source = moduleData.ownershipData?.lots;
    } else {
      currentOption!.dataset[0].source = moduleData.ownershipData?.rate;
    }
    currentOption.tooltip[0].formatter = (params: any) =>
      generateTooltipContent(params, newDisplayType);
    chartInstance?.setOption(currentOption);
  };

  const toggleDisplayRelatedParty = (
    event: React.ChangeEvent<HTMLInputElement>
  ): void => {
    setDisplayRelated(event.target.checked);
    const displayRelatedParty = event.target.checked;
    const currentOption: any = chartInstance?.getOption();

    switch (displayedDataType) {
      case DisplayedDataType.LOTS:
        if (displayRelatedParty) {
          currentOption.dataset[0].source =
            moduleData.ownershipData?.withRelatedPartyLots;
        } else {
          currentOption.dataset[0].source = moduleData.ownershipData?.lots;
        }
        break;
      case DisplayedDataType.RATE:
        if (displayRelatedParty) {
          currentOption.dataset[0].source =
            moduleData.ownershipData?.withRelatedPartyRate;
        } else {
          currentOption.dataset[0].source = moduleData.ownershipData?.rate;
        }
        break;
    }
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
    const latestDate = moduleData.latestHolderData.date;
    setSelectedMonth(latestDate.toString());
    setCurrentTableData(tableData[latestDate]);
  }, [chartInstance]);

  useEffect(() => {
    if (!chartInstance) return;
    const currentChartOption: any = chartInstance.getOption();

    currentChartOption.xAxis[0].axisLabel.color = theme.palette.text.secondary;
    currentChartOption.yAxis[0].axisLabel.color = theme.palette.text.secondary;
    currentChartOption.tooltip[0].backgroundColor =
      theme.palette.background.paper;
    chartInstance.setOption(currentChartOption);
  }, [theme.palette.mode]);

  useEffect(() => {
    setShowListOnSmall(false);
    chartInstance?.resize();
  }, [isAboveMd]);

  useEffect(() => {
    if (!chartRef.current || !rawData) return;
    const chart = echarts.init(chartRef.current);
    setChartInstance(chart);
    const handleResize = () => {
      chart.resize();
    };
    window.addEventListener("resize", handleResize);
    if (!!moduleData.ownershipData || !chartInstance || isLoadingChartData) {
      return;
    }
    return () => {
      chartInstance.off("legendselectchanged", handleLegendSelectChanged);
      chartInstance.clear();
      window.removeEventListener("resize", handleResize);
      chart.dispose(); // Clean up chart instance
    };
  }, [moduleData.ownershipData]); // 只在組件掛載時執行一次

  useEffect(() => {
    if (!chartInstance || !moduleData.ownershipData || isLoadingChartData)
      return;
    if (!isLoadingChartData && moduleData.ownershipData) {
      if (chartRef.current && !chartInstance) {
        const myChart = echarts.init(chartRef.current);
        window.addEventListener("resize", () => {
          myChart.resize();
        });
        setChartInstance(myChart);
      }
    }
    const uniqueHolders = new Set<string>();
    for (let i = moduleData.ownershipData.lots.length - 1; i >= 0; i--) {
      Object.keys(moduleData.ownershipData.lots[i])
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
        source: moduleData.ownershipData.lots,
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
          color: theme.palette.text.secondary,
          fontWeight: 300,
        },
        borderRadius: 8,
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
    setLegendColors(colors);

    return () => {
      chartInstance?.clear();
    };
  }, [chartInstance, moduleData.ownershipData, isLoadingChartData]);

  // TODO 定義型別
  const tableHeaders: Array<DirectorTableHeaders> = useMemo(() => {
    return type === ChartModuleType.Holder
      ? [
          { text: "姓名", key: "name" },
          { text: "職位", key: "titles" },
          { text: "目前持股", key: "lots" },
          { text: "選任時持股", key: "onboardLots" },
          { text: "持股比例", key: "rate" },
          { text: "設質張數", key: "pledgeLots" },
          { text: "包含關係人持股張數", key: "withRelatedPartyLots" },
          { text: "包含關係人持股比例", key: "withRelatedPartyRate" },
          { text: "包含關係人設質張數", key: "withRelatedPartyPledgeLots" },
        ]
      : [
          { text: "公司名稱", key: "name" },
          { text: "職位", key: "titles" },
          { text: "目前持股", key: "lots" },
          { text: "持股比例", key: "rate" },
          { text: "包含關係人持股張數", key: "withRelatedPartyLots" },
          { text: "包含關係人持股比例", key: "withRelatedPartyRate" },
        ];
  }, [type]);

  return (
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
          minHeight: "36px",
          flexDirection: {
            md: "row",
            xs: "column",
          },
          alignItems: {
            xs: "flex-start",
            md: "center",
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
          {type === ChartModuleType.Holder
            ? `${moduleData.stockInfo.name} (${moduleData.stockInfo.symbol})`
            : `${moduleData.directorData?.name || ""}`}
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
          <InsetSwitch label="包含關係人" onClick={toggleDisplayRelatedParty} />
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
      <DirectorTable
        holderData={currentTableData as MonthlyDirectorData[]}
        height={500}
        selectedMonth={selectedMonth}
        months={months}
        selectMonth={selectMonth}
        headers={tableHeaders}
      />
    </Box>
  );
};

export default LineChart;
