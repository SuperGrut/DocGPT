import { Injectable } from "@nestjs/common";
import {
  WorkflowExecutionAlreadyStartedError,
  WorkflowNotFoundError,
} from "@temporalio/client";

import { TemporalClientService } from "./temporal.client";
import { TASK_QUEUES, WORKFLOWS, ingestWorkflowId } from "./temporal.constants";

/** The only thing the API knows about how ingestion runs. */
export abstract class IngestionTrigger {
  /** Start ingestion for a document. A no-op if it is already running. */
  abstract start(documentId: string): Promise<void>;
  /** Stop ingestion, for example because the document is being deleted. A no-op if nothing runs. */
  abstract cancel(documentId: string): Promise<void>;
}

@Injectable()
export class TemporalIngestionTrigger extends IngestionTrigger {
  constructor(private readonly temporal: TemporalClientService) {
    super();
  }

  async start(documentId: string): Promise<void> {
    const client = await this.temporal.client();
    try {
      await client.workflow.start(WORKFLOWS.ingestDocument, {
        taskQueue: TASK_QUEUES.light,
        workflowId: ingestWorkflowId(documentId),
        args: [documentId],
        workflowExecutionTimeout: "12 hours",
      });
    } catch (e) {
      if (e instanceof WorkflowExecutionAlreadyStartedError) return; // already running
      throw e;
    }
  }

  async cancel(documentId: string): Promise<void> {
    const client = await this.temporal.client();
    try {
      await client.workflow.getHandle(ingestWorkflowId(documentId)).cancel();
    } catch (e) {
      if (e instanceof WorkflowNotFoundError) return; // finished or never started
      throw e;
    }
  }
}
