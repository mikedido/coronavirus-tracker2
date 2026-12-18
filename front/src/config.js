const API_ROOT = process.env.REACT_APP_API_ROOT || "http://127.0.0.1:8085";

export const API_URL = `${API_ROOT}/v1/who`;
export const FRANCE_API_URL = `${API_ROOT}/v1/france`;

// Series shown in the country chart (new values per period, from WHO).
export const METRICS = [
  { key: "new_cases", label: "New cases", color: "var(--metric-confirmed)" },
  { key: "new_deaths", label: "New deaths", color: "var(--metric-deaths)" },
];
