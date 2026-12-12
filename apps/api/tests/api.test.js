import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

import { createApp } from '../src/app.js';
import { storageService } from '../src/modules/applications/storageService.js';

let mongod;
let app;
let userAToken;
let userBToken;
let createdAppId;
let uploadedResumeUrl;

before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_jwt_secret_for_integration_suite';

  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
  app = createApp();
});

after(async () => {
  if (uploadedResumeUrl) {
    await storageService.deleteResume(uploadedResumeUrl).catch(() => {});
  }
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
});

test('Auth: register, login, and GET /api/auth/me', async () => {
  const regRes = await request(app).post('/api/auth/register').send({
    name: 'Abhay Sharma',
    email: 'abhay.test@example.com',
    password: 'StrongPassword123!',
  });

  assert.equal(regRes.status, 201);
  assert.ok(regRes.body.token);
  assert.equal(regRes.body.user.email, 'abhay.test@example.com');
  assert.equal(regRes.body.user.passwordHash, undefined);

  const loginRes = await request(app).post('/api/auth/login').send({
    email: 'abhay.test@example.com',
    password: 'StrongPassword123!',
  });
  assert.equal(loginRes.status, 200);
  userAToken = loginRes.body.token;

  const meRes = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${userAToken}`);
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.user.name, 'Abhay Sharma');

  // Second user for strict isolation testing
  const regB = await request(app).post('/api/auth/register').send({
    name: 'Other User',
    email: 'other.user@example.com',
    password: 'StrongPassword123!',
  });
  assert.equal(regB.status, 201);
  userBToken = regB.body.token;
});

test('Applications CRUD, search/filtering, and Kanban status/position update', async () => {
  const soonDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();
  const farDate = new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString();

  const create1 = await request(app)
    .post('/api/applications')
    .set('Authorization', `Bearer ${userAToken}`)
    .send({
      company: 'CrowdStrike',
      role: 'SOC Analyst Intern',
      status: 'Applied',
      workMode: 'Remote',
      priority: 'High',
      tags: ['SOC', 'SIEM', 'Splunk'],
      deadline: soonDate,
      notes: '### Prep\nCheck SPL queries.',
    });

  assert.equal(create1.status, 201);
  createdAppId = create1.body.application._id;

  const create2 = await request(app)
    .post('/api/applications')
    .set('Authorization', `Bearer ${userAToken}`)
    .send({
      company: 'Razorpay',
      role: 'Full-Stack Developer',
      status: 'Wishlist',
      workMode: 'Hybrid',
      priority: 'Medium',
      tags: ['React', 'Node.js'],
      deadline: farDate,
    });
  assert.equal(create2.status, 201);

  // Filter: search by tag "SOC"
  const searchRes = await request(app)
    .get('/api/applications?search=SOC&priority=High&workMode=Remote&dueSoon=true')
    .set('Authorization', `Bearer ${userAToken}`);
  assert.equal(searchRes.status, 200);
  assert.equal(searchRes.body.applications.length, 1);
  assert.equal(searchRes.body.applications[0].company, 'CrowdStrike');
  assert.equal(searchRes.body.stats.totalApplications, 2);

  // Update notes & details
  const updateRes = await request(app)
    .put(`/api/applications/${createdAppId}`)
    .set('Authorization', `Bearer ${userAToken}`)
    .send({ salaryRange: '₹50,000 / mo' });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.application.salaryRange, '₹50,000 / mo');

  // Kanban PATCH status & position
  const patchRes = await request(app)
    .patch(`/api/applications/${createdAppId}/status`)
    .set('Authorization', `Bearer ${userAToken}`)
    .send({ status: 'Interview', position: 0 });
  assert.equal(patchRes.status, 200);
  assert.equal(patchRes.body.application.status, 'Interview');
  assert.equal(patchRes.body.application.position, 0);
});

test('Strict user isolation across applications and uploaded PDF resumes', async () => {
  // User B cannot read User A's cards
  const listB = await request(app)
    .get('/api/applications')
    .set('Authorization', `Bearer ${userBToken}`);
  assert.equal(listB.status, 200);
  assert.equal(listB.body.applications.length, 0);

  // User B cannot update or delete User A's card
  const patchB = await request(app)
    .patch(`/api/applications/${createdAppId}/status`)
    .set('Authorization', `Bearer ${userBToken}`)
    .send({ status: 'Offer', position: 0 });
  assert.equal(patchB.status, 404);

  const deleteB = await request(app)
    .delete(`/api/applications/${createdAppId}`)
    .set('Authorization', `Bearer ${userBToken}`);
  assert.equal(deleteB.status, 404);
});

test('PDF resume upload validation, protected static serving, and cleanup on delete', async () => {
  // Reject non-PDF file
  const invalidUpload = await request(app)
    .post(`/api/applications/${createdAppId}/resume`)
    .set('Authorization', `Bearer ${userAToken}`)
    .attach('resume', Buffer.from('not a pdf'), {
      filename: 'malware.exe',
      contentType: 'application/octet-stream',
    });
  assert.equal(invalidUpload.status, 400);

  // Reject spoofed MIME with non-PDF magic bytes
  const fakePdfUpload = await request(app)
    .post(`/api/applications/${createdAppId}/resume`)
    .set('Authorization', `Bearer ${userAToken}`)
    .attach('resume', Buffer.from('NOT_REALLY_PDF_BYTES'), {
      filename: 'fake.pdf',
      contentType: 'application/pdf',
    });
  assert.equal(fakePdfUpload.status, 400);

  // Accept valid PDF
  const validPdfBuffer = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n');
  const validUpload = await request(app)
    .post(`/api/applications/${createdAppId}/resume`)
    .set('Authorization', `Bearer ${userAToken}`)
    .attach('resume', validPdfBuffer, {
      filename: 'Abhay_Sharma_SOC_Resume.pdf',
      contentType: 'application/pdf',
    });

  assert.equal(validUpload.status, 200);
  uploadedResumeUrl = validUpload.body.application.resume.fileUrl;
  assert.ok(uploadedResumeUrl.startsWith('/uploads/resumes/'));

  const diskPath = storageService.resolveLocalPath(uploadedResumeUrl);
  assert.equal(fs.existsSync(diskPath), true);

  // Owner can access static protected URL
  const ownerGetStatic = await request(app)
    .get(uploadedResumeUrl)
    .set('Authorization', `Bearer ${userAToken}`);
  assert.equal(ownerGetStatic.status, 200);
  assert.equal(ownerGetStatic.headers['content-type'], 'application/pdf');

  // Another user CANNOT access static protected URL
  const otherGetStatic = await request(app)
    .get(uploadedResumeUrl)
    .set('Authorization', `Bearer ${userBToken}`);
  assert.equal(otherGetStatic.status, 404);

  // Unauthenticated request rejected
  const unauthGetStatic = await request(app).get(uploadedResumeUrl);
  assert.equal(unauthGetStatic.status, 401);

  // Deleting application also cleans up resume file on disk
  const delRes = await request(app)
    .delete(`/api/applications/${createdAppId}`)
    .set('Authorization', `Bearer ${userAToken}`);
  assert.equal(delRes.status, 200);
  assert.equal(fs.existsSync(path.resolve(diskPath)), false);
  uploadedResumeUrl = null;
});

test('Seed script populates demo user and 8 realistic applications across all Kanban columns', async () => {
  const { seedDatabase } = await import('../seed.js');
  const { default: User } = await import('../src/modules/auth/User.js');
  const { default: Application } = await import('../src/modules/applications/Application.js');

  process.env.MONGO_URI = mongod.getUri();
  await seedDatabase({ closeConnection: false });

  const demoUser = await User.findOne({ email: 'abhay@abhay-sharma.com.np' });
  assert.ok(demoUser);
  assert.equal(demoUser.name, 'Abhay Sharma');

  const seededApps = await Application.find({ userId: demoUser._id });
  assert.equal(seededApps.length, 8);

  const statuses = new Set(seededApps.map((a) => a.status));
  for (const expectedStatus of ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected']) {
    assert.ok(statuses.has(expectedStatus), `Missing seeded status: ${expectedStatus}`);
  }
});
