const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
import type { SearchMenuApiResponse, ApiResponse } from "@/types/SearchMenu";
import { ChartDataType } from "@/types/DirectorHoldings";
import type {
  APIResponse,
  Holder,
  HolderData,
  HolderDataWithDate,
  HolderMonthData,
  DirectorHoldingsData,
} from "@/types/DirectorHoldings";
import type {} from "@/types/DirectorHoldings";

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

/**
 * 取得單月持股資料，並抓持股最多的前10人, 若持股人數不足10人，則抓全部
 * @param {object} data
 * @returns {string[]}
 */
export const getDefaultSelectedHolders = (data: {
  [key: string]: number;
}): string[] => {
  const holders = Object.keys(data).filter(
    (holder: string) => holder !== "date"
  );
  // const holdersCount: number = holders.length;
  const defaultHolders = holders
    .map((holder: string) => {
      return holder;
    })
    .sort((a: string, b: string) => {
      return data[b] - data[a];
    });
  return defaultHolders;
};

/**
 * 轉換至圖表格式
 * @param {HolderDataWithDate[]} data
 */
export const convertInsiderOwnership = (
  data: HolderDataWithDate[]
): DirectorHoldingsData => {
  const result = _createObjectWithEnum(ChartDataType);
  for (const key in result) {
    result[key] = _createBaseStructure(data);
  }
  data.forEach((item: any, index: number) => {
    item.holders.forEach((holder: any) => {
      result.lots[index][holder.name] = holder.lots;
      result.rate[index][holder.name] = holder.rate;
      result.withRelatedPartyLots[index][holder.name] =
        holder.withRelatedPartyLots;
      result.withRelatedPartyRate[index][holder.name] =
        holder.withRelatedPartyRate;
    });
  });

  return {
    lots: result.lots,
    rate: result.rate,
    withRelatedPartyLots: result.withRelatedPartyLots,
    withRelatedPartyRate: result.withRelatedPartyRate,
  } as DirectorHoldingsData;
};

const _createBaseStructure = (
  data: HolderDataWithDate[]
): HolderMonthData[] => {
  return data.map((item) => ({ date: `${item.year}-${item.month}` }));
};

const _createObjectWithEnum = <T extends Record<string, string>>(
  enumType: T
): Record<string | number, any[]> => {
  const result: Record<string | number, any[]> = {};
  for (const key in enumType) {
    Object.assign(result, { [enumType[key]]: [] });
  }
  return result;
};

/**
 * 轉每月持股資料成表格格式
 */

export const convertToTableData = (data: HolderDataWithDate[]) => {
  const result: any = {};
  for (const monthData of data) {
    const holders = monthData.holders;
    const month = `${monthData.year}-${monthData.month}`;
    result[month] = holders.map((holder: Holder) => {
      return {
        name: holder.name,
        lots: holder.lots,
        onboardLots: holder.onboardLots,
        rate: holder.rate,
        titles: holder.titles,
        pledgeLots: holder.pledgeLots,
        withRelatedPartyLots: holder.withRelatedPartyLots,
        withRelatedPartyRate: holder.withRelatedPartyRate,
      };
    });
  }

  return result;
};
