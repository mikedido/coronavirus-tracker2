import { useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import styled from "styled-components";
import { FRANCE_API_URL } from "../config";
import { useFetch } from "../hooks/useFetch";
import { formatDate } from "../utils/format";
import { MapLegend, MapTooltip, MapWrapper, buildScale, rampSteps } from "./mapParts";
import { Card, CardHeader, CardTitle, ErrorState, Muted, Segmented, Skeleton } from "./ui";

const GEO_URL = `${process.env.PUBLIC_URL}/geo/france-departments.json`;
const OVERSEAS = ["971", "972", "973", "974", "976"];

// Rates come per 100,000 visits; show them as a share of visits.
const asPercent = (rate) => `${(rate / 1000).toFixed(rate < 1000 ? 2 : 1)}%`;
const formatRate = (rate) => (typeof rate === "number" ? asPercent(rate) : "—");

const INDICATORS = {
  er_visits: {
    ...buildScale("er_visits", "ER visits", [250, 500, 750, 1000, 1500], rampSteps("seqd"), asPercent),
    description: "Share of emergency room visits for suspected COVID-19",
    headline: "of ER visits were for suspected COVID-19",
  },
  hospitalisations: {
    ...buildScale("hospitalisations", "Hospitalisations", [500, 1000, 1500, 2500, 3500], rampSteps("seqd"), asPercent),
    description: "Share of hospitalisations after an ER visit due to suspected COVID-19",
    headline: "of hospitalisations after an ER visit were for suspected COVID-19",
  },
  sos_medecins: {
    ...buildScale("sos_medecins", "SOS Médecins", [500, 1000, 1500, 2500, 4000], rampSteps("seqd"), asPercent),
    description: "Share of SOS Médecins home visits for suspected COVID-19",
    headline: "of SOS Médecins visits were for suspected COVID-19",
  },
};

// Metropolitan France fills the map; overseas departments sit in a row of insets below it.
const WIDTH = 560;
const METRO_HEIGHT = 520;
const INSET_HEIGHT = 86;
const HEIGHT = METRO_HEIGHT + INSET_HEIGHT + 8;

const buildPaths = (geo) => {
  const metro = geo.features.filter((f) => !OVERSEAS.includes(f.id));
  const metroProjection = d3
    .geoConicConformal()
    .parallels([44, 49])
    .rotate([-3, 0])
    .fitExtent([[8, 8], [WIDTH - 8, METRO_HEIGHT - 8]], { type: "FeatureCollection", features: metro });
  const metroPath = d3.geoPath(metroProjection);

  const shapes = metro.map((f) => ({ id: f.id, name: f.properties.name, d: metroPath(f) }));
  const insets = OVERSEAS.map((code, i) => {
    const feature = geo.features.find((f) => f.id === code);
    if (!feature) return null;
    const width = WIDTH / OVERSEAS.length;
    const x = i * width;
    const y = METRO_HEIGHT + 8;
    const projection = d3.geoMercator().fitExtent([[x + 10, y + 6], [x + width - 10, y + INSET_HEIGHT - 20]], feature);
    shapes.push({ id: code, name: feature.properties.name, d: d3.geoPath(projection)(feature) });
    return { code, name: feature.properties.name, x, y, width };
  }).filter(Boolean);

  return { shapes, insets };
};

const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(240px, 2fr);
  gap: 24px;
  align-items: start;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
  }
`;

const Headline = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 12px;
  padding: 12px 14px;
  margin-bottom: 16px;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  font-size: 14px;

  strong {
    font-size: 20px;
    letter-spacing: -0.01em;
  }
`;

const Ranking = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 560px;
  overflow-y: auto;

  li {
    display: grid;
    grid-template-columns: 22px 1fr auto auto;
    align-items: center;
    gap: 10px;
    padding: 7px 4px;
    border-radius: 8px;
    font-size: 14px;
    cursor: default;
  }

  li[data-hovered="true"] {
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

`;

const TrendText = styled.span`
  color: var(--text-2);
  font-size: 12px;
  min-width: 52px;
  text-align: right;
  white-space: nowrap;
`;

const Source = styled.p`
  margin-top: 16px;
  color: var(--text-3);
  font-size: 12px;

  a {
    color: inherit;
  }
`;

const change = (indicator) => {
  const { value, previous } = indicator || {};
  if (typeof value !== "number" || typeof previous !== "number" || previous === 0) return null;
  return ((value - previous) / previous) * 100;
};

const Trend = ({ indicator }) => {
  const pct = change(indicator);
  if (pct === null) return <TrendText>—</TrendText>;
  const arrow = pct > 2 ? "▲" : pct < -2 ? "▼" : "→";
  return (
    <TrendText className="tabular" title="Change vs previous week">
      {arrow} {pct > 0 ? "+" : ""}
      {Math.round(pct)}%
    </TrendText>
  );
};

const FranceDepartments = () => {
  const activity = useFetch(`${FRANCE_API_URL}/departments`);
  const geo = useFetch(GEO_URL);
  const [indicatorKey, setIndicatorKey] = useState("er_visits");
  const [hover, setHover] = useState(null);
  const wrapperRef = useRef(null);

  const indicator = INDICATORS[indicatorKey];
  const paths = useMemo(() => (geo.data ? buildPaths(geo.data) : null), [geo.data]);
  const byCode = useMemo(() => {
    const map = new Map();
    (activity.data?.departments || []).forEach((d) => map.set(d.code, d));
    return map;
  }, [activity.data]);

  const ranking = useMemo(
    () =>
      (activity.data?.departments || [])
        .filter((d) => typeof d[indicatorKey].value === "number")
        .sort((a, b) => b[indicatorKey].value - a[indicatorKey].value),
    [activity.data, indicatorKey]
  );

  const onMove = (event, shape) => {
    const box = wrapperRef.current.getBoundingClientRect();
    setHover({ id: shape.id, name: shape.name, x: event.clientX - box.left, y: event.clientY - box.top });
  };

  const hovered = hover && byCode.get(hover.id);
  const national = activity.data?.national[indicatorKey];
  const error = activity.error || geo.error;

  return (
    <Card style={{ marginTop: 16 }}>
      <CardHeader>
        <div>
          <CardTitle>Right now in France, by department</CardTitle>
          <Muted>
            {activity.data
              ? `Week of ${formatDate(activity.data.week_start)} · ${indicator.description.charAt(0).toLowerCase()}${indicator.description.slice(1)}`
              : "Latest weekly data from Santé publique France"}
          </Muted>
        </div>
        <Segmented
          label="Indicator"
          options={Object.values(INDICATORS).map((i) => ({ value: i.key, label: i.label }))}
          value={indicatorKey}
          onChange={setIndicatorKey}
        />
      </CardHeader>

      {error ? (
        <ErrorState message={error} />
      ) : !activity.data || !paths ? (
        <Skeleton $height="520px" />
      ) : (
        <>
          <Headline>
            <span>France</span>
            <strong className="tabular">{formatRate(national?.value)}</strong>
            <span style={{ color: "var(--text-2)" }}>{indicator.headline}</span>
            <span style={{ marginLeft: "auto" }}>
              <Trend indicator={national} /> <span style={{ color: "var(--text-3)", fontSize: 12 }}>vs previous week</span>
            </span>
          </Headline>

          <Layout>
            <div>
              <MapWrapper ref={wrapperRef} onMouseLeave={() => setHover(null)}>
                <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={`Map of French departments: ${indicator.description}`}>
                  {paths.insets.map((inset) => (
                    <g key={inset.code}>
                      <rect
                        x={inset.x + 4}
                        y={inset.y}
                        width={inset.width - 8}
                        height={INSET_HEIGHT}
                        rx="8"
                        style={{ fill: "none", stroke: "var(--border)" }}
                      />
                      <text
                        x={inset.x + inset.width / 2}
                        y={inset.y + INSET_HEIGHT - 6}
                        textAnchor="middle"
                        style={{ fill: "var(--text-2)", fontSize: 11 }}
                      >
                        {inset.name}
                      </text>
                    </g>
                  ))}
                  {paths.shapes.map((shape) => {
                    const value = byCode.get(shape.id)?.[indicatorKey].value;
                    return (
                      <path
                        key={shape.id}
                        d={shape.d}
                        style={{ fill: typeof value === "number" ? indicator.color(value) : "var(--no-data)" }}
                        data-hovered={hover?.id === shape.id}
                        onMouseMove={(event) => onMove(event, shape)}
                      />
                    );
                  })}
                </svg>
                {hover && (
                  <MapTooltip style={{ left: hover.x, top: hover.y }}>
                    <header>
                      {hovered?.name || hover.name} <span style={{ color: "var(--text-3)", fontWeight: 400 }}>{hover.id}</span>
                    </header>
                    {hovered ? (
                      <dl className="tabular">
                        <dt>{indicator.label}</dt>
                        <dd>{formatRate(hovered[indicatorKey].value)}</dd>
                        <dt>Previous week</dt>
                        <dd>{formatRate(hovered[indicatorKey].previous)}</dd>
                        <dt>Change</dt>
                        <dd>
                          <Trend indicator={hovered[indicatorKey]} />
                        </dd>
                      </dl>
                    ) : (
                      <span style={{ color: "var(--text-2)" }}>No data</span>
                    )}
                  </MapTooltip>
                )}
              </MapWrapper>
              <MapLegend aria-label={indicator.label}>
                <li style={{ fontWeight: 500, color: "var(--text)" }}>{indicator.label}</li>
                {indicator.legend.map((item) => (
                  <li key={item.text}>
                    <i style={{ background: item.color }} />
                    {item.text}
                  </li>
                ))}
                <li>
                  <i style={{ background: "var(--no-data)" }} />
                  No data
                </li>
              </MapLegend>
            </div>

            <div>
              <Muted style={{ marginBottom: 8 }}>Highest this week</Muted>
              <Ranking>
                {ranking.map((department, index) => (
                  <li
                    key={department.code}
                    data-hovered={hover?.id === department.code}
                  >
                    <span className="rank tabular">{index + 1}</span>
                    <span className="name">
                      {department.name} <span style={{ color: "var(--text-3)" }}>{department.code}</span>
                    </span>
                    <span className="tabular">{formatRate(department[indicatorKey].value)}</span>
                    <Trend indicator={department[indicatorKey]} />
                  </li>
                ))}
              </Ranking>
            </div>
          </Layout>

          <Source>
            Data:{" "}
            <a href="https://odisse.santepubliquefrance.fr/explore/assets/covid-19-passages-aux-urgences-et-actes-sos-medecins-departement/">
              Santé publique France (OSCOUR® ER network, SOS Médecins)
            </a>
            . Department boundaries: IGN Admin Express via france-geojson, Licence Ouverte.
          </Source>
        </>
      )}
    </Card>
  );
};

export default FranceDepartments;
