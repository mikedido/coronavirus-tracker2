import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as d3 from "d3";
import { geoData } from "./Map/data";
import { formatNumber } from "../utils/format";
import { Flag, Skeleton } from "./ui";
import { MapLegend, MapTooltip, MapWrapper, buildScale, rampSteps } from "./mapParts";

const WIDTH = 960;
const HEIGHT = 470;

export const MAP_METRICS = {
  deaths: buildScale("deaths", "Deaths", [1_000, 10_000, 50_000, 100_000, 500_000], rampSteps("seqd")),
  confirmed: buildScale("confirmed", "Confirmed cases", [10_000, 100_000, 1_000_000, 10_000_000, 50_000_000], rampSteps("seq")),
};

const features = geoData.features.filter((feature) => feature.id !== "ATA");
const projection = d3
  .geoNaturalEarth1()
  .fitSize([WIDTH, HEIGHT], { type: "FeatureCollection", features });
const pathGenerator = d3.geoPath().projection(projection);
const paths = features.map((feature) => ({
  id: feature.id,
  name: feature.properties?.name,
  d: pathGenerator(feature),
}));

const WorldMap = ({ countries, isLoading, metric = "deaths" }) => {
  const scale = MAP_METRICS[metric];
  const navigate = useNavigate();
  const wrapperRef = useRef(null);
  const [hover, setHover] = useState(null);

  const byCode = useMemo(() => {
    const map = new Map();
    (countries || []).forEach((country) => map.set(country.country_code, country));
    return map;
  }, [countries]);

  if (isLoading && !countries) {
    return <Skeleton $height="420px" />;
  }

  const onMove = (event, shape) => {
    const box = wrapperRef.current.getBoundingClientRect();
    setHover({ shape, x: event.clientX - box.left, y: event.clientY - box.top });
  };

  const hovered = hover && byCode.get(hover.shape.id);

  return (
    <>
      <MapWrapper ref={wrapperRef} onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={`World map of COVID-19 ${scale.label.toLowerCase()} by country`}>
          {paths.map((shape) => {
            const country = byCode.get(shape.id);
            return (
              <path
                key={shape.id}
                d={shape.d}
                style={{ fill: country ? scale.color(country[scale.key]) : "var(--no-data)" }}
                data-clickable={Boolean(country)}
                data-hovered={hover?.shape.id === shape.id}
                onMouseMove={(event) => onMove(event, shape)}
                onClick={() => country && navigate(`/country/${shape.id}`)}
              />
            );
          })}
        </svg>
        {hover && (
          <MapTooltip style={{ left: hover.x, top: hover.y }}>
            <header>
              <Flag code={hover.shape.id} size={20} />
              {hovered?.country_name || hover.shape.name}
            </header>
            {hovered ? (
              <dl className="tabular">
                <dt>Deaths</dt>
                <dd>{formatNumber(hovered.deaths)}</dd>
                <dt>Confirmed</dt>
                <dd>{formatNumber(hovered.confirmed)}</dd>
                <dt>Cases, last 28 days</dt>
                <dd>{formatNumber(hovered.new_cases_28d)}</dd>
              </dl>
            ) : (
              <span style={{ color: "var(--text-2)" }}>No data</span>
            )}
          </MapTooltip>
        )}
      </MapWrapper>
      <MapLegend aria-label={scale.label}>
        <li style={{ fontWeight: 500, color: "var(--text)" }}>{scale.label}</li>
        {scale.legend.map((item) => (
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
    </>
  );
};

export default WorldMap;
