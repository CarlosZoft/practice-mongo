import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import { connectToDatabase, disconnectFromDatabase, clearDatabase, dropIndexes, recreateIndexes } from '../database.js';
import { solution } from '../challenges/challenge-01.js';
import { Post } from '../models/Post.js';

describe('Challenge 1: Basic Find', () => {
  before(async () => {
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
    await clearDatabase();
    await disconnectFromDatabase();
  });

  test('deve retornar todos os posts', async () => {
    // Executa a solução do estagiário
    const query = solution(Post);
    const posts = await query;
    
    // Validação 1: Quantidade correta de posts
    assert.strictEqual(
      posts.length, 
      3, 
      '❌ ERRO: Esperava 3 posts, mas recebeu ' + posts.length + 
      '\n💡 DICA: Use Post.find({}) para buscar todos os documentos'
    );
    
    // Validação 2: Estrutura dos dados
    posts.forEach((post, index) => {
      assert.strictEqual(
        typeof post.id, 
        'number', 
        `❌ ERRO: Post ${index + 1} deveria ter um campo 'id' do tipo number`
      );
      assert.strictEqual(
        typeof post.title, 
        'string', 
        `❌ ERRO: Post ${index + 1} deveria ter um campo 'title' do tipo string`
      );
      assert(
        post.publishedAt instanceof Date, 
        `❌ ERRO: Post ${index + 1} deveria ter um campo 'publishedAt' do tipo Date`
      );
    });
  });

  test('deve retornar posts com estrutura completa', async () => {
    const query = solution(Post);
    const posts = await query;
    
    assert(
      posts.length > 0, 
      '❌ ERRO: Nenhum post foi retornado\n💡 DICA: Verifique se sua query está correta'
    );
    
    const firstPost = posts[0]!;
    
    // Verifica campos essenciais
    assert(firstPost.title, '❌ ERRO: Post deveria ter o campo title');
    assert(firstPost.kind, '❌ ERRO: Post deveria ter o campo kind');
    assert(firstPost.publishedAt, '❌ ERRO: Post deveria ter o campo publishedAt');
    assert(firstPost.createdAt, '❌ ERRO: Post deveria ter o campo createdAt');
    assert(Array.isArray(firstPost.category), '❌ ERRO: Post deveria ter o campo category como array');
    assert(Array.isArray(firstPost.targets), '❌ ERRO: Post deveria ter o campo targets como array');
    assert(Array.isArray(firstPost.authors), '❌ ERRO: Post deveria ter o campo authors como array');
  });
});
