/**
 * Single place that reads/writes the JWT. The backend issues one access token
 * (no refresh token), stored in localStorage, so every accessor is guarded
 * for SSR (no window on the server).
 */

const ACCESS_KEY = "authToken";

const isBrowser = () => typeof window !== "undefined";

export const getAccessToken = (): string | null =>
  isBrowser() ? localStorage.getItem(ACCESS_KEY) : null;

export const hasAccessToken = (): boolean => !!getAccessToken();

export const setToken = (access: string) => {
  if (!isBrowser()) return;
  localStorage.setItem(ACCESS_KEY, access);
};

export const clearTokens = () => {
  if (!isBrowser()) return;
  localStorage.removeItem(ACCESS_KEY);
};
