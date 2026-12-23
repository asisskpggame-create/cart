import { Router } from 'express';
import { healthController } from './health.controller';
import { readiness } from './readiness';

export const healthRouter = Router();

healthRouter.get('/health', healthController.getHealth);
healthRouter.get('/ready', readiness);
healthRouter.get('/health/simulate-error', healthController.simulateError);
healthRouter.get('/foundation/status', healthController.getFoundationStatus);
