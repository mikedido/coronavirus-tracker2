import * as d3 from "d3";
import styled from "styled-components";
import { formatCompact } from "../utils/format";

export const MapWrapper = styled.div`
  position: relative;

  svg {
    display: block;
    width: 100%;
    height: auto;
  }

  path {
    stroke: var(--surface);
    stroke-width: 0.6;
    transition: opacity 120ms;
  }

  path[data-clickable="true"] {
    cursor: pointer;
  }

  path[data-hovered="true"] {
    stroke: var(--text);
    stroke-width: 1.2;
  }
`;

export const MapTooltip = styled.div`
  position: absolute;
  pointer-events: none;
  z-index: 5;
  min-width: 180px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--surface);
  border: 1px solid var(--border);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
  font-size: 13px;
  transform: translate(-50%, calc(-100% - 14px));

  header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    margin-bottom: 6px;
  }

  dl {
    margin: 0;
    display: grid;
    grid-template-columns: auto auto;
    gap: 2px 16px;
  }

  dt {
    color: var(--text-2);
  }

  dd {
    margin: 0;
    text-align: right;
  }
`;

export const MapLegend = styled.ul`
  list-style: none;
  margin: 12px 0 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 14px;
  font-size: 12px;
  color: var(--text-2);

  li {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  i {
    width: 14px;
    height: 10px;
    border-radius: 3px;
    display: inline-block;
  }
`;

// Threshold scale + legend entries for a choropleth.
export const buildScale = (key, label, thresholds, colors, format = formatCompact) => ({
  key,
  label,
  color: d3.scaleThreshold().domain(thresholds).range(colors),
  legend: colors.map((color, i) => {
    const low = thresholds[i - 1];
    const high = thresholds[i];
    let text;
    if (low === undefined) text = `< ${format(high)}`;
    else if (high === undefined) text = `≥ ${format(low)}`;
    else text = `${format(low)}–${format(high)}`;
    return { color, text };
  }),
});

export const rampSteps = (prefix) => Array.from({ length: 6 }, (_, i) => `var(--${prefix}-${i + 1})`);
