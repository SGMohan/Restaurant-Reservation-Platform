import axios from "axios";

const DEFAULT_TIMEOUT = 15000;
const inFlightGetRequests = new Map();

export const isNetworkError = (error) => {
  if (!error) return false;
  if (typeof navigator !== "undefined" && !navigator.onLine) return true;
  return (
    error.code === "ECONNABORTED" ||
    error.code === "ERR_NETWORK" ||
    error.message === "Network Error" ||
    !error.response
  );
};

export const getFriendlyErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return "You appear to be offline. Please check your internet connection and retry.";
  }
  if (error?.code === "ECONNABORTED") {
    return "The request took too long. Your connection may be slow—please try again.";
  }
  if (!error?.response) {
    return "Unable to reach the server. Please check your connection and try again.";
  }
  return error.response?.data?.message || error.message || fallback;
};

export const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  timeout: DEFAULT_TIMEOUT,
});

// Retry transient GET errors once with a short backoff
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error?.config;
    const status = error?.response?.status;
    const isIdempotent = !config?.method || config.method.toLowerCase() === "get";
    const isRetryableStatus = !status || status === 502 || status === 503 || status === 504;

    if (
      config &&
      isIdempotent &&
      isRetryableStatus &&
      !config._retried &&
      (typeof navigator === "undefined" || navigator.onLine)
    ) {
      config._retried = true;
      await new Promise((resolve) => setTimeout(resolve, 600));
      return api.request(config);
    }

    return Promise.reject(error);
  }
);

/**
 * Deduplicates simultaneous identical GET requests so components share one promise.
 */
export const dedupedGet = (url, config = {}) => {
  const key = `${url}::${JSON.stringify(config.params || {})}::${config.headers?.Authorization || ""}`;
  if (inFlightGetRequests.has(key)) {
    return inFlightGetRequests.get(key);
  }

  const promise = api.get(url, config).finally(() => {
    inFlightGetRequests.delete(key);
  });

  inFlightGetRequests.set(key, promise);
  return promise;
};

// Simple localStorage cache helpers with TTL for instant repeat loads
export const readCache = (key, maxAgeMs = 5 * 60 * 1000) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.ts !== "number") return null;
    const isFresh = Date.now() - parsed.ts < maxAgeMs;
    return { data: parsed.data, isFresh, ts: parsed.ts };
  } catch {
    return null;
  }
};

export const writeCache = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify({ data, ts: Date.now() }));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
};
