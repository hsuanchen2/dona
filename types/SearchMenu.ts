export interface ApiResponse<T> {
  data: T;
}

export interface SearchMenuApiResponse {
  directors: StockOption[];
  stocks: Stocks[];
}

export interface StockOption {
  name: string;
  symbol: string;
  stockName: string;
}

export interface Stocks {
  name: string;
  symbol: string;
  stockName: string;
}

interface Test {
  name: string;
}
