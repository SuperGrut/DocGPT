import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Client, Connection } from "@temporalio/client";

import { connectionOptions, temporalSettings } from "./temporal.config";

/** Connects lazily, so an API server still boots (and uploads still work) while Temporal is down. */
@Injectable()
export class TemporalClientService implements OnModuleDestroy {
  private connecting?: Promise<Client>;

  constructor(private readonly config: ConfigService) {}

  client(): Promise<Client> {
    this.connecting ??= this.connect().catch((e) => {
      this.connecting = undefined; // let the next call try again
      throw e;
    });
    return this.connecting;
  }

  private async connect(): Promise<Client> {
    const s = temporalSettings(this.config);
    const connection = await Connection.connect(connectionOptions(s));
    return new Client({ connection, namespace: s.namespace });
  }

  async onModuleDestroy() {
    const client = await this.connecting?.catch(() => undefined);
    await client?.connection.close();
  }
}
