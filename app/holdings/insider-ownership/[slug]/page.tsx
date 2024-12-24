"use client";
import Autocomplete, { autocompleteClasses } from "@mui/material/Autocomplete";
import Card from "@mui/material/Card";
import TextField from "@mui/material/TextField";
import { useState, useEffect, useMemo } from "react";
import { debounce } from "@mui/material/utils";
import { searchStockHolders, getInsidersOnwership } from "@/services/holders";
import SearchIcon from "@mui/icons-material/Search";
import Box from "@mui/material/Box";
import * as echarts from "echarts";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { convertInsiderOwenership } from "@/utils/utils";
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
  const [inputValue, setInputValue] = useState<string | null>(null);
  const [stockOwnershipData, setStockOnwershipData] = useState<any>(null);
  const [options, setOptions] = useState<StockDetail[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [chartInstance, setChartInstance] = useState<echarts.ECharts | null>(
    null
  );

  const getStockOnwership = async (symbol: string = "9934") => {
    try {
      const data = await getInsidersOnwership(symbol);
      const convertedData = convertInsiderOwenership(data);
      setStockOnwershipData(convertedData);
    } catch (error: any) {
      console.log(error);
    }
  };

  useEffect(() => {
    getStockOnwership("2542");
  }, []);

  useEffect(() => {
    const chartDom = document.getElementById("chart");
    if (chartDom) {
      const myChart = echarts.init(chartDom);
      setChartInstance(myChart);
    }
  }, []);

  useEffect(() => {
    const option = {
      title: {
        text: "鴻海",
      },
      dataset: {
        source: stockOwnershipData,
      },
      tooltip: {
        show: true,
        trigger: "axis",
        formatter: (params: any) => {
          const month = params[0].axisValueLabel;
          const currentKeys = params[0].data;
          console.log(currentKeys);
          const tooltipContent = params
            .map((param: any) => {
              // 需要把0的也顯示出來 (因 0 會被判定為 false)
              if (
                !currentKeys[param.seriesName] &&
                currentKeys[param.seriesName] !== 0
              ) {
                return null;
              } else {
                return `${param.marker} ${param.seriesName}: ${
                  currentKeys[param.seriesName]
                }`;
              }
            })
            .filter((item: any) => item !== null)
            .join("<br/>");

          return `${month}<br/>${tooltipContent}`;
        },
      },
      legend: {
        show: true,
        x: "right",
        orientation: "vertical",
      },
      grid: {
        left: "3%",
        right: "4%",
        bottom: "3%",
        containLabel: true,
      },
      toolbox: {},
      xAxis: {
        type: "category",
      },
      yAxis: {
        type: "value",
      },
      series: stockOwnershipData
        ? Object.keys(stockOwnershipData[0])
            .filter((key) => key !== "date")
            .map((key) => ({
              type: "line",
              smooth: true,
              seriesLayoutBy: "row",
              encode: { x: "date", y: key },
              name: key,
            }))
        : [],
    };
    chartInstance?.setOption(option);

    return () => {
      if (chartInstance) {
        chartInstance.dispose();
      }
    };
  }, [stockOwnershipData]);

  const defaultProps = {
    options,
    getOptionLabel: (option: StockDetail) =>
      `${option.symbol} ${option.stockName}`,
  };

  const fetchData = async (keyword: string): Promise<void> => {
    setLoading(true);
    try {
      const data = await searchStockHolders(keyword);
      setOptions(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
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
                console.log("click search");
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
            setOptions(newValue ? [newValue, ...options] : options);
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
          loading={loading}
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
        <Card>
          <Box
            component="div"
            id="chart"
            width="100%"
            height={500}
            sx={{ mt: 2 }}
          ></Box>
        </Card>
      </ThemeProvider>
    </>
  );
}
