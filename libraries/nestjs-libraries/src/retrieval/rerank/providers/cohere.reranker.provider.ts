import { ConfigService } from "@nestjs/config";

import { postJson } from "../../http";
import {
  RerankDoc,
  RerankResult,
  Reranker,
  RerankerProvider,
} from "../reranker.interface";

/** Hosted cross-encoder. Voyage and Jina have similar APIs and would be another small provider. */
@RerankerProvider({ provider: "cohere" })
export class CohereReranker extends Reranker {
  readonly name = "cohere";

  constructor(private readonly config: ConfigService) {
    super();
  }

  validate(): void {
    void this.config.getOrThrow<string>("COHERE_API_KEY");
  }

  async rerank(
    query: string,
    docs: RerankDoc[],
    topN: number,
  ): Promise<RerankResult[]> {
    const base =
      this.config.get<string>("COHERE_BASE_URL") ?? "https://api.cohere.com";
    const data = await postJson<{
      results: { index: number; relevance_score: number }[];
    }>(`${base}/v2/rerank`, {
      headers: {
        Authorization: `Bearer ${this.config.getOrThrow<string>("COHERE_API_KEY")}`,
      },
      timeoutMs: Number(this.config.get("RERANK_TIMEOUT_MS") ?? 8_000),
      body: {
        model: this.config.get<string>("COHERE_RERANK_MODEL") ?? "rerank-v3.5",
        query,
        documents: docs.map((d) => d.text),
        top_n: topN,
      },
    });
    return data.results.map((r) => ({
      id: docs[r.index].id,
      score: r.relevance_score,
    }));
  }
}
