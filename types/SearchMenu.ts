export interface StockDetail {
  symbol: string;
  stockName: string;
  name: string;
}

interface Director {
  name: string;
  lots: number;
}

export interface StockOption {
  data: StockDetail[];
  director?: Director[];
}

export interface ApiResponse<T> {
  data: T;
}

export interface StockApiResponse {
  stocks: StockDetail[];
  directors: Director[];
}

export interface DirectorHolders {
  symbol: string;
  name: string;
  stockName: string;
  holderData: any[];
}
