import { Link, useParams } from "react-router-dom";
import styled from "styled-components";
import CountryChart from "../components/CountryChart";
import FranceDepartments from "../components/FranceDepartments";
import Layout from "../components/Layout";
import StatTile, { StatGrid } from "../components/StatTile";
import { ErrorState, Flag, Muted, Skeleton } from "../components/ui";
import { API_URL } from "../config";
import { useFetch } from "../hooks/useFetch";
import { formatCompact, formatDate, formatNumber, formatPercent } from "../utils/format";

const Back = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 16px;
  color: var(--text-2);
  font-size: 14px;
  text-decoration: none;

  &:hover {
    color: var(--text);
  }
`;

const Title = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 20px;

  h1 {
    font-size: 28px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.2;
  }
`;

const Country = () => {
  const { country_code: code } = useParams();
  const { data, isLoading, error } = useFetch(`${API_URL}/countries/daily?country_code=${code}`);
  const info = useFetch(`${API_URL}/countries/informations?country_code=${code}`);

  // The API sums per-province ratios, so derive them from the totals instead.
  const fatality = data?.confirmed ? (data.deaths / data.confirmed) * 100 : null;
  const population = info.data?.population;
  const incidence = data && population ? (data.confirmed / population) * 100_000 : null;

  return (
    <Layout>
      <Back to="/">← All countries</Back>

      {error ? (
        <ErrorState message={`No data for country “${code}”. ${error}`} />
      ) : (
        <>
          <Title>
            <Flag code={code.toUpperCase()} size={48} />
            <div>
              {isLoading && !data ? (
                <Skeleton $height="32px" $width="220px" />
              ) : (
                <h1>{data?.country_name}</h1>
              )}
              <Muted>Reported to WHO up to {formatDate(data?.date_reported)}</Muted>
            </div>
          </Title>

          <StatGrid>
            <StatTile
              label="Confirmed cases"
              color="var(--metric-confirmed)"
              value={formatCompact(data?.confirmed)}
              title={formatNumber(data?.confirmed)}
              hint={data && `+${formatNumber(data.new_cases_28d)} in the last 28 days`}
              isLoading={isLoading}
            />
            <StatTile
              label="Deaths"
              color="var(--metric-deaths)"
              value={formatCompact(data?.deaths)}
              title={formatNumber(data?.deaths)}
              hint={data && `+${formatNumber(data.new_deaths_28d)} in the last 28 days`}
              isLoading={isLoading}
            />
            <StatTile
              label="Case fatality rate"
              value={formatPercent(fatality)}
              hint="Deaths ÷ confirmed cases"
              isLoading={isLoading}
            />
            <StatTile
              label="Incidence"
              value={formatNumber(incidence)}
              hint={population ? `Cases per 100,000 people (pop. ${formatCompact(population)})` : "Cases per 100,000 people"}
              isLoading={isLoading || info.isLoading}
            />
          </StatGrid>

          <CountryChart countryCode={code} />
          {code.toUpperCase() === "FR" && <FranceDepartments />}
        </>
      )}
    </Layout>
  );
};

export default Country;
