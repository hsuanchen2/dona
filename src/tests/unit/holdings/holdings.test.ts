import { expect, test } from "vitest";
import {
  getDefaultSelectedHolders,
  convertToChartData,
} from "@/services/holdings/holders";

// TODO:getDefaultSelectedHolder, convertToChartData, convertToTableData 要優先寫 unit test
test("getDefaultSelectedHolders", () => {
  const testData = {
    曾繁城: 29473,
    魏哲家: 6825,
    劉鏡清: 0,
    date: "2025-07",
    行政院國家發展基金管理會: 1653710,
  };

  expect(getDefaultSelectedHolders(testData)).toEqual([
    "行政院國家發展基金管理會",
    "曾繁城",
    "魏哲家",
    "劉鏡清",
  ]);
});

test("convertToChartData");
