import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import { connectToDatabase, disconnectFromDatabase, clearDatabase, dropIndexes, recreateIndexes } from '../database.js';
import { solution } from '../challenges/challenge-08.js';
import { Post } from '../models/Post.js';
import { Author } from '../models/Author.js';

describe('Challenge 8: Aggregation with Lookup', () => {
  before(async () => {
    // Connect to database before running tests
    await connectToDatabase();
    await dropIndexes();
    await recreateIndexes();
    
    // Insert authors first
    await Author.insertMany([
      { id: 1, name: 'John Smith', email: 'john@company.com' },
      { id: 2, name: 'Sarah Johnson', email: 'sarah@company.com' },
      { id: 3, name: 'Michael Brown', email: 'michael@company.com' },
      { id: 4, name: 'Emily Davis', email: 'emily@company.com' },
      { id: 5, name: 'David Wilson', email: 'david@company.com' }
    ]);
    
    // Insert posts with various kinds
    await Post.insertMany([
      {
        id: 1,
        title: 'Video Post 1',
        kind: 'video',
        publishedAt: new Date('2024-01-01'),
        createdAt: new Date('2024-01-01'),
        category: ['Entertainment'],
        targets: ['web'],
        authors: [1, 2] // Multiple authors
      },
      {
        id: 2,
        title: 'Report Post',
        kind: 'report',
        publishedAt: new Date('2024-01-02'),
        createdAt: new Date('2024-01-02'),
        category: ['Technology'],
        targets: ['mobile'],
        authors: [3]
      },
      {
        id: 3,
        title: 'Video Post 2',
        kind: 'video',
        publishedAt: new Date('2024-01-03'),
        createdAt: new Date('2024-01-03'),
        category: ['Sports'],
        targets: ['tablet'],
        authors: [4, 5] // Multiple authors
      },
      {
        id: 4,
        title: 'Gallery Post',
        kind: 'gallery',
        publishedAt: new Date('2024-01-04'),
        createdAt: new Date('2024-01-04'),
        category: ['Entertainment'],
        targets: ['desktop'],
        authors: [1]
      },
      {
        id: 5,
        title: 'Video Post 3',
        kind: 'video',
        publishedAt: new Date('2024-01-05'),
        createdAt: new Date('2024-01-05'),
        category: ['Politics'],
        targets: ['web'],
        authors: [2] // Single author
      }
    ]);
  });

  after(async () => {
    // Clean up and disconnect after tests
    await clearDatabase();
    await disconnectFromDatabase();
  });

  test('should return only video posts', async () => {
    // This test verifies that only video posts are returned
    const posts = await solution(Post);
    
    // Should return exactly 3 video posts
    assert.strictEqual(posts.length, 3, 'Should return exactly 3 video posts');
    
    // All posts should be videos
    posts.forEach(post => {
      assert.strictEqual(post.kind, 'video', 'All posts should be videos');
    });
    
    // Verify specific video posts are returned
    const postIds = posts.map(post => post.id).sort();
    assert.deepStrictEqual(postIds, [1, 3, 5], 'Should return video posts with ids 1, 3, and 5');
  });

  test('should include author details for each post', async () => {
    // This test verifies that the $lookup operation works correctly
    const posts = await solution(Post);
    
    // Each post should have authorDetails array
    posts.forEach((post, index) => {
      assert(Array.isArray(post.authorDetails), `Post ${index} should have authorDetails array`);
      assert(post.authorDetails.length > 0, `Post ${index} should have at least one author`);
      
      // Each author should have the required fields
      post.authorDetails.forEach((author: any, authorIndex: number) => {
        assert.strictEqual(typeof author.id, 'number', `Author ${authorIndex} in post ${index} should have numeric id`);
        assert.strictEqual(typeof author.name, 'string', `Author ${authorIndex} in post ${index} should have string name`);
        assert.strictEqual(typeof author.email, 'string', `Author ${authorIndex} in post ${index} should have string email`);
      });
    });
  });

  test('should correctly match authors with posts', async () => {
    // This test verifies that the author lookup is working correctly
    const posts = await solution(Post);
    
    // Find specific posts and verify their authors
    const post1 = posts.find(post => post.id === 1);
    assert(post1, 'Should find post 1');
    assert.strictEqual(post1.authorDetails.length, 2, 'Post 1 should have 2 authors');
    
    const authorIds1 = post1.authorDetails.map((author: any) => author.id).sort();
    assert.deepStrictEqual(authorIds1, [1, 2], 'Post 1 should have authors with ids 1 and 2');
    
    const post3 = posts.find(post => post.id === 3);
    assert(post3, 'Should find post 3');
    assert.strictEqual(post3.authorDetails.length, 2, 'Post 3 should have 2 authors');
    
    const authorIds3 = post3.authorDetails.map((author: any) => author.id).sort();
    assert.deepStrictEqual(authorIds3, [4, 5], 'Post 3 should have authors with ids 4 and 5');
    
    const post5 = posts.find(post => post.id === 5);
    assert(post5, 'Should find post 5');
    assert.strictEqual(post5.authorDetails.length, 1, 'Post 5 should have 1 author');
    assert.strictEqual(post5.authorDetails[0].id, 2, 'Post 5 should have author with id 2');
  });

  test('should include complete author information', async () => {
    // This test verifies that the author details are complete
    const posts = await solution(Post);
    
    // Check that author details include all expected fields
    posts.forEach(post => {
      post.authorDetails.forEach((author: any) => {
        assert(author.name && author.name.length > 0, 'Author should have non-empty name');
        assert(author.email && author.email.includes('@'), 'Author should have valid email');
        assert(author.id > 0, 'Author should have positive id');
      });
    });
  });

  test('should maintain original post data structure', async () => {
    // This test ensures that the original post fields are preserved
    const posts = await solution(Post);
    
    posts.forEach(post => {
      // Original post fields should be preserved
      assert.strictEqual(typeof post.id, 'number', 'Post should have numeric id');
      assert.strictEqual(typeof post.title, 'string', 'Post should have string title');
      assert.strictEqual(typeof post.kind, 'string', 'Post should have string kind');
      assert(post.publishedAt instanceof Date, 'Post should have Date publishedAt');
      assert(post.createdAt instanceof Date, 'Post should have Date createdAt');
      assert(Array.isArray(post.category), 'Post should have category array');
      assert(Array.isArray(post.targets), 'Post should have targets array');
      assert(Array.isArray(post.authors), 'Post should have authors array');
    });
  });

  test('should execute aggregation pipeline efficiently', async () => {
    // This test checks that the aggregation pipeline executes efficiently
    const startTime = Date.now();
    const posts = await solution(Post);
    const executionTime = Date.now() - startTime;
    
    // Should execute within reasonable time (100ms for aggregation with lookup)
    assert(executionTime < 100, `Aggregation should execute within 100ms, but took ${executionTime}ms`);
    
    // Should still return correct results
    assert.strictEqual(posts.length, 3, 'Should return correct number of posts');
  });
});

