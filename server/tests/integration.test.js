import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';

const TEST_URI = process.env.TEST_MONGODB_URI;

/**
 * Set TEST_MONGODB_URI to a real MongoDB (e.g. docker compose mongo on 27017).
 * Example: mongodb://127.0.0.1:27017/smartleave_test
 */
describe.skipIf(!TEST_URI)('API integration (MongoDB)', () => {
  let app;
  let token;

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'integration-test-jwt-secret';
    process.env.MONGODB_URI = TEST_URI;

    await mongoose.connect(TEST_URI);
    await mongoose.connection.dropDatabase();
    const { createApp } = await import('../src/app.js');
    app = createApp();
  });

  afterAll(async () => {
    try {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.dropDatabase();
        await mongoose.disconnect();
      }
    } catch {
      /* ignore */
    }
  });

  it('register → login → me → create leave', async () => {
    const email = `u_${Date.now()}@test.dev`;

    const reg = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Integration User',
        email,
        password: 'secret12',
        department: 'QA',
        team: 'Test',
      })
      .expect(201);

    expect(reg.body.user.role).toBe('hr_admin');
    token = reg.body.token;

    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`).expect(200);
    expect(me.body.email).toBe(email);

    const start = new Date();
    start.setDate(start.getDate() + 10);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const leave = await request(app)
      .post('/api/leaves')
      .set('Authorization', `Bearer ${token}`)
      .send({
        type: 'annual',
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        reason: 'integration test',
      })
      .expect(201);

    expect(leave.body.leave).toBeTruthy();
    expect(['pending', 'approved']).toContain(leave.body.leave.status);
  });
});
