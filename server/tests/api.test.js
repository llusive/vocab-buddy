import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../app.js';
import Flashcard from '../models/flashcard.js';
import User from '../models/user.js';

let mongoServer;

const createUser = async (emailAddress = 'test@example.com') => {
  const response = await request(app)
    .post('/api/users/create')
    .send({
      firstName: 'Test',
      lastName: 'User',
      emailAddress,
      password: 'test-password'
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.data.password, undefined);
  return response.body.data;
};

before(async () => {
  process.env.JWT_SECRET = 'test-jwt-secret';
  process.env.NODE_ENV = 'test';

  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

beforeEach(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.syncIndexes();
});

after(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

test('logs in, protects profile updates, and logs out', async () => {
  const user = await createUser();
  const agent = request.agent(app);

  const login = await agent
    .post('/api/users/login')
    .send({
      emailAddress: user.emailAddress,
      password: 'test-password'
    });

  assert.equal(login.status, 200);
  assert.equal(login.body.data.password, undefined);
  assert.ok(login.headers['set-cookie']);

  const unauthorizedCurrentUser = await request(app).get('/api/users/me');
  assert.equal(unauthorizedCurrentUser.status, 401);

  const currentUser = await agent.get('/api/users/me');
  assert.equal(currentUser.status, 200);
  assert.equal(currentUser.body.data._id, user._id);
  assert.equal(currentUser.body.data.password, undefined);

  const wrongLogin = await request(app)
    .post('/api/users/login')
    .send({
      emailAddress: user.emailAddress,
      password: 'wrong-password'
    });

  assert.equal(wrongLogin.status, 401);

  const unauthorized = await request(app)
    .patch(`/api/users/${user._id}`)
    .send({ firstName: 'Unauthorized' });

  assert.equal(unauthorized.status, 401);

  const update = await agent
    .patch(`/api/users/${user._id}`)
    .send({ firstName: 'Updated' });

  assert.equal(update.status, 200);
  assert.equal(update.body.data.firstName, 'Updated');
  assert.equal(update.body.data.password, undefined);

  const logout = await agent.post('/api/users/logout');
  assert.equal(logout.status, 200);

  const afterLogout = await agent
    .patch(`/api/users/${user._id}`)
    .send({ firstName: 'After logout' });

  assert.equal(afterLogout.status, 401);
});

test('rejects profile updates for a different authenticated user', async () => {
  const user = await createUser();
  const otherUser = await createUser('other@example.com');
  const agent = request.agent(app);

  await agent
    .post('/api/users/login')
    .send({
      emailAddress: user.emailAddress,
      password: 'test-password'
    });

  const response = await agent
    .patch(`/api/users/${otherUser._id}`)
    .send({ firstName: 'Forbidden' });

  assert.equal(response.status, 403);
});

test('returns errors for duplicate emails and invalid profile fields', async () => {
  const user = await createUser();
  const duplicate = await request(app)
    .post('/api/users/create')
    .send({
      firstName: 'Duplicate',
      lastName: 'User',
      emailAddress: user.emailAddress,
      password: 'test-password'
    });

  assert.equal(duplicate.status, 409);

  const agent = request.agent(app);
  await agent
    .post('/api/users/login')
    .send({
      emailAddress: user.emailAddress,
      password: 'test-password'
    });

  const invalidProfile = await agent
    .patch(`/api/users/${user._id}`)
    .send({ firstName: '' });

  assert.equal(invalidProfile.status, 400);
});

test('updates a password through the dedicated endpoint', async () => {
  const user = await createUser();
  const agent = request.agent(app);

  await agent
    .post('/api/users/login')
    .send({
      emailAddress: user.emailAddress,
      password: 'test-password'
    });

  const response = await agent
    .patch(`/api/users/${user._id}/password`)
    .send({
      currentPassword: 'test-password',
      newPassword: 'new-password'
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.data.password, undefined);

  const missingField = await agent
    .patch(`/api/users/${user._id}/password`)
    .send({ currentPassword: 'new-password' });

  assert.equal(missingField.status, 400);

  const wrongPassword = await agent
    .patch(`/api/users/${user._id}/password`)
    .send({
      currentPassword: 'test-password',
      newPassword: 'another-password'
    });

  assert.equal(wrongPassword.status, 401);
});

test('stores hashed passwords and compares them correctly', async () => {
  const user = await createUser();
  const storedUser = await User.findById(user._id).select('+password');

  assert.notEqual(storedUser.password, 'test-password');
  assert.equal(await storedUser.comparePassword('test-password'), true);
  assert.equal(await storedUser.comparePassword('wrong-password'), false);
});

test('validates a flashcard user ID', async () => {
  const user = await createUser();
  const agent = request.agent(app);

  await agent
    .post('/api/users/login')
    .send({
      emailAddress: user.emailAddress,
      password: 'test-password'
    });

  const invalidId = await agent
    .post('/api/flashcards/create')
    .send({ userId: 'invalid-id', word: 'test' });

  assert.equal(invalidId.status, 400);

  const unknownUser = await agent
    .post('/api/flashcards/create')
    .send({
      userId: '507f1f77bcf86cd799439011',
      word: 'test'
    });

  assert.equal(unknownUser.status, 404);
});

test('creates a flashcard for an existing user', async () => {
  const user = await createUser();
  const agent = request.agent(app);

  await agent
    .post('/api/users/login')
    .send({
      emailAddress: user.emailAddress,
      password: 'test-password'
    });

  const response = await agent
    .post('/api/flashcards/create')
    .send({
      userId: user._id,
      word: 'serendipity',
      definitions: [{
        partOfSpeech: 'noun',
        definition: 'A fortunate discovery',
        example: 'It was serendipity.'
      }]
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.data.userId, user._id);
  assert.equal(response.body.data.word, 'serendipity');
  assert.equal(response.body.data.definitions.length, 1);
  assert.equal(response.body.data.definitions[0].partOfSpeech, 'noun');
  assert.ok(new Date(response.body.data.nextReviewAt) <= new Date());
  assert.equal(response.body.data.lastReviewedAt, null);
  assert.equal(response.body.data.reviewIntervalDays, 0);
  assert.equal(response.body.data.streak, 0);
  assert.equal(response.body.data.bestStreak, 0);
  assert.equal(response.body.data.reviewCount, 0);
  assert.equal(response.body.data.lapseCount, 0);
});

test('returns 400 for invalid flashcard data', async () => {
  const user = await createUser();
  const agent = request.agent(app);

  await agent
    .post('/api/users/login')
    .send({
      emailAddress: user.emailAddress,
      password: 'test-password'
    });

  const missingWord = await agent
    .post('/api/flashcards/create')
    .send({ userId: user._id });

  assert.equal(missingWord.status, 400);
  assert.match(missingWord.body.error, /word/i);

  const invalidDefinition = await agent
    .post('/api/flashcards/create')
    .send({
      userId: user._id,
      word: 'test',
      definitions: [{}]
    });

  assert.equal(invalidDefinition.status, 400);
  assert.match(invalidDefinition.body.error, /definition/i);
});

test('deleting an account deletes its flashcards', async () => {
  const deletedUser = await createUser('deleted@example.com');
  const retainedUser = await createUser('retained@example.com');
  const deletedAgent = request.agent(app);
  const retainedAgent = request.agent(app);

  await deletedAgent
    .post('/api/users/login')
    .send({
      emailAddress: deletedUser.emailAddress,
      password: 'test-password'
    });

  await retainedAgent
    .post('/api/users/login')
    .send({
      emailAddress: retainedUser.emailAddress,
      password: 'test-password'
    });

  await deletedAgent
    .post('/api/flashcards/create')
    .send({ userId: deletedUser._id, word: 'delete-me' });

  await retainedAgent
    .post('/api/flashcards/create')
    .send({ userId: retainedUser._id, word: 'keep-me' });

  const response = await deletedAgent
    .delete(`/api/users/${deletedUser._id}`);

  assert.equal(response.status, 200);
  assert.equal(
    await Flashcard.countDocuments({ userId: deletedUser._id }),
    0
  );
  assert.equal(
    await Flashcard.countDocuments({ userId: retainedUser._id }),
    1
  );
});

test('lists due flashcards and schedules reviews by rating', async () => {
  const user = await createUser();
  const agent = request.agent(app);

  await agent
    .post('/api/users/login')
    .send({
      emailAddress: user.emailAddress,
      password: 'test-password'
    });

  const created = await agent
    .post('/api/flashcards/create')
    .send({
      userId: user._id,
      word: 'review',
      nextReviewAt: new Date('2999-01-01').toISOString(),
      reviewCount: 100
    });

  const flashcardId = created.body.data._id;
  assert.ok(new Date(created.body.data.nextReviewAt) <= new Date());
  assert.equal(created.body.data.reviewCount, 0);

  const due = await agent.get('/api/flashcards/due');
  assert.equal(due.status, 200);
  assert.deepEqual(
    due.body.data.map(flashcard => flashcard._id),
    [flashcardId]
  );

  const invalidRating = await agent
    .post(`/api/flashcards/${flashcardId}/review`)
    .send({ rating: 'maybe' });
  assert.equal(invalidRating.status, 400);

  const badReview = await agent
    .post(`/api/flashcards/${flashcardId}/review`)
    .send({ rating: 'bad' });

  assert.equal(badReview.status, 200);
  assert.equal(badReview.body.data.reviewCount, 1);
  assert.equal(badReview.body.data.lapseCount, 1);
  assert.equal(badReview.body.data.streak, 0);
  assert.ok(
    Math.abs(badReview.body.data.reviewIntervalDays - (10 / 1440)) <
      Number.EPSILON
  );

  const earlyUnsureReview = await agent
    .post(`/api/flashcards/${flashcardId}/review`)
    .send({ rating: 'unsure' });
  assert.equal(earlyUnsureReview.status, 409);

  await Flashcard.findByIdAndUpdate(
    flashcardId,
    { nextReviewAt: new Date(0) }
  );

  const unsureReview = await agent
    .post(`/api/flashcards/${flashcardId}/review`)
    .send({ rating: 'unsure' });

  assert.equal(unsureReview.body.data.reviewCount, 2);
  assert.equal(unsureReview.body.data.reviewIntervalDays, 1);
  assert.equal(unsureReview.body.data.streak, 0);

  await Flashcard.findByIdAndUpdate(
    flashcardId,
    { nextReviewAt: new Date(0) }
  );

  const goodReview = await agent
    .post(`/api/flashcards/${flashcardId}/review`)
    .send({ rating: 'good' });

  assert.equal(goodReview.body.data.reviewCount, 3);
  assert.equal(goodReview.body.data.reviewIntervalDays, 2);
  assert.equal(goodReview.body.data.streak, 1);
  assert.equal(goodReview.body.data.bestStreak, 1);
  assert.ok(new Date(goodReview.body.data.nextReviewAt) > new Date());

  await Flashcard.findByIdAndUpdate(
    flashcardId,
    { nextReviewAt: new Date(0) }
  );

  const failedReview = await agent
    .post(`/api/flashcards/${flashcardId}/review`)
    .send({ rating: 'bad' });

  assert.equal(failedReview.body.data.streak, 0);
  assert.equal(failedReview.body.data.bestStreak, 1);

  await Flashcard.findByIdAndUpdate(
    flashcardId,
    { nextReviewAt: new Date('2999-01-01') }
  );

  const noLongerDue = await agent.get('/api/flashcards/due');
  assert.deepEqual(noLongerDue.body.data, []);
});

test('does not allow reviewing another user flashcard', async () => {
  const firstUser = await createUser('first@example.com');
  const secondUser = await createUser('second@example.com');
  const firstAgent = request.agent(app);
  const secondAgent = request.agent(app);

  await firstAgent
    .post('/api/users/login')
    .send({
      emailAddress: firstUser.emailAddress,
      password: 'test-password'
    });

  await secondAgent
    .post('/api/users/login')
    .send({
      emailAddress: secondUser.emailAddress,
      password: 'test-password'
    });

  const created = await firstAgent
    .post('/api/flashcards/create')
    .send({
      userId: firstUser._id,
      word: 'private'
    });

  const response = await secondAgent
    .post(`/api/flashcards/${created.body.data._id}/review`)
    .send({ rating: 'good' });

  assert.equal(response.status, 404);
});

test('enforces flashcard uniqueness per user case-insensitively', async () => {
  const firstUser = await createUser('first@example.com');
  const secondUser = await createUser('second@example.com');
  const firstAgent = request.agent(app);
  const secondAgent = request.agent(app);

  await firstAgent
    .post('/api/users/login')
    .send({
      emailAddress: firstUser.emailAddress,
      password: 'test-password'
    });

  await secondAgent
    .post('/api/users/login')
    .send({
      emailAddress: secondUser.emailAddress,
      password: 'test-password'
    });

  const firstFlashcard = await firstAgent
    .post('/api/flashcards/create')
    .send({
      userId: firstUser._id,
      word: 'Serendipity'
    });

  assert.equal(firstFlashcard.status, 201);

  const duplicate = await firstAgent
    .post('/api/flashcards/create')
    .send({
      userId: firstUser._id,
      word: '  serendipity  '
    });

  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.body.error, 'Flashcard already exists');

  const otherUsersFlashcard = await secondAgent
    .post('/api/flashcards/create')
    .send({
      userId: secondUser._id,
      word: 'serendipity'
    });

  assert.equal(otherUsersFlashcard.status, 201);

  const firstList = await firstAgent.get('/api/flashcards');
  const secondList = await secondAgent.get('/api/flashcards');

  assert.equal(firstList.body.data.length, 1);
  assert.equal(secondList.body.data.length, 1);
});

test('returns 404 for unknown routes', async () => {
  const response = await request(app).get('/api/unknown');

  assert.equal(response.status, 404);
  assert.equal(response.body.error, 'Route not found');
});

test('does not expose the user collection', async () => {
  const response = await request(app).get('/api/users');

  assert.equal(response.status, 404);
  assert.equal(response.body.error, 'Route not found');
});

test('protects flashcard endpoints and filters results by user', async () => {
  const firstUser = await createUser('first@example.com');
  const secondUser = await createUser('second@example.com');
  const firstAgent = request.agent(app);
  const secondAgent = request.agent(app);

  await firstAgent
    .post('/api/users/login')
    .send({
      emailAddress: firstUser.emailAddress,
      password: 'test-password'
    });

  await secondAgent
    .post('/api/users/login')
    .send({
      emailAddress: secondUser.emailAddress,
      password: 'test-password'
    });

  const unauthorized = await request(app).get('/api/flashcards');
  assert.equal(unauthorized.status, 401);

  const unauthorizedCreate = await request(app)
    .post('/api/flashcards/create')
    .send({ userId: firstUser._id, word: 'unauthorized' });

  assert.equal(unauthorizedCreate.status, 401);

  const unauthorizedDelete = await request(app)
    .delete('/api/flashcards/507f1f77bcf86cd799439011');

  assert.equal(unauthorizedDelete.status, 401);

  const unauthorizedDue = await request(app).get('/api/flashcards/due');
  assert.equal(unauthorizedDue.status, 401);

  const unauthorizedReview = await request(app)
    .post('/api/flashcards/507f1f77bcf86cd799439011/review')
    .send({ rating: 'good' });
  assert.equal(unauthorizedReview.status, 401);

  const firstWord = await firstAgent
    .post('/api/flashcards/create')
    .send({
      userId: firstUser._id,
      word: 'first-word'
    });

  await secondAgent
    .post('/api/flashcards/create')
    .send({
      userId: secondUser._id,
      word: 'second-word'
    });

  const firstList = await firstAgent.get('/api/flashcards');
  assert.equal(firstList.status, 200);
  assert.deepEqual(
    firstList.body.data.map(word => word.word),
    ['first-word']
  );

  const secondList = await secondAgent.get('/api/flashcards');
  assert.deepEqual(
    secondList.body.data.map(word => word.word),
    ['second-word']
  );

  const forbiddenDelete = await secondAgent
    .delete(`/api/flashcards/${firstWord.body.data._id}`);

  assert.equal(forbiddenDelete.status, 404);

  const deleteResponse = await firstAgent
    .delete(`/api/flashcards/${firstWord.body.data._id}`);

  assert.equal(deleteResponse.status, 200);
});
