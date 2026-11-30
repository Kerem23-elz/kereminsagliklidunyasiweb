import app from "./app";
import { logger } from "./lib/logger";

export default app;

const rawPort = process.env["PORT"];
const port = rawPort ? Number(rawPort) : 3001;

if (!rawPort) {
  logger.info("PORT env var not set, defaulting to 3001 (serverless mode)");
} else if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
} else {
  app.listen(port, (err) => {
    if (err) {
      logger.error({ err }, "Error listening on port");
      process.exit(1);
    }
    logger.info({ port }, "Server listening");
  });
}
