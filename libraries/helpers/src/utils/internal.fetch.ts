import { cookies } from "next/headers";
import { createFetch } from "./custom.fetch.func";

export const internalFetch = async (url: string, options: RequestInit = {}) => {
  const headers = new Headers(options.headers);
  headers.set("Cookie", (await cookies()).toString());

  return createFetch({ baseUrl: process.env.BACKEND_INTERNAL_URL! })(url, {
    ...options,
    headers,
  });
}; 
