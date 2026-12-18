import { useEffect, useState } from "react";

// Shared in-memory cache so components asking for the same URL
// (map, list, search bar...) trigger a single request.
const cache = new Map();

const load = (url) => {
  if (!cache.has(url)) {
    const request = fetch(url).then(async (response) => {
      if (!response.ok) {
        let message = `Request failed (${response.status})`;
        try {
          const body = await response.json();
          message = body.detail || message;
        } catch {
          // body is not JSON: keep the generic message
        }
        throw new Error(message);
      }
      return response.json();
    });
    request.catch(() => cache.delete(url));
    cache.set(url, request);
  }
  return cache.get(url);
};

export const useFetch = (url) => {
  const [state, setState] = useState({ data: null, isLoading: Boolean(url), error: null });

  useEffect(() => {
    if (!url) return undefined;
    let active = true;

    // Keep the previous data while loading to avoid layout jumps.
    setState((previous) => ({ ...previous, isLoading: true, error: null }));
    load(url).then(
      (data) => active && setState({ data, isLoading: false, error: null }),
      (error) => active && setState({ data: null, isLoading: false, error: error.message })
    );

    return () => {
      active = false;
    };
  }, [url]);

  return state;
};
