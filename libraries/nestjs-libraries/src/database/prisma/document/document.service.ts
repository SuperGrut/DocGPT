import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { FileStorageService } from "@docgpt/nestjs-libraries/storage/storage.service";
import { buildDocumentKey } from "@docgpt/nestjs-libraries/storage/storage.utils";
import { IngestionTrigger } from "@docgpt/nestjs-libraries/temporal/ingestion.trigger";
import { EntitlementsService } from "../billing/entitlements/entitlements.service"; // adjust the relative path
import { PrismaService } from "../prisma/prisma.service";

const UPLOAD_URL_TTL_SEC = 15 * 60;
const DOWNLOAD_URL_TTL_SEC = 5 * 60;

@Injectable()
export class DocumentService {
  private readonly logger = new Logger(DocumentService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly fileStorage: FileStorageService,
    private readonly config: ConfigService,
    private readonly entitlements: EntitlementsService,
    private readonly ingestion: IngestionTrigger,
  ) {}

  /** Hard ceiling for every plan. Keep it at least as large as the biggest plan's maxFileBytes. */
  private get maxBytes(): number {
    return this.config.get<number>("MAX_UPLOAD_BYTES") ?? 25 * 1024 * 1024;
  }

  /** Step 1: create the row, return a signed URL for the browser to PUT to. */
  async requestUpload(
    userId: string,
    file: { fileName: string; mimeType: string; sizeBytes: number },
  ) {
    if (file.sizeBytes <= 0 || file.sizeBytes > this.maxBytes) {
      throw new BadRequestException(`File must be 1 to ${this.maxBytes} bytes`);
    }

    // Plan limits (file size, number of documents). Throws a 402 with a code the UI can act on.
    await this.entitlements.assertCanUploadDocument(userId, file.sizeBytes);

    const key = buildDocumentKey(userId);

    // Row first: if this fails, nothing exists in storage yet, so nothing to clean up.
    const document = await this.prisma.document.create({
      data: {
        userId,
        fileName: file.fileName,
        mimeType: file.mimeType,
        storageProvider: this.fileStorage.getWriteProviderName(),
        storageKey: key,
        status: "UPLOADING",
      },
    });

    const target = await this.fileStorage.createUploadUrl({
      key,
      contentType: file.mimeType,
      maxBytes: file.sizeBytes,
      expiresInSec: UPLOAD_URL_TTL_SEC,
    });

    return { documentId: document.id, upload: target };
  }

  /** Step 2: client says the upload finished. Verify against storage, then start ingestion. */
  async completeUpload(documentId: string, userId: string) {
    const document = await this.findOwned(documentId, userId);
    if (document.status === "READY") return toView(document); // already completed: don't start a second run

    const info = await this.fileStorage.stat(document, document.storageKey);
    if (!info) {
      throw new BadRequestException("File has not been uploaded");
    }

    if (info.sizeBytes > this.maxBytes) {
      await this.fileStorage.delete(document, document.storageKey);
      await this.prisma.document.delete({ where: { id: document.id } });
      throw new BadRequestException("File exceeds the size limit");
    }

    const updated = await this.prisma.document.update({
      where: { id: document.id },
      data: {
        status: "READY",
        sizeBytes: info.sizeBytes,
        ingestionStatus: "PENDING",
        ingestionStage: null,
        ingestionError: null,
        ingestionUpdatedAt: new Date(),
      },
    });

    await this.startIngestion(updated.id);
    return toView(updated);
  }

  /** What the UI polls while a document is processing. */
  async getDocument(documentId: string, userId: string) {
    return toView(await this.findOwned(documentId, userId));
  }

  /** Re-run ingestion, for a failed document or after a pipeline change. */
  async reingest(documentId: string, userId: string) {
    const document = await this.findOwned(documentId, userId);
    if (document.status !== "READY")
      throw new BadRequestException("The upload isn't complete");
    if (document.ingestionStatus === "PROCESSING") {
      throw new ConflictException("This document is already being processed");
    }

    const updated = await this.prisma.document.update({
      where: { id: document.id },
      data: {
        ingestionStatus: "PENDING",
        ingestionStage: null,
        ingestionError: null,
        ingestionUpdatedAt: new Date(),
      },
    });

    await this.startIngestion(updated.id);
    return toView(updated);
  }

  async getDownloadUrl(documentId: string, userId: string) {
    const document = await this.findOwned(documentId, userId);

    return this.fileStorage.createDownloadUrl(document, document.storageKey, {
      expiresInSec: DOWNLOAD_URL_TTL_SEC,
      fileName: document.fileName,
    });
  }

  async deleteDocument(documentId: string, userId: string) {
    const document = await this.findOwned(documentId, userId);

    // Stop any running ingestion first, so it doesn't keep writing chunks for a document that's going away.
    await this.ingestion.cancel(document.id).catch((e: Error) => {
      this.logger.warn(
        `Could not cancel ingestion for ${document.id}: ${e.message}`,
      );
    });

    // Storage first (idempotent), then the row, so a failure never leaves an orphaned file.
    await this.fileStorage.delete(document, document.storageKey);
    await this.prisma.document.delete({ where: { id: document.id } });
  }

  /**
   * Never fails the upload: if Temporal is unreachable the document stays PENDING and the
   * orchestrator's sweeper starts it a few minutes later.
   */
  private async startIngestion(documentId: string) {
    try {
      await this.ingestion.start(documentId);
    } catch (e) {
      this.logger.error(
        `Could not start ingestion for ${documentId}; the sweeper will retry: ${(e as Error).message}`,
      );
    }
  }

  private async findOwned(documentId: string, userId: string) {
    const document = await this.prisma.document.findFirst({
      where: { id: documentId, userId },
    });
    if (!document) throw new NotFoundException("Document not found");
    return document;
  }
}

function toView(d: {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number | null;
  status: string;
  ingestionStatus: string;
  ingestionStage: string | null;
  ingestionError: string | null;
  createdAt: Date;
}) {
  return {
    id: d.id,
    fileName: d.fileName,
    mimeType: d.mimeType,
    sizeBytes: d.sizeBytes,
    status: d.status,
    ingestionStatus: d.ingestionStatus,
    ingestionStage: d.ingestionStage,
    ingestionError: d.ingestionError,
    createdAt: d.createdAt,
  };
}
