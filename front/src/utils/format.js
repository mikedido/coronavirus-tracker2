const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const full = new Intl.NumberFormat("en");

const isNumber = (value) => typeof value === "number" && Number.isFinite(value);

export const formatCompact = (value) => (isNumber(value) ? compact.format(value) : "—");

export const formatNumber = (value) => (isNumber(value) ? full.format(Math.round(value)) : "—");

export const formatPercent = (value, digits = 2) =>
  isNumber(value) ? `${value.toFixed(digits)}%` : "—";

// Accepts a Date or an ISO "YYYY-MM-DD" string (read as a local date, not UTC).
export const formatDate = (value) => {
  if (!value) return "—";
  const date =
    typeof value === "string" ? new Date(...value.split("-").map((part, i) => Number(part) - (i === 1 ? 1 : 0))) : value;
  return date.toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" });
};

// "2021-03" -> "Mar" (or "Mar 2021" with withYear); "2021" stays "2021".
export const formatMonth = (value, withYear = false) => {
  const [year, month] = String(value).split("-");
  if (!month) return value;
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString("en", {
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
  });
};
