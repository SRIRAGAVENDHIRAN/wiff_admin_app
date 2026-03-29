/**
 * Wiff API client - uses base URL from env.
 * Swagger: https://king-prawn-app-6c65g.ondigitalocean.app/swagger/v1/swagger.json
 */
const getBaseUrl = (): string => {
  const url = import.meta.env.VITE_WIFF_API_BASE_URL;
  if (!url) {
    throw new Error("VITE_WIFF_API_BASE_URL is not set. Add it to your .env file.");
  }
  return url.replace(/\/$/, ""); // no trailing slash
};

export const wiffApiBaseUrl = (): string => getBaseUrl();

export async function wiffFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const base = getBaseUrl();
  const url = path.startsWith("http") ? path : `${base}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Wiff API error ${res.status}: ${text || res.statusText}`);
  }
  const contentType = res.headers.get("content-type");
  if (contentType?.includes("application/json")) {
    return res.json() as Promise<T>;
  }
  return res.text() as unknown as T;
}
