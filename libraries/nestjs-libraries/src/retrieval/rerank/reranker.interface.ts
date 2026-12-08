import { Injectable } from "@nestjs/common";

export interface RerankDoc {
  id: string;
  text: string;
}

export interface RerankResult {
  id: string;
  /** Normalized to 0..1 where possible. The service sorts, so providers need not. */
  score: number;
}

export abstract class Reranker {
  abstract readonly name: string;
  /** false for the no-op provider: the stage is skipped and the fused order is kept. */
  readonly enabled: boolean = true;

  abstract rerank(
    query: string,
    docs: RerankDoc[],
    topN: number,
  ): Promise<RerankResult[]>;

  /** Called at boot for the selected provider. Throw if its config is missing. */
  validate(): void {}
}

export interface RerankerRegistration {
  target: any;
  provider: string;
}

export const RERANKER_METADATA = "document-reranker";

export function RerankerProvider(params: { provider: string }) {
  return function (target: any) {
    Injectable()(target);

    const existing: RerankerRegistration[] =
      Reflect.getMetadata(RERANKER_METADATA, Reranker) || [];

    if (existing.some((r) => r.provider === params.provider)) {
      throw new Error(`Duplicate reranker provider '${params.provider}'`);
    }

    existing.push({ target, provider: params.provider });

    Reflect.defineMetadata(RERANKER_METADATA, existing, Reranker);
  };
}
