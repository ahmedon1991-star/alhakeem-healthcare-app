import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { corsOrigins, env } from './config/env';
import { apiRateLimiter } from './middleware/rateLimit';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { openApiSpec } from './docs/openapi';
import { authRouter } from './modules/auth/auth.routes';
import { dashboardRouter } from './modules/dashboard/dashboard.routes';
import { servicesRouter } from './modules/services/services.routes';
import { dentistsRouter } from './modules/dentists/dentists.routes';
import { patientsRouter } from './modules/patients/patients.routes';
import { appointmentsRouter } from './modules/appointments/appointments.routes';
import { treatmentsRouter } from './modules/treatments/treatments.routes';
import { consultationsRouter } from './modules/consultations/consultations.routes';
import { labOrdersRouter, prescriptionsRouter } from './modules/prescriptions/prescriptions.routes';
import { invoicesRouter } from './modules/invoices/invoices.routes';
import { inventoryRouter } from './modules/inventory/inventory.routes';
import { adminRouter } from './modules/admin/admin.routes';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: corsOrigins.length > 0 ? corsOrigins : true,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(apiRateLimiter);

  app.get('/api/docs/openapi.json', (_req, res) => {
    res.json(openApiSpec);
  });

  const v1 = express.Router();
  v1.get('/health', (_req, res) => {
    res.json({
      success: true,
      data: {
        status: 'ok',
        service: 'alhakeem-dental-api',
        currency: env.CLINIC_CURRENCY,
        vatRate: env.CLINIC_VAT_RATE,
        timestamp: new Date().toISOString(),
      },
    });
  });

  v1.use('/auth', authRouter);
  v1.use('/dashboard', dashboardRouter);
  v1.use('/services', servicesRouter);
  v1.use('/dentists', dentistsRouter);
  v1.use('/patients', patientsRouter);
  v1.use('/appointments', appointmentsRouter);
  v1.use('/treatments', treatmentsRouter);
  v1.use('/consultations', consultationsRouter);
  v1.use('/prescriptions', prescriptionsRouter);
  v1.use('/lab-orders', labOrdersRouter);
  v1.use('/invoices', invoicesRouter);
  v1.use('/inventory', inventoryRouter);
  v1.use('/admin', adminRouter);

  app.use('/api/v1', v1);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
