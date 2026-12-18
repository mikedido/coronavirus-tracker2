import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { API_URL } from "../../config";
import { useFetch } from "../../hooks/useFetch";
import { formatCompact } from "../../utils/format";
import { Flag } from "../ui";

const MAX_RESULTS = 8;

const Root = styled.div`
  position: relative;
  width: min(340px, 100%);
`;

const Input = styled.input`
  width: 100%;
  height: 38px;
  padding: 0 12px 0 36px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--surface-2);
  outline: none;
  transition: border-color 120ms, background 120ms;

  &::placeholder {
    color: var(--text-3);
  }

  &:focus {
    background: var(--surface);
    border-color: var(--focus);
  }
`;

const Icon = styled.svg`
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-3);
  pointer-events: none;
`;

const List = styled.ul`
  position: absolute;
  z-index: 20;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  margin: 0;
  padding: 6px;
  list-style: none;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.14);
`;

const Option = styled.li`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
  background: ${({ $active }) => ($active ? "var(--surface-2)" : "transparent")};

  span:last-child {
    margin-left: auto;
    color: var(--text-2);
    font-size: 13px;
  }
`;

const Empty = styled.li`
  padding: 10px;
  color: var(--text-2);
  font-size: 14px;
`;

const SearchBar = () => {
  const navigate = useNavigate();
  const { data } = useFetch(`${API_URL}/countries/daily`);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term || !Array.isArray(data)) return [];
    return data
      .filter((country) => country.country_name.toLowerCase().includes(term))
      .sort((a, b) => b.confirmed - a.confirmed)
      .slice(0, MAX_RESULTS);
  }, [data, query]);

  const select = (country) => {
    setQuery("");
    setOpen(false);
    navigate(`/country/${country.country_code}`);
  };

  const onKeyDown = (event) => {
    if (!results.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      select(results[activeIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  const showList = open && query.trim() !== "";

  return (
    <Root>
      <Icon width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </Icon>
      <Input
        type="search"
        placeholder="Search a country…"
        aria-label="Search a country"
        role="combobox"
        aria-expanded={showList}
        aria-controls="search-results"
        aria-autocomplete="list"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {showList && (
        <List id="search-results" role="listbox">
          {results.length === 0 ? (
            <Empty>No country matches “{query}”</Empty>
          ) : (
            results.map((country, index) => (
              <Option
                key={country.country_code}
                role="option"
                aria-selected={index === activeIndex}
                $active={index === activeIndex}
                onMouseEnter={() => setActiveIndex(index)}
                // mousedown fires before the input blur closes the list
                onMouseDown={(event) => {
                  event.preventDefault();
                  select(country);
                }}
              >
                <Flag code={country.country_code} size={20} />
                <span>{country.country_name}</span>
                <span className="tabular">{formatCompact(country.confirmed)} cases</span>
              </Option>
            ))
          )}
        </List>
      )}
    </Root>
  );
};

export default SearchBar;
