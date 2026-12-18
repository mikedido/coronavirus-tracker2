import { formatCompact, formatDate, formatMonth, formatNumber, formatPercent } from "./format";

test("formats numbers", () => {
  expect(formatCompact(676570149)).toBe("676.6M");
  expect(formatNumber(1234567.4)).toBe("1,234,567");
  expect(formatPercent(1.01716)).toBe("1.02%");
  expect(formatMonth("2021-03")).toBe("Mar");
  expect(formatMonth("2021-03", true)).toBe("Mar 2021");
  expect(formatDate("2026-11-29")).toBe("November 29, 2026");
});

test("shows a dash for missing values", () => {
  expect(formatCompact(null)).toBe("—");
  expect(formatNumber(undefined)).toBe("—");
  expect(formatPercent(NaN)).toBe("—");
});
