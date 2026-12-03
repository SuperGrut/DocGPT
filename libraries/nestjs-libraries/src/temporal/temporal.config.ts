import type { ConfigService } from "@nestjs/config";

export interface TemporalSettings {
  address: string;
  namespace: string;
  apiKey?: string;
  tls: boolean;
}

export function temporalSettings(config: ConfigService): TemporalSettings {
  const apiKey = config.get<string>("TEMPORAL_API_KEY") || undefined;
  return {
    address: config.get<string>("TEMPORAL_ADDRESS") ?? "localhost:7233",
    namespace: config.get<string>("TEMPORAL_NAMESPACE") ?? "default",
    apiKey,
    tls: config.get<string>("TEMPORAL_TLS") === "true" || Boolean(apiKey), // Temporal Cloud needs TLS
  };
}

export const connectionOptions = (s: TemporalSettings) => ({
  address: s.address,
  apiKey: s.apiKey,
  tls: s.tls ? (true as const) : undefined,
});
