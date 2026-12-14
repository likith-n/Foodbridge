const { test, before, after } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test-secret';
const app = require('../app');

let mongo, donor, ngoA, ngoB;
const auth = (token) => ({ Authorization: `Bearer ${token}` });
const inOneHour = () => new Date(Date.now() + 3600_000).toISOString();

async function register(name, role) {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, role, email: `${name}@test.com`, password: 'secret123' });
  return res.body.token;
}

const postFood = (token, expiresAt = inOneHour()) =>
  request(app)
    .post('/api/donations')
    .set(auth(token))
    .send({ item: 'Rice', quantity: '10 plates', address: 'MG Road', expiresAt });

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  donor = await register('donor', 'donor');
  ngoA = await register('ngoa', 'receiver');
  ngoB = await register('ngob', 'receiver');
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

test('only one of two simultaneous claims succeeds', async () => {
  const { body } = await postFood(donor);
  const results = await Promise.all(
    [ngoA, ngoB].map((t) => request(app).patch(`/api/donations/${body._id}/claim`).set(auth(t)))
  );
  assert.deepStrictEqual(results.map((r) => r.status).sort(), [200, 409]);
});

test('expired food cannot be posted', async () => {
  const res = await postFood(donor, new Date(Date.now() - 1000).toISOString());
  assert.strictEqual(res.status, 400);
});

test('a receiver cannot post food', async () => {
  assert.strictEqual((await postFood(ngoA)).status, 403);
});

test('requests without a token are rejected', async () => {
  assert.strictEqual((await request(app).get('/api/donations')).status, 401);
});

test('duplicate email is rejected', async () => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'x', role: 'donor', email: 'donor@test.com', password: 'secret123' });
  assert.strictEqual(res.status, 409);
});

test('owner can cancel own available donation', async () => {
  const { body } = await postFood(donor);
  const res = await request(app)
    .patch(`/api/donations/${body._id}/cancel`)
    .set(auth(donor));
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.status, 'cancelled');
});

test('another donor is rejected when cancelling and donation stays available', async () => {
  const { body } = await postFood(donor);
  const otherDonor = await register('otherdonor', 'donor');
  const res = await request(app)
    .patch(`/api/donations/${body._id}/cancel`)
    .set(auth(otherDonor));
  assert.strictEqual(res.status, 409);
  const donation = await (require('mongoose')).model('Donation').findById(body._id);
  assert.strictEqual(donation.status, 'available');
});

test('donor cannot cancel after a claim', async () => {
  const { body } = await postFood(donor);
  await request(app)
    .patch(`/api/donations/${body._id}/claim`)
    .set(auth(ngoA));
  const res = await request(app)
    .patch(`/api/donations/${body._id}/cancel`)
    .set(auth(donor));
  assert.strictEqual(res.status, 409);
});
