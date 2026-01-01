import { appCache, DEFAULT_TTL } from "../cache/cache";

const BASE_URL = "https://dummyjson.com";
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchJson = async ({
  path,
  params = {},
  signal,
  cacheKey,
  ttl = DEFAULT_TTL,
  useCache = true,
}) => {
  const url = new URL(`${BASE_URL}${path}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.append(key, value);
    }
  });

  const key = cacheKey || url.toString();
  if (useCache) {
    const cached = appCache.get(key);
    if (cached) return cached;
  }

  const maxAttempts = 3;
  let attempt = 0;
  let lastError;

  while (attempt < maxAttempts) {
    try {
      const response = await fetch(url.toString(), { signal });
      if (!response.ok) {
        const error = new Error(`Request failed with status ${response.status}`);
        error.status = response.status;
        throw error;
      }
      const data = await response.json();
      if (useCache) {
        appCache.set(key, data, ttl);
      }
      return data;
    } catch (error) {
      if (error.name === "AbortError") {
        throw error;
      }
      lastError = error;
      attempt += 1;
      if (attempt >= maxAttempts) break;
      const backoff = 250 * 2 ** (attempt - 1);
      await delay(backoff);
    }
  }

  throw lastError;
};

export { fetchJson, BASE_URL };
