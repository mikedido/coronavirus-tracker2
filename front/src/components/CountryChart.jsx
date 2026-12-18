import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import styled from "styled-components";
import { API_URL, METRICS } from "../config";
import { useCssVars } from "../hooks/useCssVars";
import { useFetch } from "../hooks/useFetch";
import { formatCompact, formatMonth, formatNumber } from "../utils/format";
import { Card, CardHeader, CardTitle, Dot, ErrorState, Muted, Segmented, Skeleton } from "./ui";

const ALL_YEARS = "all";
const CSS_VARS = ["--metric-confirmed", "--metric-deaths", "--border", "--text-2", "--surface-2"];
const METRIC_VAR = { new_cases: "--metric-confirmed", new_deaths: "--metric-deaths" };

const Controls = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const ChartArea = styled.div`
  height: 340px;
  position: relative;
  opacity: ${({ $stale }) => ($stale ? 0.5 : 1)};
  transition: opacity 150ms;
`;

const TooltipBox = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
  padding: 8px 12px;
  font-size: 13px;

  p:first-child {
    color: var(--text-2);
    margin-bottom: 2px;
  }

  p:last-child {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
  }
`;

const ChartTooltip = ({ active, payload, metric, color }) => {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <TooltipBox>
      <p>{formatMonth(point.period, true)}</p>
      <p className="tabular">
        <Dot $color={color} aria-hidden="true" />
        {metric.label}: {formatNumber(point[metric.key])}
      </p>
    </TooltipBox>
  );
};

const CountryChart = ({ countryCode }) => {
  const [year, setYear] = useState(ALL_YEARS);
  const [metricKey, setMetricKey] = useState(METRICS[0].key);
  const colors = useCssVars(CSS_VARS);

  const yearParam = year === ALL_YEARS ? "" : `&year=${year}`;
  const { data, isLoading, error } = useFetch(
    `${API_URL}/countries/timeseries?frequency=month&country_code=${countryCode}${yearParam}`
  );

  const metric = METRICS.find((m) => m.key === metricKey);
  const color = colors[METRIC_VAR[metricKey]];
  const points = data?.data || [];
  const years = data?.available_years || [];
  const allYears = year === ALL_YEARS;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>{metric.label} per month</CardTitle>
          <Muted>
            {allYears ? "Since the start of the pandemic" : year} · reported to WHO
          </Muted>
        </div>
        <Controls>
          <Segmented
            label="Metric"
            options={METRICS.map((m) => ({ value: m.key, label: m.label, color: m.color }))}
            value={metricKey}
            onChange={setMetricKey}
          />
          <Segmented
            label="Year"
            options={[{ value: ALL_YEARS, label: "All" }, ...years.map((y) => ({ value: y, label: y }))]}
            value={year}
            onChange={setYear}
          />
        </Controls>
      </CardHeader>

      {error ? (
        <ErrorState message={error} />
      ) : isLoading && !data ? (
        <Skeleton $height="340px" />
      ) : (
        <ChartArea $stale={isLoading} aria-busy={isLoading}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap={allYears ? "12%" : "22%"}>
              <CartesianGrid vertical={false} stroke={colors["--border"]} />
              <XAxis
                dataKey="period"
                tickFormatter={(value) => formatMonth(value, allYears)}
                tickLine={false}
                axisLine={false}
                minTickGap={16}
                tick={{ fill: colors["--text-2"], fontSize: 12 }}
              />
              <YAxis
                tickFormatter={formatCompact}
                tickLine={false}
                axisLine={false}
                width={52}
                tick={{ fill: colors["--text-2"], fontSize: 12 }}
              />
              <Tooltip
                cursor={{ fill: colors["--surface-2"] }}
                content={<ChartTooltip metric={metric} color={color} />}
              />
              <Bar dataKey={metric.key} fill={color} radius={allYears ? [2, 2, 0, 0] : [4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </ChartArea>
      )}
    </Card>
  );
};

export default CountryChart;
