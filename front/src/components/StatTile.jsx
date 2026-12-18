import styled from "styled-components";
import { Dot, Skeleton } from "./ui";

export const StatGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;

const Tile = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.span`
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-2);
  font-size: 13px;
  font-weight: 500;
`;

const Value = styled.span`
  font-size: 28px;
  font-weight: 650;
  letter-spacing: -0.02em;
  line-height: 1.15;
`;

const Hint = styled.span`
  color: var(--text-3);
  font-size: 12px;
`;

const StatTile = ({ label, value, hint, color, title, isLoading }) => (
  <Tile>
    <Label>
      {color && <Dot $color={color} aria-hidden="true" />}
      {label}
    </Label>
    {isLoading ? (
      <Skeleton $height="32px" $width="60%" />
    ) : (
      <Value className="tabular" title={title}>
        {value}
      </Value>
    )}
    {hint && <Hint>{hint}</Hint>}
  </Tile>
);

export default StatTile;
