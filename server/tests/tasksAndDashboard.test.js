const request = require('supertest');
const app = require('../app');

const setupUserAndProject = async (name, email) => {
  const authRes = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'password123',
  });
  const token = authRes.body.token;

  const projRes = await request(app)
    .post('/api/projects')
    .set('Authorization', `Bearer ${token}`)
    .send({
      name: `${name} Project`,
      startDate: '2026-12-01',
      dueDate: '2026-12-31',
    });

  return { token, projectId: projRes.body.project._id };
};

describe('Task CRUD, Filtering, Ownership & Dashboard Stats APIs', () => {
  let userA;
  let userB;

  beforeEach(async () => {
    userA = await setupUserAndProject('Alice', 'alice@tasks.com');
    userB = await setupUserAndProject('Bob', 'bob@tasks.com');
  });

  it('creates tasks, updates status, filters, searches, sorts, and computes dashboard stats', async () => {
    // Create 3 tasks for User A
    const t1 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({
        title: 'Design database schema',
        project: userA.projectId,
        priority: 'High',
        status: 'Completed',
        dueDate: '2026-12-18',
      });
    expect(t1.statusCode).toBe(201);

    const t2 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({
        title: 'Build REST endpoints',
        project: userA.projectId,
        priority: 'Medium',
        status: 'In Progress',
        dueDate: '2026-12-20',
      });
    expect(t2.statusCode).toBe(201);

    const t3 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({
        title: 'Write API documentation',
        project: userA.projectId,
        priority: 'Low',
        status: 'To Do',
        dueDate: '2026-12-22',
      });
    expect(t3.statusCode).toBe(201);

    // Update t3 status
    const updateRes = await request(app)
      .put(`/api/tasks/${t3.body.task._id}`)
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ status: 'Completed' });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.task.status).toBe('Completed');

    // Filter by status=Completed
    const completedFilter = await request(app)
      .get('/api/tasks?status=Completed')
      .set('Authorization', `Bearer ${userA.token}`);
    expect(completedFilter.statusCode).toBe(200);
    expect(completedFilter.body.tasks).toHaveLength(2);

    // Filter by priority=Medium
    const priorityFilter = await request(app)
      .get('/api/tasks?priority=Medium')
      .set('Authorization', `Bearer ${userA.token}`);
    expect(priorityFilter.body.tasks).toHaveLength(1);
    expect(priorityFilter.body.tasks[0].title).toBe('Build REST endpoints');

    // Search by title
    const searchRes = await request(app)
      .get('/api/tasks?search=schema')
      .set('Authorization', `Bearer ${userA.token}`);
    expect(searchRes.body.tasks).toHaveLength(1);
    expect(searchRes.body.tasks[0].title).toBe('Design database schema');

    // Sort by dueDate_desc
    const sortedRes = await request(app)
      .get('/api/tasks?sort=dueDate_desc')
      .set('Authorization', `Bearer ${userA.token}`);
    expect(sortedRes.body.tasks[0].title).toBe('Write API documentation');

    // Dashboard stats verification (real MongoDB aggregation)
    const dashRes = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${userA.token}`);
    expect(dashRes.statusCode).toBe(200);
    expect(dashRes.body.stats).toMatchObject({
      totalProjects: 1,
      totalTasks: 3,
      completedTasks: 2,
      inProgressTasks: 1,
      pendingTasks: 0,
      completionPercentage: 67,
    });
    expect(dashRes.body.recentProjects).toHaveLength(1);
    expect(dashRes.body.recentTasks).toHaveLength(3);
  });

  it('prevents creating, reading, or deleting another user tasks and rejects invalid IDs', async () => {
    const t1 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({
        title: 'User A Private Task',
        project: userA.projectId,
        dueDate: '2026-12-20',
      });
    const taskId = t1.body.task._id;

    // User B tries to create a task in User A's project
    const crossProjectRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userB.token}`)
      .send({
        title: 'Unauthorized Task',
        project: userA.projectId,
        dueDate: '2026-12-20',
      });
    expect(crossProjectRes.statusCode).toBe(403);

    // User B tries to read User A's task
    const readRes = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${userB.token}`);
    expect(readRes.statusCode).toBe(403);

    // User B tries to delete User A's task
    const delRes = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${userB.token}`);
    expect(delRes.statusCode).toBe(403);

    // Invalid task ID
    const badIdRes = await request(app)
      .get('/api/tasks/12345')
      .set('Authorization', `Bearer ${userA.token}`);
    expect(badIdRes.statusCode).toBe(400);

    // Missing required fields
    const missingRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ description: 'Missing title, project, and dueDate' });
    expect(missingRes.statusCode).toBe(400);
  });
});
