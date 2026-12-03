import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';

let server;
let baseUrl;
let editorToken;

before(async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_only_jwt_secret_at_least_32_chars';
  editorToken = jwt.sign(
    { sub: '507f1f77bcf86cd799439011', email: 'editor@test.local', role: 'editor', name: 'Test Editor' },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe('GlowNest Backend API — Security, Validation, RBAC & Health', () => {
  it('GET /api/health reports database status honestly when disconnected', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();
    assert.equal(res.status, 503);
    assert.equal(body.status, 'disconnected');
    assert.equal(body.database, 'glownest');
    assert.equal(body.healthy, false);
  });

  it('rejects unauthorized requests to all protected admin routes with 401', async () => {
    const routes = [
      ['GET', '/api/auth/me'],
      ['GET', '/api/admin/stats'],
      ['GET', '/api/admin/articles'],
      ['POST', '/api/admin/articles'],
      ['GET', '/api/admin/categories'],
      ['POST', '/api/admin/categories'],
      ['GET', '/api/contact'],
      ['GET', '/api/newsletter/subscribers'],
      ['GET', '/api/newsletter/subscribers/export'],
    ];

    for (const [method, path] of routes) {
      const res = await fetch(`${baseUrl}${path}`, { method });
      const body = await res.json();
      assert.equal(res.status, 401, `${method} ${path} should return 401`);
      assert.equal(body.error, 'Authentication required.');
    }
  });

  it('enforces admin-only RBAC (403) on delete routes for editor role', async () => {
    const deleteRoutes = [
      '/api/admin/articles/507f1f77bcf86cd799439011',
      '/api/admin/categories/507f1f77bcf86cd799439011',
      '/api/contact/507f1f77bcf86cd799439011',
    ];

    for (const path of deleteRoutes) {
      const res = await fetch(`${baseUrl}${path}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${editorToken}` },
      });
      const body = await res.json();
      assert.equal(res.status, 403, `DELETE ${path} should return 403 for editor`);
      assert.equal(body.error, 'Insufficient permissions.');
    }
  });

  it('validates category creation payloads when authenticated', async () => {
    const res = await fetch(`${baseUrl}/api/admin/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${editorToken}`,
      },
      body: JSON.stringify({ name: 'A', slug: 'INVALID SLUG!' }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.error, 'Validation failed.');
  });

  it('rejects invalid login payloads with 400', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '', email: 'not-an-email', password: '' }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.error, 'Validation failed.');
    assert.ok(Array.isArray(body.details) && body.details.length >= 3);
  });

  it('rejects invalid contact submissions with 400', async () => {
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'bad', message: 'short' }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.error, 'Validation failed.');
    assert.ok(body.details.length >= 3);
  });

  it('rejects newsletter subscription without explicit consent', async () => {
    const res = await fetch(`${baseUrl}/api/newsletter/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'reader@example.com', consent: false }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.error, 'Validation failed.');
  });

  it('returns 404 for unknown API endpoints', async () => {
    const res = await fetch(`${baseUrl}/api/unknown-route`);
    const body = await res.json();
    assert.equal(res.status, 404);
    assert.equal(body.error, 'Endpoint not found.');
  });
});
