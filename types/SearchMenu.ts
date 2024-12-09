export interface StockDetail {
  symbol: string;
  stockName: string;
}

export interface StockOption {
  data: StockDetail[];
}
