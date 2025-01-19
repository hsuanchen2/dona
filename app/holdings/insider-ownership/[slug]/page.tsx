"use client";
import Autocomplete, { autocompleteClasses } from "@mui/material/Autocomplete";
import CircularProgress from "@mui/material/CircularProgress";
import Card from "@mui/material/Card";
import { numberWithCommas } from "@/utils/utils";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useState, useEffect, useMemo } from "react";
import { debounce } from "@mui/material/utils";
import { searchStockHolders, getInsidersOwnership } from "@/services/holders";
import SearchIcon from "@mui/icons-material/Search";
import Box from "@mui/material/Box";
import * as echarts from "echarts";
import { createTheme, ThemeProvider, useTheme } from "@mui/material/styles";
import { convertInsiderOwnership } from "@/utils/utils";
import { useParams, usePathname, useRouter } from "next/navigation";

import type { StockDetail, StockOption } from "@/types/SearchMenu";

const theme = createTheme({
  components: {
    MuiInputLabel: {
      defaultProps: {
        sx: {
          fontSize: "14px",
        },
      },
    },
    MuiOutlinedInput: {
      defaultProps: {
        sx: {
          fontSize: "14px",
        },
      },
    },
  },
});

export default function ShareHolders() {
  const params = useParams();
  const rootTheme = useTheme();
  const initialSlug = params.slug as string;
  const router = useRouter();
  const [inputValue, setInputValue] = useState<string>("");
  const [stockName, setStockName] = useState<string | null>(null);
  const [stockSymbol, setStockSymbol] = useState<string | null>(null);
  const [stockOwnershipData, setStockOwnershipData] = useState<any>(null);
  const [options, setOptions] = useState<StockDetail[]>([]);
  const [isFetchingSearchResult, setIsFetchingSearchResult] =
    useState<boolean>(false);
  const [isLoadingChartData, setIsLoadingChartData] = useState<boolean>(false);
  // const [slug, setSlug] = useState<string>(initialSlug);
  const [chartInstance, setChartInstance] = useState<echarts.ECharts | null>(
    null
  );

  const getStockOwnership = async (symbol: string) => {
    try {
      const data = await getInsidersOwnership(symbol);
      const convertedData = convertInsiderOwnership(data.holderData);
      setStockOwnershipData(convertedData);
      setStockName(data.stockName);
      setStockSymbol(data.symbol);
    } catch (error: any) {
      console.log(error);
    } finally {
    }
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
  }, []);

  useEffect(() => {
    if (chartInstance || stockOwnershipData) {
      chartInstance?.clear();
    }

    if (!stockOwnershipData?.length) return;

    const uniqueHolders = new Set<string>();
    stockOwnershipData.forEach((data: any) => {
      Object.keys(data)
        .filter((key) => key !== "date")
        .forEach((holder) => uniqueHolders.add(holder));
    });

    const series = Array.from(uniqueHolders).map((holder) => ({
      name: holder,
      type: "line",
      smooth: true,
      encode: {
        x: "date",
        y: holder,
      },
      showSymbol: false,
    }));

    const option = {
      dataset: {
        dimensions: ["date", ...Array.from(uniqueHolders)],
        source: stockOwnershipData,
      },
      tooltip: {
        confine: true,
        show: true,
        // appendTo: "body",
        appendTo: () => document.getElementById("chart"),
        trigger: "axis",
        position: "inside",
        // position: [10, 10],
        formatter: (params: any) => {
          const month = params[0].axisValueLabel;
          const currentKeys = params[0].data;
          const tooltipContent = params
            .map((param: any) => {
              const value = currentKeys[param.seriesName];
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
        show: true,
        orient: "vertical",
        right: "1%",
        top: "center",
        type: "scroll",
      },
      grid: {
        left: "3%",
        right: "15%",
        bottom: "3%",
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
    return () => {
      chartInstance?.clear();
    };
  }, [stockOwnershipData]);

  const defaultProps = {
    options,
    getOptionLabel: (option: StockDetail) =>
      `${option.symbol} ${option.stockName}`,
  };

  const fetchData = async (keyword: string): Promise<void> => {
    setIsFetchingSearchResult(true);
    try {
      const data = await searchStockHolders(keyword);
      setOptions(data.stocks);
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
      <ThemeProvider theme={theme}>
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
          onChange={(event: any, newValue: any) => {
            if (!newValue) return;
            const symbol = newValue.symbol;
            // setSlug(symbol);
            router.push(symbol);
            // window.history.replaceState(
            //   {
            //     ...window.history.state,
            //     as: symbol,
            //     url: symbol,
            //   },
            //   "",
            //   symbol
            // );
            // setOptions(newValue ? [newValue, ...options] : options);
          }}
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
            height={500}
          >
            <CircularProgress />
          </Box>
        ) : (
          <>
            <Typography
              sx={{
                fontSize: "18px",
                fontWeight: "bold",
                color: rootTheme.palette.primary.main,
                mt: 2,
                mb: 1,
              }}
              color="textPrimary"
              variant="h1"
              gutterBottom
            >
              {stockName} ({stockSymbol})
            </Typography>
            <Card>
              <Box
                component="div"
                id="chart"
                width="100%"
                height={500}
                sx={{ mt: 2 }}
              ></Box>
            </Card>
          </>
        )}
      </ThemeProvider>
    </>
  );
}
