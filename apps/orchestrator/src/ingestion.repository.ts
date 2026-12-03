import { Injectable } from "@nestjs/common";
import type { IngestionStatus } from "@prisma/client";

import { PrismaService } from "@docgpt/nestjs-libraries/database/prisma/prisma.service"; // match your project

@Injectable()
export class IngestionRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** updateMany, not update: a document deleted mid-ingestion is simply a no-op. */
  setState(
    documentId: string,
    s: { status: IngestionStatus; stage: string | null; error: string | null },
  ) {
    return this.prisma.document.updateMany({
      where: { id: documentId },
      data: {
        ingestionStatus: s.status,
        ingestionStage: s.stage,
        ingestionError: s.error,
        ingestionUpdatedAt: new Date(),
      },
    });
  }

  /** Completed uploads whose ingestion never started (Temporal was down at /complete). */
  async findStuckPending(olderThan: Date, limit: number): Promise<string[]> {
    const rows = await this.prisma.document.findMany({
      where: {
        status: "READY",
        ingestionStatus: "PENDING",
        ingestionUpdatedAt: { lt: olderThan },
      },
      orderBy: { ingestionUpdatedAt: "asc" },
      select: { id: true },
      take: limit,
    });
    return rows.map((r) => r.id);
  }

  /** A workflow that was terminated or timed out never wrote FAILED. */
  async failStaleProcessing(olderThan: Date): Promise<number> {
    const { count } = await this.prisma.document.updateMany({
      where: {
        ingestionStatus: "PROCESSING",
        ingestionUpdatedAt: { lt: olderThan },
      },
      data: {
        ingestionStatus: "FAILED",
        ingestionStage: null,
        ingestionError: "Processing timed out. Please try again.",
        ingestionUpdatedAt: new Date(),
      },
    });
    return count;
  }
}
