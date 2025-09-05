import { useState, useRef, useMemo, useEffect, use } from "react";
import useMediaQuery from "@mui/material/useMediaQuery";
import DirectorListWithModal from "@/components/holdings/DirectorList";
import { DirectorTable } from "@/components/holdings/DirectorTable";
import DisplayTypeRadio from "@/components/holdings/DisplayTypeRadio";
import InsetSwitch from "@/components/global/InsetSwitch";
import * as echarts from "echarts";
import { numberWithCommas } from "@/utils/gloabl/utils";
import lineChartColors from "@/echarts/lineChartColors.json";

import {
  DisplayedDataType,
  ChartModuleType,
} from "@/enums/DirectorChart/directorChart";
import type {
  MonthlyDirectorData,
  Month,
  APIResponse,
  HolderData,
  HoldingData,
  DirectorHolding,
  HolderDataWithDate,
  DirectorTableHeaders,
  ChartModuleData,
} from "@/types/DirectorHoldings";

import type {
  EChartsTooltipParam,
  UpdateAxisPointerParams,
} from "@/types/echarts/echarts";
import {
  type ChartOption,
  type LegendSelectChangedParams,
  type EChartsOptionInstance,
} from "@/types/echarts/option";
import { Typography, Card, Box, IconButton } from "@mui/material";
import { FilterList } from "@mui/icons-material";

import {
  getDefaultSelectedHolders,
  convertToChartData,
  convertToTableData,
  getAllMonths,
  convertToHoldingChartData,
  convertDirectorNameHoldingToTable,
} from "@/services/holdings/holders";

import { useTheme } from "@/hooks/global/useTheme";

interface LineChartProps {
  rawData: APIResponse<HolderData | DirectorHolding> | null;
  type: ChartModuleType;
}

const LineChart = (props: LineChartProps) => {
  /**
   * TODO:
   * 把 chart 初始化邏輯寫成 custom hook?
   */

  /**
   * https://echarts.apache.org/zh/option.html#tooltip.triggerOn
   */
  const { rawData, type } = props;
  // 創建預設的空數據結構
  const [moduleData, setModuleData] = useState<ChartModuleData>(() => null);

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
      : convertDirectorNameHoldingToTable(data as HoldingData[]);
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
  }, [rawData, type]);
  const { theme } = useTheme();
  const chartRef = useRef<HTMLDivElement | null>(null);
  const isAboveLg = useMediaQuery(theme.breakpoints.up("lg"));
  const [chartInstance, setChartInstance] = useState<echarts.ECharts | null>(
    null
  );
  const [legendColors, setLegendColors] = useState<string[]>([]);
  const [displayedDataType, setDisplayedDataType] = useState<DisplayedDataType>(
    DisplayedDataType.LOTS
  );
  const [displayRelatedParty, setDisplayRelatedParty] =
    useState<boolean>(false);
  const [months, setMonths] = useState<Month[]>([]);
  const [uniqueHolderNames, setUniqueHolderNames] = useState<Set<string>>(
    () => new Set<string>()
  );
  const [checkedHolders, setCheckedHolders] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const openModal = () => setModalOpen(true);
  const closeModal = () => setModalOpen(false);

  const [tableData, setTableData] = useState<{
    [key: string]: MonthlyDirectorData[];
  }>({});
  const [currentTableData, setCurrentTableData] = useState<
    MonthlyDirectorData[] | null
  >(null);
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    return moduleData?.latestHolderData.date as string;
  });

  const isDarkMode = useMemo(() => {
    return theme.palette.mode === "dark";
  }, [theme.palette.mode]);
  const resizeObserver = useRef<ResizeObserver | null>(null);

  const toggleSelectAll = (status: boolean) => {
    const currentOption =
      chartInstance?.getOption() as Partial<EChartsOptionInstance>;
    const statuses = currentOption?.legend?.[0]?.selected;
    if (statuses) {
      Object.keys(statuses).forEach((holder: string) => {
        statuses[holder] = status;
      });
    }
    chartInstance?.setOption(currentOption);
    if (status) {
      setCheckedHolders(Array.from(uniqueHolderNames));
    } else {
      setCheckedHolders([]);
    }
    setAnchorEl(null);
  };

  const handleListItemClick = (value: string): void => {
    const currentOption =
      chartInstance?.getOption() as Partial<EChartsOptionInstance>;
    const statuses = currentOption?.legend?.[0]?.selected;
    if (statuses) {
      statuses[value] = !statuses[value];
    }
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
        moduleData?.latestHolderData?.hasOwnProperty(holder) ?? false;
    });
    return defaultSelectedHolders;
  };

  const setDefaultSelectedHolders = (data: {
    [key: string]: string | number;
  }): void => {
    const defaultSelectedHolders = getDefaultSelectedHolders(
      data as { [key: string]: number }
    );
    setCheckedHolders(defaultSelectedHolders);
  };

  const resetSelectedHolders = (): void => {
    if (!moduleData?.latestHolderData) return;
    const currentOption = chartInstance?.getOption();
    setDefaultSelectedHolders(moduleData.latestHolderData);
    const defaultLegendStatus =
      getDefaultSelectedHoldersStatus(uniqueHolderNames);
    const updatedOption = {
      ...currentOption,
      legend: {
        ...(currentOption?.legend as object),
        selected: defaultLegendStatus,
      },
    };
    chartInstance?.setOption(updatedOption as unknown as any);
    setAnchorEl(null);
  };

  const listStatus = useMemo<string>(() => {
    if (!moduleData?.latestHolderData) return "無資料";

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
  }, [checkedHolders, moduleData, uniqueHolderNames]);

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
    return (
      params: EChartsTooltipParam[],
      displayType: DisplayedDataType
    ): string => {
      const month = params[0].axisValueLabel;
      const currentMonthDataset = params[0].data;

      const paramsSortedByValue = [...params].sort(
        (a: EChartsTooltipParam, b: EChartsTooltipParam) => {
          const aValue = currentMonthDataset[a.seriesName] || 0;
          const bValue = currentMonthDataset[b.seriesName] || 0;
          return bValue - aValue;
        }
      );

      const tooltipContent = paramsSortedByValue
        .map((param: EChartsTooltipParam) => {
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
    <div style="min-width: 200px; max-height: 280px; overflow-y: auto">
      <div style="margin-bottom: 4px; font-weight: 700; color: ${
        isDarkMode ? theme.palette.text.primary : theme.palette.text.disabled
      }">${month}</div>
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
    const currentOption =
      chartInstance.getOption() as Partial<EChartsOptionInstance>;

    // 更新軸標籤顏色
    if (currentOption.xAxis?.[0]?.axisLabel) {
      currentOption.xAxis[0].axisLabel.color = theme.palette.text.disabled;
    }
    if (currentOption.yAxis?.[0]?.axisLabel) {
      currentOption.yAxis[0].axisLabel.color = theme.palette.text.secondary;
    }

    // 更新整個 tooltip 配置
    if (currentOption.tooltip?.[0]) {
      const updatedTooltip = {
        ...currentOption.tooltip[0],
        backgroundColor: isDarkMode
          ? "#37393d"
          : theme.palette.background.paper,
        triggerOn: isAboveLg ? "mousemove" : "click", // 根據螢幕尺寸設定觸發方式
        textStyle: {
          color: theme.palette.text.secondary,
        },
        formatter: (params: EChartsTooltipParam[]) =>
          generateTooltipContent(params, displayedDataType),
      };
      currentOption.tooltip[0] = updatedTooltip as any;
    }

    chartInstance.setOption(currentOption);
    // generateTooltipContent
  }, [theme.palette.mode]);

  const handleDisplayedDataTypeChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ): void => {
    if (!moduleData?.ownershipData) return;

    const newDisplayType = event.target.value as DisplayedDataType;
    setDisplayedDataType(newDisplayType as DisplayedDataType);
    const currentOption =
      chartInstance?.getOption() as Partial<EChartsOptionInstance>;

    if (currentOption?.dataset?.[0]) {
      switch (newDisplayType) {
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
    }
    chartInstance?.setOption(currentOption);
  };

  const toggleDisplayRelatedParty = (
    event: React.ChangeEvent<HTMLInputElement>
  ): void => {
    if (!moduleData?.ownershipData) return;
    const displayRelatedParty = event.target.checked;
    setDisplayRelatedParty(displayRelatedParty);
    const currentOption =
      chartInstance?.getOption() as Partial<EChartsOptionInstance>;

    if (currentOption?.dataset?.[0]) {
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
    }
    chartInstance?.setOption(currentOption);
  };

  const handleLegendSelectChanged = (
    params: LegendSelectChangedParams
  ): void => {
    const legendParams = params;
    const toggledLegend: string = legendParams.name;
    const status: boolean = legendParams.selected[toggledLegend];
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
    if (!chartRef?.current || !chartInstance || !moduleData?.latestHolderData)
      return;
    const latestDate = moduleData.latestHolderData.date;
    setSelectedMonth(latestDate.toString());
    setCurrentTableData(tableData[latestDate]);
  }, [chartInstance]);

  useEffect(() => {
    chartInstance?.resize();

    // 更新 tooltip 觸發方式
    if (chartInstance) {
      const currentOption =
        chartInstance.getOption() as Partial<EChartsOptionInstance>;
      if (currentOption.tooltip?.[0]) {
        const updatedTooltip = {
          ...currentOption.tooltip[0],
          triggerOn: isAboveLg ? "mousemove" : "click",
        };
        currentOption.tooltip[0] = updatedTooltip as any;
        chartInstance.setOption(currentOption);
      }
    }
  }, [isAboveLg]);

  useEffect(() => {
    if (!chartRef.current || !rawData) return;
    const chart = echarts.init(chartRef.current);
    setChartInstance(chart);
    const handleResize = () => {
      chart.resize();
    };
    window.addEventListener("resize", handleResize);
    if (!!moduleData?.ownershipData || !chartInstance) {
      return;
    }
    return () => {
      chartInstance.off("legendselectchanged", handleLegendSelectChanged);
      chartInstance.clear();
      window.removeEventListener("resize", handleResize);
      chart.dispose(); // Clean up chart instance
    };
  }, [moduleData?.ownershipData]); // 只在組件掛載時執行一次

  useEffect(() => {
    if (!chartInstance || !moduleData?.ownershipData) return;
    if (moduleData.ownershipData) {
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
      type: "line" as const,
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
        extraCssText: `box-shadow: ${theme.shadows[1]}`,
        borderWidth: 0,
        confine: true,
        show: true,
        enterable: true,
        appendTo:
          (document.querySelector("chartContainer") as HTMLElement) ||
          undefined,
        trigger: "axis",
        triggerOn: isAboveLg ? "mousemove" : "click", // 桌面版使用 hover，移動版使用點擊
        position: "inside",
        backgroundColor: isDarkMode
          ? "#37393d"
          : theme.palette.background.paper,
        textStyle: {
          color: theme.palette.text.secondary,
          fontWeight: 300,
        },
        borderRadius: 8,
        formatter: (
          params: EChartsTooltipParam[],
          displayedDataType: DisplayedDataType
        ) => generateTooltipContent(params, displayedDataType),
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
    } as ChartOption;
    chartInstance?.setOption(option);
    chartInstance?.on("legendselectchanged", (...args: unknown[]) => {
      handleLegendSelectChanged(args[0] as LegendSelectChangedParams);
    });
    chartInstance?.on("updateAxisPointer", (...args: unknown[]) => {
      const event = args[0] as UpdateAxisPointerParams;
      if (event.dataIndex === undefined || event.dataIndex === null) return;

      // 索引轉換邏輯：
      // ECharts: dataIndex 0 = 最舊, dataIndex (length-1) = 最新
      // months: 索引 0 = 最新, 索引 (length-1) = 最舊
      const targetIndex = months.length - 1 - event.dataIndex;

      // 驗證索引範圍
      if (targetIndex < 0 || targetIndex >= months.length) return;

      const targetMonth = months[targetIndex]?.value;

      if (!targetMonth) return;

      const data = tableData[targetMonth];

      if (data) {
        setCurrentTableData(data);
        setSelectedMonth(targetMonth);
      }
    });

    const colors = chartInstance?.getOption().color as string[];
    setLegendColors(colors);

    return () => {
      chartInstance?.clear();
    };
  }, [chartInstance, moduleData?.ownershipData]);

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
          { text: "股名", key: "stockName" },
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
            ? moduleData && "stockInfo" in moduleData && moduleData.stockInfo
              ? `${moduleData.stockInfo.name} (${moduleData.stockInfo.symbol})`
              : "載入中..."
            : moduleData && "directorData" in moduleData
            ? `${moduleData.directorData?.name || ""}`
            : "載入中..."}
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
            handleDisplayedDataTypeChange={handleDisplayedDataTypeChange}
          />
          <InsetSwitch label="包含關係人" onClick={toggleDisplayRelatedParty} />
          {!isAboveLg && (
            <IconButton onClick={openModal}>
              <FilterList />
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
              background: theme.palette.background.paper,
              border: isDarkMode ? "1px solid #5b5c5d" : null,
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
          <DirectorListWithModal
            listStatus={listStatus}
            toggleSelectAll={toggleSelectAll}
            handleListItemClick={handleListItemClick}
            resetSelectedHolders={resetSelectedHolders}
            uniqueHolderNames={uniqueHolderNames}
            checkedHolders={checkedHolders}
            legendColors={legendColors}
            modalOpen={modalOpen}
            onModalClose={closeModal}
          />
        </Box>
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
