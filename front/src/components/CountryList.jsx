import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { formatCompact, formatNumber } from "../utils/format";
import { Flag, Segmented, Skeleton } from "./ui";

const SORTS = [
  { value: "confirmed", label: "Cases" },
  { value: "deaths", label: "Deaths" },
  { value: "new_cases_28d", label: "Last 28 days" },
  { value: "name", label: "A–Z" },
];

const Filter = styled.input`
  width: 100%;
  height: 34px;
  padding: 0 10px;
  margin-bottom: 10px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface-2);
  outline: none;

  &:focus {
    border-color: var(--focus);
    background: var(--surface);
  }
`;

const Rows = styled.ol`
  list-style: none;
  margin: 0 -8px;
  padding: 0;
  overflow-y: auto;
  max-height: 470px;
`;

const Row = styled(Link)`
  display: grid;
  grid-template-columns: 24px 22px 1fr auto;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border-radius: 8px;
  text-decoration: none;
  font-size: 14px;

  &:hover {
    background: var(--surface-2);
  }

  .rank {
    color: var(--text-3);
    font-size: 12px;
    text-align: right;
  }

  .name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .value {
    color: var(--text-2);
  }
`;

const Empty = styled.p`
  padding: 16px 8px;
  color: var(--text-2);
  font-size: 14px;
`;

const CountryList = ({ countries, isLoading }) => {
  const [sort, setSort] = useState("confirmed");
  const [filter, setFilter] = useState("");

  const rows = useMemo(() => {
    const term = filter.trim().toLowerCase();
    const list = (countries || []).filter((c) => c.country_name.toLowerCase().includes(term));
    return list.sort((a, b) =>
      sort === "name" ? a.country_name.localeCompare(b.country_name) : b[sort] - a[sort]
    );
  }, [countries, sort, filter]);

  const valueKey = sort === "name" ? "confirmed" : sort;

  return (
    <>
      <div style={{ marginBottom: 10 }}>
        <Segmented label="Sort countries by" options={SORTS} value={sort} onChange={setSort} />
      </div>
      <Filter
        type="search"
        placeholder="Filter countries"
        aria-label="Filter countries"
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
      />
      {isLoading && !countries ? (
        Array.from({ length: 8 }, (_, i) => <Skeleton key={i} $height="28px" style={{ marginBottom: 8 }} />)
      ) : rows.length === 0 ? (
        <Empty>No country matches “{filter}”.</Empty>
      ) : (
        <Rows>
          {rows.map((country, index) => (
            <li key={country.country_code}>
              <Row to={`/country/${country.country_code}`}>
                <span className="rank tabular">{index + 1}</span>
                <Flag code={country.country_code} size={22} />
                <span className="name">{country.country_name}</span>
                <span className="value tabular" title={formatNumber(country[valueKey])}>
                  {formatCompact(country[valueKey])}
                </span>
              </Row>
            </li>
          ))}
        </Rows>
      )}
    </>
  );
};

export default CountryList;
