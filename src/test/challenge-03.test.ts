import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import { connectToDatabase, disconnectFromDatabase, clearDatabase, dropIndexes, recreateIndexes } from '../database.js';
import { solution } from '../challenges/challenge-03.js';
import { Post } from '../models/Post.js';

describe('Challenge 3: Sorting', () => {
  before(async () => {
    // Connect to database before running tests
    await connectToDatabase();
    await dropIndexes();
    await recreateIndexes();
    
    // Insert test data with specific dates for sorting validation
    await Post.insertMany([
      {
        id: 1,
        title: 'Oldest Post',
        kind: 'report',
        publishedAt: new Date('2024-01-01'),
        createdAt: new Date('2024-01-01'),
        category: ['Technology'],
        targets: ['web'],
        authors: [1]
      },
      {
        id: 2,
        title: 'Middle Post',
        kind: 'gallery',
        publishedAt: new Date('2024-06-15'),
        createdAt: new Date('2024-06-15'),
        category: ['Sports'],
        targets: ['mobile'],
        authors: [2]
      },
      {
        id: 3,
        title: 'Newest Post',
        kind: 'video',
        publishedAt: new Date('2024-12-31'),
        createdAt: new Date('2024-12-31'),
        category: ['Entertainment'],
        targets: ['tablet'],
        authors: [3]
      },
      {
        id: 4,
        title: 'Another Middle Post',
        kind: 'banner',
        publishedAt: new Date('2024-03-10'),
        createdAt: new Date('2024-03-10'),
        category: ['Politics'],
        targets: ['desktop'],
        authors: [4]
      }
    ]);
  });

  after(async () => {
    // Clean up and disconnect after tests
    await clearDatabase();
    await disconnectFromDatabase();
  });

  test('should return posts sorted by publishedAt descending', async () => {
    // This test verifies that posts are returned in descending order by publishedAt
    // The order should be: newest first (2024-12-31), then middle dates, then oldest (2024-01-01)
    const posts = await solution(Post);
    
    // Should return all 4 posts
    assert.strictEqual(posts.length, 4, 'Should return all 4 posts');
    
    // Verify the sorting order (newest first)
    assert.strictEqual(posts[0]!.id, 3, 'First post should be the newest (id: 3)');
    assert.strictEqual(posts[0]!.publishedAt.getTime(), new Date('2024-12-31').getTime(), 'First post should be from 2024-12-31');
    
    assert.strictEqual(posts[1]!.id, 2, 'Second post should be middle post (id: 2)');
    assert.strictEqual(posts[1]!.publishedAt.getTime(), new Date('2024-06-15').getTime(), 'Second post should be from 2024-06-15');
    
    assert.strictEqual(posts[2]!.id, 4, 'Third post should be another middle post (id: 4)');
    assert.strictEqual(posts[2]!.publishedAt.getTime(), new Date('2024-03-10').getTime(), 'Third post should be from 2024-03-10');
    
    assert.strictEqual(posts[3]!.id, 1, 'Last post should be the oldest (id: 1)');
    assert.strictEqual(posts[3]!.publishedAt.getTime(), new Date('2024-01-01').getTime(), 'Last post should be from 2024-01-01');
  });

  test('should maintain correct chronological order', async () => {
    // This test ensures that the chronological order is maintained throughout the array
    const posts = await solution(Post);
    
    // Check that each post is older than the previous one
    for (let i = 1; i < posts.length; i++) {
      const currentDate = posts[i]!.publishedAt.getTime();
      const previousDate = posts[i - 1]!.publishedAt.getTime();
      
      assert(currentDate <= previousDate, 
        `Post ${i} (${posts[i]!.publishedAt.toISOString()}) should be older than or equal to post ${i-1} (${posts[i-1]!.publishedAt.toISOString()})`);
    }
  });

  test('should return all posts with complete data', async () => {
    // This test ensures that sorting doesn't affect the completeness of returned data
    const posts = await solution(Post);
    
    // Verify all posts have complete data structure
    posts.forEach((post, index) => {
      assert.strictEqual(typeof post.id, 'number', `Post ${index} should have numeric id`);
      assert.strictEqual(typeof post.title, 'string', `Post ${index} should have string title`);
      assert(post.publishedAt instanceof Date, `Post ${index} should have Date publishedAt`);
      assert(Array.isArray(post.category), `Post ${index} should have category array`);
      assert(Array.isArray(post.targets), `Post ${index} should have targets array`);
      assert(Array.isArray(post.authors), `Post ${index} should have authors array`);
    });
  });
});

