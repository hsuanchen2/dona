export interface ApiResponse<T> {
  data: T;
}

export interface SearchMenuApiResponse {
  directors: Director[];
  stocks: SearchOption[];
}

export interface SearchOption {
  name: string;
  symbol?: string;
  stockName?: string;
  type?: string;
}

interface Director {
  name: string;
}
