export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Al-Hakeem Dental Clinic API',
    version: '1.0.0',
    description:
      'REST API for Al-Hakeem Dental Clinic — bilingual (AR/EN) appointment booking, dental EMR, FDI odontogram charting, treatment plans, tele-dentistry consultations, prescriptions, dental lab orders, Saudi VAT 15% billing, inventory, and clinic administration.',
  },
  servers: [{ url: '/api/v1', description: 'API v1' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  paths: {
    '/health': { get: { summary: 'Health check', tags: ['System'] } },
    '/auth/register': { post: { summary: 'Register a new patient account', tags: ['Auth'] } },
    '/auth/login': { post: { summary: 'Authenticate and receive JWT tokens', tags: ['Auth'] } },
    '/auth/refresh': { post: { summary: 'Rotate access token using refresh token', tags: ['Auth'] } },
    '/auth/me': { get: { summary: 'Get authenticated user profile', tags: ['Auth'], security: [{ bearerAuth: [] }] } },
    '/dashboard/summary': { get: { summary: 'Clinic KPI summary', tags: ['Dashboard'], security: [{ bearerAuth: [] }] } },
    '/services': { get: { summary: 'Public dental services catalog', tags: ['Services'] } },
    '/dentists': { get: { summary: 'Public dentists directory and shifts', tags: ['Dentists'] } },
    '/appointments': {
      get: { summary: 'List appointments', tags: ['Appointments'], security: [{ bearerAuth: [] }] },
      post: { summary: 'Create appointment with conflict check', tags: ['Appointments'], security: [{ bearerAuth: [] }] },
    },
    '/appointments/public': {
      post: { summary: 'Public patient booking request', tags: ['Appointments'] },
    },
    '/appointments/{id}/status': {
      patch: { summary: 'Update appointment status', tags: ['Appointments'], security: [{ bearerAuth: [] }] },
    },
    '/patients': {
      get: { summary: 'Search and list patients', tags: ['Patients'], security: [{ bearerAuth: [] }] },
      post: { summary: 'Create patient record', tags: ['Patients'], security: [{ bearerAuth: [] }] },
    },
    '/patients/{id}/odontogram': {
      get: { summary: 'Get patient 32-tooth FDI dental chart', tags: ['Patients'], security: [{ bearerAuth: [] }] },
      put: { summary: 'Upsert tooth condition in odontogram', tags: ['Patients'], security: [{ bearerAuth: [] }] },
    },
    '/treatments': {
      get: { summary: 'List treatment plans', tags: ['Treatments'], security: [{ bearerAuth: [] }] },
      post: { summary: 'Create multi-step treatment plan', tags: ['Treatments'], security: [{ bearerAuth: [] }] },
    },
    '/consultations': {
      get: { summary: 'List tele-dentistry consultations', tags: ['Consultations'], security: [{ bearerAuth: [] }] },
      post: { summary: 'Open consultation thread', tags: ['Consultations'], security: [{ bearerAuth: [] }] },
    },
    '/consultations/{id}/messages': {
      post: { summary: 'Send reply message in consultation', tags: ['Consultations'], security: [{ bearerAuth: [] }] },
    },
    '/prescriptions': {
      get: { summary: 'List dental prescriptions', tags: ['Prescriptions'], security: [{ bearerAuth: [] }] },
      post: { summary: 'Issue dental prescription', tags: ['Prescriptions'], security: [{ bearerAuth: [] }] },
    },
    '/lab-orders': {
      get: { summary: 'List dental lab orders', tags: ['Lab Orders'], security: [{ bearerAuth: [] }] },
      post: { summary: 'Create dental lab order', tags: ['Lab Orders'], security: [{ bearerAuth: [] }] },
    },
    '/invoices': {
      get: { summary: 'List invoices', tags: ['Billing'], security: [{ bearerAuth: [] }] },
      post: { summary: 'Create invoice with Saudi VAT 15%', tags: ['Billing'], security: [{ bearerAuth: [] }] },
    },
    '/invoices/{id}/payments': {
      post: { summary: 'Record full or partial payment', tags: ['Billing'], security: [{ bearerAuth: [] }] },
    },
    '/inventory': {
      get: { summary: 'List dental supplies and low-stock flags', tags: ['Inventory'], security: [{ bearerAuth: [] }] },
      post: { summary: 'Add inventory item', tags: ['Inventory'], security: [{ bearerAuth: [] }] },
    },
    '/admin/branches': { get: { summary: 'List branches and dental chairs', tags: ['Admin'] } },
    '/admin/audit-logs': { get: { summary: 'List audit logs', tags: ['Admin'], security: [{ bearerAuth: [] }] } },
  },
};
