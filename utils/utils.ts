import type {
  APIResponse,
  HolderData,
  HolderDataWithDate,
  HolderMonthData,
  DirectorHoldingsData,
  Holder,
  ChartData,
} from "@/types/DirectorHoldings";
import { ChartDataType } from "@/types/DirectorHoldings";

//// 先寫出來 等假日精神再把型別寫好
const _createBaseStructure = (
  data: HolderDataWithDate[]
): HolderMonthData[] => {
  return data.map((item) => ({ date: `${item.year}-${item.month}` }));
};

const _createObjectWithEnum = (enumType: any): any => {
  const result: Object = {};
  for (const key in enumType) {
    Object.assign(result, { [enumType[key]]: null });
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

  return result as DirectorHoldingsData;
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
