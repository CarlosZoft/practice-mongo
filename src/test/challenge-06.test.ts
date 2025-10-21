import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import { connectToDatabase, disconnectFromDatabase, clearDatabase, dropIndexes, recreateIndexes } from '../database.js';
import { solution } from '../challenges/challenge-06.js';
import { Post } from '../models/Post.js';

describe('Challenge 6: Update Operations', () => {
  before(async () => {
    // Connect to database before running tests
    await connectToDatabase();
    await dropIndexes();
    await recreateIndexes();
    
    // Insert test data
    await Post.insertMany([
      {
        id: 1,
        title: 'Test Post 1',
        kind: 'report',
        publishedAt: new Date('2024-01-01'),
        createdAt: new Date('2024-01-01'),
        category: ['Technology'],
        targets: ['web'], // Initially only has 'web'
        authors: [1]
      },
      {
        id: 2,
        title: 'Test Post 2',
        kind: 'gallery',
        publishedAt: new Date('2024-01-02'),
        createdAt: new Date('2024-01-02'),
        category: ['Sports'],
        targets: ['mobile', 'tablet'], // Already has 'mobile'
        authors: [2]
      }
    ]);
  });

  after(async () => {
    // Clean up and disconnect after tests
    await clearDatabase();
    await disconnectFromDatabase();
  });

  test('should add mobile target to post 1', async () => {
    // This test verifies that the update operation works correctly
    const updatedPost = await solution(Post);
    
    // Should return the updated post
    assert(updatedPost, 'Should return the updated post');
    assert.strictEqual(updatedPost.id, 1, 'Should return post with id 1');
    
    // Should have 'mobile' in targets array
    assert(updatedPost.targets.includes('mobile'), 'Post should have mobile in targets array');
    
    // Should still have the original 'web' target
    assert(updatedPost.targets.includes('web'), 'Post should still have web in targets array');
    
    // Should have exactly 2 targets now
    assert.strictEqual(updatedPost.targets.length, 2, 'Post should have exactly 2 targets');
  });

  test('should not create duplicate targets', async () => {
    // This test ensures that $addToSet prevents duplicates
    // Run the update operation twice
    const firstUpdate = await solution(Post);
    const secondUpdate = await solution(Post);
    
    // Both operations should return the same result
    assert(firstUpdate, 'First update should return a post');
    assert(secondUpdate, 'Second update should return a post');
    assert.deepStrictEqual(firstUpdate.targets, secondUpdate.targets, 
      'Running the update twice should not create duplicates');
    
    // Should still have exactly 2 targets
    assert.strictEqual(secondUpdate.targets.length, 2, 'Should still have exactly 2 targets after duplicate operation');
  });

  test('should not affect other posts', async () => {
    // This test ensures that the update only affects the intended post
    await solution(Post);
    
    // Check that post 2 was not affected
    const post2 = await Post.findOne({ id: 2 });
    assert(post2, 'Post 2 should still exist');
    assert.strictEqual(post2.targets.length, 2, 'Post 2 should still have 2 targets');
    assert(post2.targets.includes('mobile'), 'Post 2 should still have mobile target');
    assert(post2.targets.includes('tablet'), 'Post 2 should still have tablet target');
  });

  test('should return updated document with new: true', async () => {
    // This test verifies that the function returns the updated document
    const updatedPost = await solution(Post);
    
    // Should return the post with updated data
    assert(updatedPost, 'Should return the updated post');
    assert.strictEqual(typeof updatedPost.id, 'number', 'Should have numeric id');
    assert.strictEqual(typeof updatedPost.title, 'string', 'Should have string title');
    assert(Array.isArray(updatedPost.targets), 'Should have targets array');
    
    // Verify the targets array contains the expected values
    const expectedTargets = ['web', 'mobile'].sort();
    const actualTargets = updatedPost.targets.sort();
    assert.deepStrictEqual(actualTargets, expectedTargets, 'Should have correct targets array');
  });

  test('should maintain data integrity', async () => {
    // This test ensures that the update doesn't corrupt other fields
    const updatedPost = await solution(Post);
    
    // All original fields should be preserved
    assert(updatedPost, 'Should return the updated post');
    assert.strictEqual(updatedPost.title, 'Test Post 1', 'Title should be preserved');
    assert.strictEqual(updatedPost.kind, 'report', 'Kind should be preserved');
    assert.strictEqual(updatedPost.publishedAt.getTime(), new Date('2024-01-01').getTime(), 'PublishedAt should be preserved');
    assert.strictEqual(updatedPost.createdAt.getTime(), new Date('2024-01-01').getTime(), 'CreatedAt should be preserved');
    assert.deepStrictEqual(updatedPost.category, ['Technology'], 'Category should be preserved');
    assert.deepStrictEqual(updatedPost.authors, [1], 'Authors should be preserved');
  });
});

