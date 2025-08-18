import { expect, test } from "vitest";
import { numberWithCommas } from "@/utils/gloabl/utils";

test("numberWithCommas", () => {
  expect(numberWithCommas(1000)).toBe("1,000");
  expect(numberWithCommas(1000000)).toBe("1,000,000");
  expect(numberWithCommas(0)).toBe("0");
  expect(numberWithCommas(-1000)).toBe("-1,000");
  expect(numberWithCommas(100)).toBe("100");
  expect(numberWithCommas(1234567890)).toBe("1,234,567,890");
});
