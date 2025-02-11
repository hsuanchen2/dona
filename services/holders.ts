const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
import type { SearchMenuApiResponse, ApiResponse } from "@/types/searchMenu";

import type { APIResponse, Holder, HolderData } from "@/types/directorHoldings";

/**
 * 根據輸入框關鍵字搜尋股票
 * @param {string} searchValue // 搜尋的值，可能是股票名稱或是代碼
 * @returns {SearchMenuApiResponse}
 */
export const searchStockHolders = async (
  searchValue: string
): Promise<ApiResponse<SearchMenuApiResponse>> => {
  const response = await fetch(
    `${baseUrl}/autocomplete?keyword=${searchValue}`,
    {
      method: "GET",
    }
  );
  const data = await response.json();
  console.log(data);
  return data;
};

/**
 * 根據股票代碼取得該公司的董監持股資訊
 * @param {string} symbol
 * @returns {DirectorHolders}
 */
export const getInsidersOwnership = async (
  symbol: string = "2330"
): Promise<APIResponse<HolderData>> => {
  const response = await fetch(`${baseUrl}/director-holders/${symbol}`, {
    method: "GET",
  });
  const data: APIResponse<HolderData> = await response.json();
  return data;
};
