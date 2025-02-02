export interface ApiResponse<T> {
  data: T;
}

export interface SearchMenuApiResponse {
  directors: Directors[];
  stocks: Stocks[];
}

export interface Directors {
  name: string;
  symbol: string;
  stockName: string;
}

export interface Stocks {
  name: string;
  symbol: string;
  stockName: string;
}
