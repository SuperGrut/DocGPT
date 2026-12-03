import "reflect-metadata";
import { NestFactory } from "@nestjs/core";

import { OrchestratorModule } from "./app.module";

async function bootstrap() {
  // No HTTP server: this process only runs workers. Health is a tiny server inside WorkerService.
  const app = await NestFactory.createApplicationContext(OrchestratorModule);
  app.enableShutdownHooks();
}

bootstrap();
