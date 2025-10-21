import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import { connectToDatabase, disconnectFromDatabase, clearDatabase, dropIndexes, recreateIndexes } from '../database.js';
import { solution } from '../challenges/challenge-02.js';
import { Post } from '../models/Post.js';

describe('Challenge 2: Find with Filters', () => {
  before(async () => {
    // Connect to database before running tests
    await connectToDatabase();
    await dropIndexes();
    await recreateIndexes();
    
    // Insert test data with various combinations
    await Post.insertMany([
      {
        id: 1,
        title: 'Tech Report',
        kind: 'report',
        publishedAt: new Date('2024-01-01'),
        createdAt: new Date('2024-01-01'),
        category: ['Technology'],
        targets: ['web'],
        authors: [1]
      },
      {
        id: 2,
        title: 'Sports Report',
        kind: 'report',
        publishedAt: new Date('2024-01-02'),
        createdAt: new Date('2024-01-02'),
        category: ['Sports'],
        targets: ['mobile'],
        authors: [2]
      },
      {
        id: 3,
        title: 'Tech Gallery',
        kind: 'gallery',
        publishedAt: new Date('2024-01-03'),
        createdAt: new Date('2024-01-03'),
        category: ['Technology'],
        targets: ['tablet'],
        authors: [3]
      },
      {
        id: 4,
        title: 'Another Tech Report',
        kind: 'report',
        publishedAt: new Date('2024-01-04'),
        createdAt: new Date('2024-01-04'),
        category: ['Technology', 'Politics'],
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

  test('should return only reports in Technology category', async () => {
    // This test verifies that the filtering works correctly
    // It should return only posts where kind='report' AND category includes 'Technology'
    const posts = await solution(Post);
    
    // Should return exactly 2 posts (ids 1 and 4)
    assert.strictEqual(posts.length, 2, 'Should return exactly 2 posts');
    
    // Verify all returned posts are reports
    posts.forEach(post => {
      assert.strictEqual(post.kind, 'report', 'All posts should be reports');
    });
    
    // Verify all returned posts have Technology in their category
    posts.forEach(post => {
      assert(post.category.includes('Technology'), 'All posts should have Technology in category');
    });
  });

  test('should not return non-report posts', async () => {
    // This test ensures that posts with kind != 'report' are not returned
    const posts = await solution(Post);
    
    // Check that no gallery posts are returned
    const galleryPosts = posts.filter(post => post.kind === 'gallery');
    assert.strictEqual(galleryPosts.length, 0, 'Should not return gallery posts');
  });

  test('should not return reports in other categories', async () => {
    // This test ensures that reports in non-Technology categories are not returned
    const posts = await solution(Post);
    
    // Check that no sports reports are returned
    const sportsReports = posts.filter(post => post.category.includes('Sports'));
    assert.strictEqual(sportsReports.length, 0, 'Should not return sports reports');
  });

  test('should return posts with multiple categories correctly', async () => {
    // This test verifies that posts with multiple categories work correctly
    // Post with id 4 has both Technology and Politics categories
    const posts = await solution(Post);
    
    // Should include the post with multiple categories
    const multiCategoryPost = posts.find(post => post.id === 4);
    assert(multiCategoryPost, 'Should include post with multiple categories');
    assert(multiCategoryPost.category.includes('Technology'), 'Multi-category post should include Technology');
  });
});

