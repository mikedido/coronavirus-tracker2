import { useState } from "react";
import styled from "styled-components";
import CountryList from "../components/CountryList";
import Layout from "../components/Layout";
import StatTile, { StatGrid } from "../components/StatTile";
import WorldMap, { MAP_METRICS } from "../components/WorldMap";
import { Card, CardHeader, CardTitle, ErrorState, Muted, Segmented } from "../components/ui";
import { API_URL } from "../config";
import { useFetch } from "../hooks/useFetch";
import { formatCompact, formatDate, formatNumber } from "../utils/format";

const Intro = styled.div`
  margin-bottom: 20px;

  h1 {
    font-size: 26px;
    font-weight: 700;
    letter-spacing: -0.02em;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr);
  gap: 16px;
  align-items: start;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`;

function Home() {
  const global = useFetch(`${API_URL}/global/daily`);
  const countries = useFetch(`${API_URL}/countries/daily`);
  const [mapMetric, setMapMetric] = useState("deaths");

  const world = global.data;

  return (
    <Layout>
      <Intro>
        <h1>Global overview</h1>
        <Muted>Reported to the World Health Organization up to {formatDate(world?.date_reported)}</Muted>
      </Intro>

      {global.error ? (
        <div style={{ marginBottom: 24 }}>
          <ErrorState message={global.error} />
        </div>
      ) : (
        <StatGrid>
          <StatTile
            label="Confirmed cases"
            color="var(--metric-confirmed)"
            value={formatCompact(world?.confirmed)}
            title={formatNumber(world?.confirmed)}
            hint="Since January 2020"
            isLoading={global.isLoading}
          />
          <StatTile
            label="Deaths"
            color="var(--metric-deaths)"
            value={formatCompact(world?.deaths)}
            title={formatNumber(world?.deaths)}
            hint="Since January 2020"
            isLoading={global.isLoading}
          />
          <StatTile
            label="New cases"
            color="var(--metric-confirmed)"
            value={formatCompact(world?.new_cases_28d)}
            title={formatNumber(world?.new_cases_28d)}
            hint="Last 28 days"
            isLoading={global.isLoading}
          />
          <StatTile
            label="New deaths"
            color="var(--metric-deaths)"
            value={formatNumber(world?.new_deaths_28d)}
            hint="Last 28 days"
            isLoading={global.isLoading}
          />
        </StatGrid>
      )}

      <Grid>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>{MAP_METRICS[mapMetric].label} by country</CardTitle>
              <Muted>Hover a country for details, click to open it</Muted>
            </div>
            <Segmented
              label="Map metric"
              options={[
                { value: "deaths", label: "Deaths", color: "var(--metric-deaths)" },
                { value: "confirmed", label: "Cases", color: "var(--metric-confirmed)" },
              ]}
              value={mapMetric}
              onChange={setMapMetric}
            />
          </CardHeader>
          {countries.error ? (
            <ErrorState message={countries.error} />
          ) : (
            <WorldMap countries={countries.data} isLoading={countries.isLoading} metric={mapMetric} />
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Countries</CardTitle>
          </CardHeader>
          {countries.error ? (
            <ErrorState message={countries.error} />
          ) : (
            <CountryList countries={countries.data} isLoading={countries.isLoading} />
          )}
        </Card>
      </Grid>
    </Layout>
  );
}

export default Home;
