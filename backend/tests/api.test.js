const request = require('supertest');
const app = require('../app');
require('./setup');

const registerUser = async (overrides = {}) => {
  const payload = {
    name: 'Alex Morgan',
    email: 'alex@example.com',
    password: 'password123',
    ...overrides,
  };
  return request(app).post('/api/auth/register').send(payload);
};

describe('CareerTrack API - Auth, Jobs, Stats & Profile', () => {
  describe('1-3 & 10. Authentication & Unauthorized Access', () => {
    it('registers a new user and never exposes password', async () => {
      const res = await registerUser();
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('alex@example.com');
      expect(res.body.user.password).toBeUndefined();
    });

    it('rejects duplicate email registration with 409', async () => {
      await registerUser();
      const res = await registerUser();
      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('logs in an existing user with valid credentials', async () => {
      await registerUser();
      const res = await request(app).post('/api/auth/login').send({
        email: 'alex@example.com',
        password: 'password123',
      });
      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.password).toBeUndefined();
    });

    it('rejects invalid login credentials with 401', async () => {
      await registerUser();
      const res = await request(app).post('/api/auth/login').send({
        email: 'alex@example.com',
        password: 'wrongpassword',
      });
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('blocks unauthorized access to private routes', async () => {
      const resJobs = await request(app).get('/api/jobs');
      expect(resJobs.status).toBe(401);

      const resMe = await request(app).get('/api/auth/me');
      expect(resMe.status).toBe(401);

      const resInvalid = await request(app)
        .get('/api/users/profile')
        .set('Authorization', 'Bearer invalid.jwt.token');
      expect(resInvalid.status).toBe(401);
    });
  });

  describe('4-9. Job Applications CRUD, Search/Filter, Ownership & Dashboard Stats', () => {
    let token;
    let otherToken;

    beforeEach(async () => {
      const user1 = await registerUser({ email: 'user1@example.com' });
      token = user1.body.token;
      const user2 = await registerUser({ name: 'Jordan Lee', email: 'user2@example.com' });
      otherToken = user2.body.token;
    });

    it('creates, views, edits, and deletes a job application', async () => {
      // Create
      const createRes = await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${token}`)
        .send({
          companyName: 'Linear',
          jobTitle: 'Full Stack Engineer',
          location: 'San Francisco, CA',
          jobType: 'Remote',
          applicationDate: '2026-10-01',
          status: 'Applied',
          jobUrl: 'https://linear.app/careers',
          recruiterName: 'Sam',
          recruiterEmail: 'sam@linear.app',
          notes: 'Submitted portfolio',
        });

      expect(createRes.status).toBe(201);
      const jobId = createRes.body.job._id;
      expect(createRes.body.job.companyName).toBe('Linear');

      // View all & single
      const listRes = await request(app)
        .get('/api/jobs')
        .set('Authorization', `Bearer ${token}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body.count).toBe(1);

      const singleRes = await request(app)
        .get(`/api/jobs/${jobId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(singleRes.status).toBe(200);
      expect(singleRes.body.job.jobTitle).toBe('Full Stack Engineer');

      // Edit status & notes
      const updateRes = await request(app)
        .put(`/api/jobs/${jobId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'Interview', notes: 'Technical screen scheduled' });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.job.status).toBe('Interview');

      // Cross-user access denied
      const forbiddenRes = await request(app)
        .get(`/api/jobs/${jobId}`)
        .set('Authorization', `Bearer ${otherToken}`);
      expect(forbiddenRes.status).toBe(403);

      // Invalid MongoDB ID returns 400
      const badIdRes = await request(app)
        .get('/api/jobs/not-a-valid-id')
        .set('Authorization', `Bearer ${token}`);
      expect(badIdRes.status).toBe(400);

      // Delete
      const deleteRes = await request(app)
        .delete(`/api/jobs/${jobId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(deleteRes.status).toBe(200);

      const afterDeleteRes = await request(app)
        .get(`/api/jobs/${jobId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(afterDeleteRes.status).toBe(404);
    });

    it('searches, filters, sorts, and computes dashboard stats accurately', async () => {
      const jobsToCreate = [
        { companyName: 'Stripe', jobTitle: 'Backend Engineer', status: 'Applied', jobType: 'Hybrid', applicationDate: '2026-10-01' },
        { companyName: 'Notion', jobTitle: 'Product Engineer', status: 'Interview', jobType: 'Remote', applicationDate: '2026-10-05' },
        { companyName: 'Vercel', jobTitle: 'Frontend Developer', status: 'Selected', jobType: 'Remote', applicationDate: '2026-10-10' },
        { companyName: 'Figma', jobTitle: 'Design Engineer', status: 'Rejected', jobType: 'On-site', applicationDate: '2026-10-03' },
      ];

      for (const job of jobsToCreate) {
        await request(app)
          .post('/api/jobs')
          .set('Authorization', `Bearer ${token}`)
          .send(job);
      }

      // Search by company/title
      const searchRes = await request(app)
        .get('/api/jobs?search=notion')
        .set('Authorization', `Bearer ${token}`);
      expect(searchRes.status).toBe(200);
      expect(searchRes.body.count).toBe(1);
      expect(searchRes.body.jobs[0].companyName).toBe('Notion');

      // Filter by status
      const filterRes = await request(app)
        .get('/api/jobs?status=Selected')
        .set('Authorization', `Bearer ${token}`);
      expect(filterRes.status).toBe(200);
      expect(filterRes.body.count).toBe(1);
      expect(filterRes.body.jobs[0].companyName).toBe('Vercel');

      // Sort oldest first
      const sortRes = await request(app)
        .get('/api/jobs?sort=oldest')
        .set('Authorization', `Bearer ${token}`);
      expect(sortRes.status).toBe(200);
      expect(sortRes.body.jobs[0].companyName).toBe('Stripe');

      // Dashboard stats
      const statsRes = await request(app)
        .get('/api/jobs/stats')
        .set('Authorization', `Bearer ${token}`);
      expect(statsRes.status).toBe(200);
      expect(statsRes.body.stats).toEqual({
        total: 4,
        applied: 1,
        interview: 1,
        selected: 1,
        rejected: 1,
      });
      expect(statsRes.body.recentJobs.length).toBe(4);
    });
  });

  describe('User Profile Management', () => {
    it('views profile, updates name/email, and changes password', async () => {
      const reg = await registerUser({ email: 'profile@example.com' });
      const token = reg.body.token;

      const profileRes = await request(app)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${token}`);
      expect(profileRes.status).toBe(200);
      expect(profileRes.body.user.email).toBe('profile@example.com');

      const updateRes = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Alex Updated', email: 'alex.updated@example.com' });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.user.name).toBe('Alex Updated');

      const pwRes = await request(app)
        .put('/api/users/change-password')
        .set('Authorization', `Bearer ${token}`)
        .send({ currentPassword: 'password123', newPassword: 'newpassword456' });
      expect(pwRes.status).toBe(200);

      const loginNewPw = await request(app)
        .post('/api/auth/login')
        .send({ email: 'alex.updated@example.com', password: 'newpassword456' });
      expect(loginNewPw.status).toBe(200);
    });
  });
});
