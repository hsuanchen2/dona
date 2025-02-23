"use client";
import DirectorList from "@/components/directors/DirectorList";
import DisplayTypeRadio from "@/components/directors/DisplayTypeRadio";
import SearchInput from "@/components/directors/SearchInput";
import { numberWithCommas, getDefaultSelectedHolders } from "@/utils/utils";
import {
  Grid2 as Grid,
  Typography,
  Card,
  Box,
  CircularProgress,
} from "@mui/material";
import { useState, useEffect, useMemo, useCallback } from "react";
import { DisplayedDataType } from "@/types/directorHoldings";
import { debounce } from "@mui/material/utils";
import { searchStockHolders, getInsidersOwnership } from "@/services/holders";
import * as echarts from "echarts";
import { useTheme } from "@mui/material/styles";
import { convertInsiderOwnership } from "@/utils/utils";
import { useParams, useRouter } from "next/navigation";
import type { StockOption, StockData } from "@/types/searchMenu";
// hydration issues with the way mui components imported
// https://github.com/mui/material-ui/issues/43517
export default function ShareHolders() {
  const params = useParams();
  const theme = useTheme();
  const initialSlug = params.slug as string;
  const router = useRouter();
  const [inputValue, setInputValue] = useState<string>("");
  const [legendColors, setLegendColors] = useState<string[]>([]);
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
  const [uniqueHolderNames, setUniqueHolderNames] = useState<any>([]);
  const [checkedHolders, setCheckedHolders] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [stockData, setStockData] = useState<StockData>({
    ownershipData: null,
    latestHolderData: {},
    stockInfo: { name: "", symbol: "" },
  });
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

  const handleSearchResultClick = (
    event: React.SyntheticEvent<Element, Event>,
    newInputValue: string
  ) => {
    setInputValue(newInputValue);
  };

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
      currentOption!.dataset[0].source = stockData.ownershipData.lots;
    } else {
      currentOption!.dataset[0].source = stockData.ownershipData.rate;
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

  const handleListItemClick = (value: any) => {
    const currentOption: any = chartInstance?.getOption();
    const statuses = currentOption?.legend[0].selected;
    statuses[value] = !statuses[value];
    chartInstance?.dispatchAction({
      type: "legendToggleSelect",
      name: value,
    });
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
    // maybe can cache this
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
      const latestData = convertedData.lots[convertedData.lots.length - 1];
      setStockData({
        ownershipData: convertedData,
        latestHolderData: latestData,
        stockInfo: {
          name: data.data.stockName,
          symbol: data.data.symbol,
        },
      });
      setDefaultSelectedHolders(latestData);
    } catch (error: any) {
      console.log(error);
    } finally {
      setIsLoadingChartData(false);
    }
  };

  const handleListClick = (
    event: React.SyntheticEvent<Element, Event>,
    value: StockOption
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
    if (!isLoadingChartData && stockData.ownershipData) {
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
  }, [isLoadingChartData, stockData.ownershipData]);

  useEffect(() => {
    // 在掛載之前清除舊的圖表, 避免重複渲染
    // if (chartInstance || stockOwnershipData) {
    //   chartInstance?.clear();
    // }

    if (!chartInstance || !stockData.ownershipData || isLoadingChartData)
      return;
    if (!isLoadingChartData && stockData.ownershipData) {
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
  }, [chartInstance, stockData.ownershipData, isLoadingChartData]);

  const fetchSearchResultList = async (keyword: string): Promise<void> => {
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

  const debouncedFetchSearchResultList = useCallback(
    debounce((keyword: string) => fetchSearchResultList(keyword), 200),
    []
  );

  useEffect(() => {
    if (inputValue) {
      debouncedFetchSearchResultList(inputValue);
    } else {
      setOptions([]);
      debouncedFetchSearchResultList.clear();
    }
  }, [inputValue]);

  return (
    <>
      <SearchInput
        options={options}
        isFetchingSearchResult={isFetchingSearchResult}
        handleListClick={handleListClick}
        handleSearchResultClick={handleSearchResultClick}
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
            {stockData.stockInfo.name} ({stockData.stockInfo.symbol})
          </Typography>
          <DisplayTypeRadio
            displayedDataType={displayedDataType}
            handleDisplayedDataTypeChange={handleDisplayedDataTypeChange}
            isLoadingChartData={isLoadingChartData}
          />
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
                <DirectorList
                  listStatus={listStatus}
                  toggleSelectAll={toggleSelectAll}
                  handleListItemClick={handleListItemClick}
                  resetSelectedHolders={resetSelectedHolders}
                  uniqueHolderNames={uniqueHolderNames}
                  checkedHolders={checkedHolders}
                  legendColors={legendColors}
                />
              </Box>
            </Box>
          )}
        </Card>
      </>
    </>
  );
}
