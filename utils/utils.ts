import type {
  HolderDataWithDate,
  HolderMonthData,
  DirectorHoldingsData,
} from "@/types/DirectorHoldings";
import { ChartDataType } from "@/types/DirectorHoldings";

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
    if (isNaN(Number(key))) {
      Object.assign(result, { [enumType[key]]: [] });
    }
  }
  return result;
};

/**
 * 轉換至圖表格式
 * @param data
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

/**
 * 轉換千分位逗號
 */

export const numberWithCommas = (num: number): string => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

/**
 * 取得單月持股資料，並抓持股最多的前10人, 若持股人數不足10人，則抓全部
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
  // .slice(0, holdersCount < 10 ? holdersCount : numbersToSelect);
  return defaultHolders;
};
