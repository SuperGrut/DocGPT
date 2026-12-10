type Config = { baseUrl: string; onUnauthorized?: () => void };

export const createFetch =
  ({ baseUrl, onUnauthorized }: Config) =>
  async (path: string, init: RequestInit = {}) => {
    const headers = new Headers(init.headers);
    if (!headers.has("Accept")) headers.set("Accept", "application/json");
    if (typeof init.body === "string" && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const res = await fetch(baseUrl + path, {
      credentials: "include",
      cache: "no-store",
      ...init,
      headers, 
    });

    if (res.status === 401 && onUnauthorized) {
      onUnauthorized();
      return new Promise<Response>(() => {});
    }
    return res;
  };

export const apiFetch = createFetch({
  baseUrl: process.env.NEXT_PUBLIC_BACKEND_URL!,
  onUnauthorized:
    typeof window === "undefined"
      ? undefined
      : () => window.location.assign("/login"),
});
