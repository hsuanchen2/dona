const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
import type { StockDetail, ApiResponse } from "@/types/SearchMenu";
export const searchStockHolders = async (
  searchValue: string
): Promise<StockDetail[]> => {
  const response = await fetch(
    `${baseUrl}/autocomplete?keyword=${searchValue}`,
    {
      method: "GET",
    }
  );
  const data: ApiResponse<StockDetail[]> = await response.json();
  return data.data;
};

export const getInsidersOnwership = async (
  symbol: string | number = 2330
): Promise<any[]> => {
  const response = await fetch(`${baseUrl}/director-holders/${symbol}`, {
    method: "GET",
  });
  const data = await response.json();
  return data.data;
};
