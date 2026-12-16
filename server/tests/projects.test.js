const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');

const registerAndGetToken = async (name, email) => {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'password123',
  });
  return res.body.token;
};

describe('Project CRUD & Ownership APIs', () => {
  let tokenUserA;
  let tokenUserB;

  beforeEach(async () => {
    tokenUserA = await registerAndGetToken('User A', 'usera@example.com');
    tokenUserB = await registerAndGetToken('User B', 'userb@example.com');
  });

  it('rejects unauthorized requests with 401', async () => {
    const res = await request(app).get('/api/projects');
    expect(res.statusCode).toBe(401);
  });

  it('creates, reads, updates, and deletes a project', async () => {
    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${tokenUserA}`)
      .send({
        name: 'Frigga Cloud Portal',
        description: 'Build portal dashboard',
        startDate: '2026-12-01',
        dueDate: '2026-12-30',
        status: 'Active',
      });

    expect(createRes.statusCode).toBe(201);
    const projectId = createRes.body.project._id;
    expect(createRes.body.project.name).toBe('Frigga Cloud Portal');

    const listRes = await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${tokenUserA}`);
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.projects).toHaveLength(1);

    const updateRes = await request(app)
      .put(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${tokenUserA}`)
      .send({
        name: 'Frigga Cloud Portal v2',
        status: 'Completed',
      });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.project.name).toBe('Frigga Cloud Portal v2');
    expect(updateRes.body.project.status).toBe('Completed');

    const deleteRes = await request(app)
      .delete(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${tokenUserA}`);
    expect(deleteRes.statusCode).toBe(200);

    const getAfterDelete = await request(app)
      .get(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${tokenUserA}`);
    expect(getAfterDelete.statusCode).toBe(404);
  });

  it('prevents accessing, updating, or deleting another user project (403)', async () => {
    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${tokenUserA}`)
      .send({
        name: 'Private Project',
        startDate: '2026-12-01',
        dueDate: '2026-12-20',
      });
    const projectId = createRes.body.project._id;

    const getRes = await request(app)
      .get(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${tokenUserB}`);
    expect(getRes.statusCode).toBe(403);

    const putRes = await request(app)
      .put(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${tokenUserB}`)
      .send({ name: 'Hacked' });
    expect(putRes.statusCode).toBe(403);

    const delRes = await request(app)
      .delete(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${tokenUserB}`);
    expect(delRes.statusCode).toBe(403);
  });

  it('validates missing fields, invalid dates, and invalid ObjectIds', async () => {
    const missingRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${tokenUserA}`)
      .send({ description: 'Missing name and dates' });
    expect(missingRes.statusCode).toBe(400);

    const badDateOrderRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${tokenUserA}`)
      .send({
        name: 'Bad Dates',
        startDate: '2026-12-25',
        dueDate: '2026-12-10',
      });
    expect(badDateOrderRes.statusCode).toBe(400);

    const badIdRes = await request(app)
      .get('/api/projects/not-a-valid-object-id')
      .set('Authorization', `Bearer ${tokenUserA}`);
    expect(badIdRes.statusCode).toBe(400);

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await request(app)
      .get(`/api/projects/${missingId}`)
      .set('Authorization', `Bearer ${tokenUserA}`);
    expect(notFoundRes.statusCode).toBe(404);
  });
});
