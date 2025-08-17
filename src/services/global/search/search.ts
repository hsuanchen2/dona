import { getApiBaseUrl } from "@/utils/gloabl/apiConfig";
import type { SearchMenuApiResponse, ApiResponse } from "@/types/SearchMenu";

/**
 * 根據輸入框關鍵字搜尋股票
 * @param {string} searchValue // 搜尋的值，可能是股票名稱或是代碼
 * @returns {SearchMenuApiResponse}
 */
export const searchStockOrHolder = async (
  searchValue: string
): Promise<ApiResponse<SearchMenuApiResponse>> => {
  const response = await fetch(
    `${getApiBaseUrl()}/autocomplete?keyword=${searchValue}`,
    {
      method: "GET",
    }
  );
  return await response.json();
};
