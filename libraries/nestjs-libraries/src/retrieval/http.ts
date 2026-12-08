export async function postJson<T>(
  url: string,
  opts: { headers?: Record<string, string>; body: unknown; timeoutMs: number },
): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...opts.headers },
    body: JSON.stringify(opts.body),
    signal: AbortSignal.timeout(opts.timeoutMs),
  });
  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 200);
    throw new Error(`${url} returned ${res.status}: ${detail}`);
  }
  return (await res.json()) as T;
}
