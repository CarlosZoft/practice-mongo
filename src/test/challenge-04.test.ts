import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import { connectToDatabase, disconnectFromDatabase, clearDatabase, dropIndexes, recreateIndexes } from '../database.js';
import { solution } from '../challenges/challenge-04.js';
import { Post } from '../models/Post.js';

describe('Challenge 4: Projection', () => {
  before(async () => {
    // Connect to database before running tests
    await connectToDatabase();
    await dropIndexes();
    await recreateIndexes();
    
    // Insert test data with all fields
    await Post.insertMany([
      {
        id: 1,
        title: 'Test Post 1',
        kind: 'report',
        publishedAt: new Date('2024-01-01'),
        createdAt: new Date('2024-01-01'),
        category: ['Technology'],
        targets: ['web'],
        authors: [1]
      },
      {
        id: 2,
        title: 'Test Post 2',
        kind: 'gallery',
        publishedAt: new Date('2024-01-02'),
        createdAt: new Date('2024-01-02'),
        category: ['Sports'],
        targets: ['mobile'],
        authors: [2]
      },
      {
        id: 3,
        title: 'Test Post 3',
        kind: 'video',
        publishedAt: new Date('2024-01-03'),
        createdAt: new Date('2024-01-03'),
        category: ['Entertainment'],
        targets: ['tablet'],
        authors: [3]
      }
    ]);
  });

  after(async () => {
    // Clean up and disconnect after tests
    await clearDatabase();
    await disconnectFromDatabase();
  });

  test('should return only specified fields', async () => {
    // This test verifies that projection works correctly
    // Only id, title, and publishedAt should be returned
    const posts = await solution(Post);
    
    // Should return all 3 posts
    assert.strictEqual(posts.length, 3, 'Should return all 3 posts');
    
    // Check that each post has only the specified fields
    posts.forEach((post, index) => {
      // Should have the required fields
      assert.strictEqual(typeof post.id, 'number', `Post ${index} should have id field`);
      assert.strictEqual(typeof post.title, 'string', `Post ${index} should have title field`);
      assert(post.publishedAt instanceof Date, `Post ${index} should have publishedAt field`);
      
      // Should NOT have other fields
      assert.strictEqual((post as any).kind, undefined, `Post ${index} should not have kind field`);
      assert.strictEqual((post as any).createdAt, undefined, `Post ${index} should not have createdAt field`);
      assert.strictEqual((post as any).category, undefined, `Post ${index} should not have category field`);
      assert.strictEqual((post as any).targets, undefined, `Post ${index} should not have targets field`);
      assert.strictEqual((post as any).authors, undefined, `Post ${index} should not have authors field`);
    });
  });

  test('should not include _id field', async () => {
    // This test ensures that the default _id field is excluded
    const posts = await solution(Post);
    
    posts.forEach((post, index) => {
      // The post object should not have _id property
      assert.strictEqual((post as any)._id, undefined, `Post ${index} should not have _id field`);
    });
  });

  test('should return correct data for specified fields', async () => {
    // This test verifies that the returned data matches the original data
    const posts = await solution(Post);
    
    // Check specific values
    const post1 = posts.find(post => post.id === 1);
    assert(post1, 'Should find post with id 1');
    assert.strictEqual(post1.title, 'Test Post 1', 'Post 1 should have correct title');
    assert.strictEqual(post1.publishedAt.getTime(), new Date('2024-01-01').getTime(), 'Post 1 should have correct publishedAt');
    
    const post2 = posts.find(post => post.id === 2);
    assert(post2, 'Should find post with id 2');
    assert.strictEqual(post2.title, 'Test Post 2', 'Post 2 should have correct title');
    assert.strictEqual(post2.publishedAt.getTime(), new Date('2024-01-02').getTime(), 'Post 2 should have correct publishedAt');
    
    const post3 = posts.find(post => post.id === 3);
    assert(post3, 'Should find post with id 3');
    assert.strictEqual(post3.title, 'Test Post 3', 'Post 3 should have correct title');
    assert.strictEqual(post3.publishedAt.getTime(), new Date('2024-01-03').getTime(), 'Post 3 should have correct publishedAt');
  });

  test('should maintain correct data types', async () => {
    // This test ensures that the projected fields maintain their correct data types
    const posts = await solution(Post);
    
    posts.forEach((post, index) => {
      assert.strictEqual(typeof post.id, 'number', `Post ${index} id should be number`);
      assert.strictEqual(typeof post.title, 'string', `Post ${index} title should be string`);
      assert(post.publishedAt instanceof Date, `Post ${index} publishedAt should be Date`);
    });
  });
});

