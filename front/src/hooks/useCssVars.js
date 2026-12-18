import { useEffect, useState } from "react";

const read = (names) => {
  const style = getComputedStyle(document.documentElement);
  return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name).trim()]));
};

// Resolves theme CSS variables to concrete colors (for SVG libraries such as
// recharts) and re-reads them when the OS switches between light and dark.
export const useCssVars = (names) => {
  const key = names.join(",");
  const [values, setValues] = useState(() => read(names));

  useEffect(() => {
    const list = key.split(",");
    setValues(read(list));
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setValues(read(list));
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [key]);

  return values;
};
