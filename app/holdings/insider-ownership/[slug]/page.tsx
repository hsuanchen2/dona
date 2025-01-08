"use client";
import Autocomplete, { autocompleteClasses } from "@mui/material/Autocomplete";
import Card from "@mui/material/Card";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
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
  palette: {
    primary: {
      main: "#0a2540",
    },
  },
});

export default function ShareHolders() {
  const [inputValue, setInputValue] = useState<string>("");
  const [stockName, setStockName] = useState<string | null>(null);
  const [stockSymbol, setStockSymbol] = useState<string | null>(null);
  const [stockOwnershipData, setStockOnwershipData] = useState<any>(null);
  const [options, setOptions] = useState<StockDetail[]>([]);
  const [chartOption, setChartOption] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [chartInstance, setChartInstance] = useState<echarts.ECharts | null>(
    null
  );

  const getStockOnwership = async (symbol: string = "9934") => {
    try {
      const data = await getInsidersOnwership(symbol);
      const convertedData = convertInsiderOwenership(data.holderData);
      setStockOnwershipData(convertedData);
      setStockName(data.stockName);
      setStockSymbol(data.symbol);
    } catch (error: any) {
      console.log(error);
    }
  };

  useEffect(() => {
    getStockOnwership("2330");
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

    const uniqueHolders = new Set<string>();
    stockOwnershipData?.forEach((data: any) => {
      Object.keys(data)
        .filter((key) => key !== "date")
        .forEach((holder) => uniqueHolders.add(holder));
    });

    const option = {
      dataset: [
        {
          source: stockOwnershipData,
        },
      ],
      tooltip: {
        confine: true,
        show: true,
        // backgroundColor: "transparent",
        appendTo: "body",
        trigger: "axis",
        position: "inside",
        formatter: (params: any) => {
          const month = params[0].axisValueLabel;
          const currentKeys = params[0].data;
          const tooltipContent = params
            .map((param: any) => {
              const value = currentKeys[param.seriesName];
              if (value === undefined) {
                return null;
              }
              return `${param.marker} ${param.seriesName}: ${value}`;
            })
            .filter((item: any) => item !== null)
            .join("<br/>");
          return `${month}<br/>${tooltipContent}`;
        },
      },
      showAllSymbol: false,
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
      },
      yAxis: {
        // type: "value",
      },
      series: stockOwnershipData
        ? stockOwnershipData.map((data: any) => {
            return {
              type: "line",
              datasetIndex: 0,
            };
          })
        : [],
    };
    // setChartOption(option);
    chartInstance?.setOption(option);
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
      setOptions(data.stocks);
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
            if (newValue === null || "") return;
            getStockOnwership(newValue.symbol);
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
        <Typography
          sx={{
            fontSize: "18px",
            fontWeight: "bold",
            color: "primary.main",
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
          <button
            onClick={() => {
              console.log(stockOwnershipData);
            }}
          >
            123
          </button>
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
