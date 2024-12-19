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
  const [stockOnwership, setStockOnwershipData] = useState<any>(null);
  const [options, setOptions] = useState<StockDetail[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [chartInstance, setChartInstance] = useState<echarts.ECharts | null>(
    null
  );

  const getStockOnwership = async (symbol: string = "2317") => {
    try {
      const data = await getInsidersOnwership(symbol);
      setStockOnwershipData(data);
      console.log(data);
    } catch (error: any) {
      console.log(error);
    }
  };

  useEffect(() => {
    getStockOnwership();
  }, []);

  useEffect(() => {
    const chartDom = document.getElementById("chart");
    if (chartDom) {
      const myChart = echarts.init(chartDom);
      setChartInstance(myChart);
      const option = {
        title: {
          text: "Stacked Line",
        },
        tooltip: {
          trigger: "axis",
        },
        legend: {
          data: ["Email", "Union Ads", "Video Ads", "Direct", "Search Engine"],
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
          boundaryGap: false,
          data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        },
        yAxis: {
          type: "value",
        },
        series: [
          {
            name: "Email",
            type: "line",
            stack: "Total",
            data: [120, 132, 101, 134, 90, 230, 210],
          },
          {
            name: "Union Ads",
            type: "line",
            stack: "Total",
            data: [220, 182, 191, 234, 290, 330, 310],
          },
          {
            name: "Video Ads",
            type: "line",
            stack: "Total",
            data: [150, 232, 201, 154, 190, 330, 410],
          },
          {
            name: "Direct",
            type: "line",
            stack: "Total",
            data: [320, 332, 301, 334, 390, 330, 320],
          },
          {
            name: "Search Engine",
            type: "line",
            stack: "Total",
            data: [820, 932, 901, 934, 1290, 1330, 1320],
          },
        ],
      };
      myChart.setOption(option);
    }

    return () => {
      if (chartInstance) {
        chartInstance.dispose();
      }
    };
  }, [chartInstance]);

  const [chartOption, setChartOption] = useState<any>({
    xAxis: {
      type: "category",
      data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    },
    yAxis: {
      type: "value",
    },
    series: [
      {
        data: [120, 200, 150, 80, 70, 110, 130],
        type: "bar",
      },
    ],
  });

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
