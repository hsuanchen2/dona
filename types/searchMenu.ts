export interface ApiResponse<T> {
  data: T;
}

export interface SearchMenuApiResponse {
  directors: Director[];
  stocks: StockOption[];
}

export interface StockOption {
  name: string;
  symbol: string;
  stockName: string;
}

interface Director {
  name: string;
}

export interface StockData {
  ownershipData: any;
  latestHolderData: { [key: string]: number };
  stockInfo: {
    name: string;
    symbol: string;
  };
}
