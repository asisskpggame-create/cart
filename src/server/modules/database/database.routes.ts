import { Router } from 'express';
import { databaseController } from './database.controller';

export const databaseRouter = Router();
// Synthetic repository diagnostics are never a production authentication API.
if (
  process.env.NODE_ENV === 'test' ||
  (process.env.NODE_ENV !== 'production' &&
    process.env.NODE_ENV !== 'staging' &&
    process.env.NODE_TEST_CONTEXT !== undefined) ||
  (process.env.NODE_ENV === 'development' && process.env.ENABLE_DEMO_DB_API === 'true')
) {
  databaseRouter.get('/db/status', databaseController.getDatabaseFoundationStatus);
  databaseRouter.post('/db/test-repository', databaseController.executeRepositoryAction);
}
