const request = require('supertest');
const app = require('../app');

describe('Health & Authentication APIs', () => {
  describe('GET /api/health', () => {
    it('returns HTTP 200 and server status', async () => {
      const res = await request(app).get('/api/health');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toMatch(/TaskFlow API is running/i);
    });
  });

  describe('POST /api/auth/register', () => {
    it('registers a new user, hashes password, and returns a JWT without password', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'password123',
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user).toMatchObject({
        name: 'Alice Johnson',
        email: 'alice@example.com',
      });
      expect(res.body.user.password).toBeUndefined();
    });

    it('rejects duplicate email registration with 409', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'password123',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Duplicate',
        email: 'ALICE@example.com',
        password: 'password456',
      });

      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('rejects registration with missing required fields with 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Incomplete User',
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/login & GET /api/auth/me', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Bob Smith',
        email: 'bob@example.com',
        password: 'securePassword1',
      });
    });

    it('logs in with valid credentials and accesses /api/auth/me', async () => {
      const loginRes = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'securePassword1',
      });

      expect(loginRes.statusCode).toBe(200);
      expect(loginRes.body.token).toBeDefined();
      expect(loginRes.body.user.password).toBeUndefined();

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${loginRes.body.token}`);

      expect(meRes.statusCode).toBe(200);
      expect(meRes.body.user.email).toBe('bob@example.com');
      expect(meRes.body.user.password).toBeUndefined();
    });

    it('rejects invalid login credentials with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'wrongPassword',
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('blocks /api/auth/me without a valid token', async () => {
      const noTokenRes = await request(app).get('/api/auth/me');
      expect(noTokenRes.statusCode).toBe(401);

      const badTokenRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');
      expect(badTokenRes.statusCode).toBe(401);
    });
  });
});
