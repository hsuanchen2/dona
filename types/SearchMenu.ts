export interface StockDetail {
  symbol: string;
  stockName: string;
}

export interface StockOption {
  data: StockDetail[];
}

export interface ApiResponse<T> {
  data: T;
}
