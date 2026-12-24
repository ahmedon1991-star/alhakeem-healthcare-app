import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

describe('Al-Hakeem Dental API Smoke Tests', () => {
  it('GET /api/v1/health returns ok with SAR currency and 15% VAT', async () => {
    const res = await request(app).get('/api/v1/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'ok');
    assert.equal(res.body.data.currency, 'SAR');
    assert.equal(res.body.data.vatRate, 0.15);
  });

  it('GET /api/docs/openapi.json serves OpenAPI 3.0 specification', async () => {
    const res = await request(app).get('/api/docs/openapi.json');
    assert.equal(res.status, 200);
    assert.equal(res.body.openapi, '3.0.3');
    assert.ok(res.body.paths['/appointments']);
    assert.ok(res.body.paths['/patients/{id}/odontogram']);
  });

  it('protects private routes with 401 when no JWT is provided', async () => {
    const res = await request(app).get('/api/v1/patients');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'UNAUTHORIZED');
  });

  it('rejects invalid login payload with 400 validation error', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({ email: 'not-an-email' });
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'BAD_REQUEST');
  });

  it('returns 404 JSON for unknown route', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    assert.equal(res.status, 404);
    assert.equal(res.body.error.code, 'ROUTE_NOT_FOUND');
  });
});
