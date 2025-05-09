/**
 * 將數字轉換為千分位逗號格式
 * @param {number}
 * @return {string}
 */

export const numberWithCommas = (num: number): string => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};
