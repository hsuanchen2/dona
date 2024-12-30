const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
import type {
  StockDetail,
  ApiResponse,
  StockApiResponse,
  DirectorHolders,
} from "@/types/SearchMenu";
export const searchStockHolders = async (
  searchValue: string
): Promise<StockApiResponse> => {
  const response = await fetch(
    `${baseUrl}/autocomplete?keyword=${searchValue}`,
    {
      method: "GET",
    }
  );
  const data: ApiResponse<StockApiResponse> = await response.json();
  return data.data;
};

export const getInsidersOnwership = async (
  symbol: string | number = 2330
): Promise<DirectorHolders> => {
  const response = await fetch(`${baseUrl}/director-holders/${symbol}`, {
    method: "GET",
  });
  const data: ApiResponse<DirectorHolders> = await response.json();
  return data.data;
};
