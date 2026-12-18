import styled, { keyframes } from "styled-components";

export const Card = styled.section`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 20px;
  min-width: 0;
`;

export const CardHeader = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
`;

export const CardTitle = styled.h2`
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
`;

export const Muted = styled.p`
  color: var(--text-2);
  font-size: 13px;
`;

const shimmer = keyframes`
  from { background-position: 100% 0; }
  to { background-position: -100% 0; }
`;

export const Skeleton = styled.div`
  width: ${({ $width }) => $width || "100%"};
  height: ${({ $height }) => $height || "16px"};
  border-radius: var(--radius-sm);
  background: linear-gradient(
    90deg,
    var(--surface-2) 0%,
    var(--border) 50%,
    var(--surface-2) 100%
  );
  background-size: 200% 100%;
  animation: ${shimmer} 1.4s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const SegmentedRoot = styled.div`
  display: inline-flex;
  padding: 3px;
  gap: 2px;
  background: var(--surface-2);
  border-radius: 10px;
`;

const SegmentedButton = styled.button`
  border: 0;
  cursor: pointer;
  padding: 5px 12px;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 500;
  color: ${({ $active }) => ($active ? "var(--text)" : "var(--text-2)")};
  background: ${({ $active }) => ($active ? "var(--surface)" : "transparent")};
  box-shadow: ${({ $active }) => ($active ? "0 1px 2px rgba(0,0,0,0.12)" : "none")};
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: background 120ms, color 120ms;

  &:hover {
    color: var(--text);
  }
`;

export const Dot = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${({ $color }) => $color};
  flex: none;
`;

export const Segmented = ({ options, value, onChange, label }) => (
  <SegmentedRoot role="radiogroup" aria-label={label}>
    {options.map((option) => (
      <SegmentedButton
        key={option.value}
        type="button"
        role="radio"
        aria-checked={option.value === value}
        $active={option.value === value}
        onClick={() => onChange(option.value)}
      >
        {option.color && <Dot $color={option.color} aria-hidden="true" />}
        {option.label}
      </SegmentedButton>
    ))}
  </SegmentedRoot>
);

const FlagImage = styled.img`
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => Math.round(($size * 3) / 4)}px;
  object-fit: cover;
  border-radius: 3px;
  flex: none;
  background: var(--surface-2);
  /* keeps white flag stripes visible on light surfaces */
  box-shadow: 0 0 0 1px var(--border);
`;

export const Flag = ({ code, size = 24 }) =>
  code && code !== "XX" ? (
    <FlagImage
      $size={size}
      src={`https://flagsapi.com/${code}/flat/${size > 32 ? 64 : 32}.png`}
      alt=""
      loading="lazy"
      onError={(event) => {
        event.currentTarget.style.visibility = "hidden";
      }}
    />
  ) : (
    <FlagImage as="span" $size={size} aria-hidden="true" />
  );

const ErrorBox = styled.div`
  padding: 16px;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  color: var(--text-2);
  font-size: 14px;
`;

export const ErrorState = ({ message }) => (
  <ErrorBox role="alert">
    <strong style={{ color: "var(--text)" }}>Couldn’t load data.</strong> {message}
  </ErrorBox>
);
