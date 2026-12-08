import { ConfigService } from "@nestjs/config";

import { postJson } from "../../http";
import {
  RerankDoc,
  RerankResult,
  Reranker,
  RerankerProvider,
} from "../reranker.interface";

/**
 * Self-hosted cross-encoder behind Hugging Face text-embeddings-inference, for example:
 *   docker run -p 8080:80 ghcr.io/huggingface/text-embeddings-inference:cpu-latest --model-id BAAI/bge-reranker-v2-m3
 */
@RerankerProvider({ provider: "tei" })
export class TeiReranker extends Reranker {
  readonly name = "tei";

  constructor(private readonly config: ConfigService) {
    super();
  }

  validate(): void {
    void this.config.getOrThrow<string>("RERANK_BASE_URL");
  }

  async rerank(query: string, docs: RerankDoc[]): Promise<RerankResult[]> {
    const apiKey = this.config.get<string>("RERANK_API_KEY");
    const data = await postJson<{ index: number; score: number }[]>(
      `${this.config.getOrThrow<string>("RERANK_BASE_URL")}/rerank`,
      {
        headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : {},
        timeoutMs: Number(this.config.get("RERANK_TIMEOUT_MS") ?? 15_000), // CPU inference is slower
        body: {
          query,
          texts: docs.map((d) => d.text),
          raw_scores: false,
          truncate: true,
        },
      },
    );
    return data.map((r) => ({ id: docs[r.index].id, score: r.score }));
  }
}
