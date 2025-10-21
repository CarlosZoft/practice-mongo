import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import { connectToDatabase, disconnectFromDatabase, clearDatabase, dropIndexes, recreateIndexes } from '../database.js';
import { solution } from '../challenges/challenge-07.js';
import { Post } from '../models/Post.js';

describe('Challenge 7: Compound Index Optimization', () => {
  before(async () => {
    await connectToDatabase();
    await dropIndexes();
    await recreateIndexes();
    
    await Post.insertMany([
      {
        id: 1,
        title: 'Recent Sports Post',
        kind: 'report',
        publishedAt: new Date('2024-07-15'),
        createdAt: new Date('2024-07-15'),
        category: ['Sports'],
        targets: ['web'],
        authors: [1]
      },
      {
        id: 2,
        title: 'Old Sports Post',
        kind: 'gallery',
        publishedAt: new Date('2024-05-10'),
        createdAt: new Date('2024-05-10'),
        category: ['Sports'],
        targets: ['mobile'],
        authors: [2]
      },
      {
        id: 3,
        title: 'Recent Tech Post',
        kind: 'video',
        publishedAt: new Date('2024-08-20'),
        createdAt: new Date('2024-08-20'),
        category: ['Technology'],
        targets: ['tablet'],
        authors: [3]
      },
      {
        id: 4,
        title: 'Very Recent Sports Post',
        kind: 'banner',
        publishedAt: new Date('2024-09-01'),
        createdAt: new Date('2024-09-01'),
        category: ['Sports'],
        targets: ['desktop'],
        authors: [4]
      }
    ]);
  });

  after(async () => {
    await clearDatabase();
    await disconnectFromDatabase();
  });

  test('deve retornar resultados filtrados corretamente', async () => {
    const query = solution(Post);
    const posts = await query;
    
    assert.strictEqual(
      posts.length, 
      2, 
      '❌ ERRO: Esperava 2 posts (Sports de junho/2024 em diante), mas recebeu ' + posts.length
    );
    
    posts.forEach(post => {
      assert(
        post.category.includes('Sports'), 
        '❌ ERRO: Todos os posts deveriam ser de Sports'
      );
    });
    
    const cutoffDate = new Date('2024-06-01');
    posts.forEach(post => {
      assert(
        post.publishedAt >= cutoffDate, 
        `❌ ERRO: Post ${post.id} é de ${post.publishedAt.toISOString()}, mas deveria ser >= 2024-06-01`
      );
    });
  });

  test('deve usar índice composto eficientemente', async () => {
    const query = solution(Post);
    const filter = query.getFilter();
    const sortObj = query.getOptions().sort || {};
    
    const explainResult = await Post.find(filter).sort(sortObj).explain('executionStats');
    const executionStages = explainResult.executionStats.executionStages;
    
    // Validação crítica: IXSCAN vs COLLSCAN
    const isUsingIndex = executionStages.stage === 'IXSCAN' || 
                         (executionStages.stage === 'FETCH' && executionStages.inputStage?.stage === 'IXSCAN');
    
    if (executionStages.stage === 'COLLSCAN') {
      assert.fail(
        '❌ ERRO CRÍTICO: Sua query está usando COLLSCAN!\n\n' +
        '🔴 PROBLEMA: Sem usar índices, o MongoDB examina TODOS os documentos\n\n' +
        '✅ SOLUÇÃO NECESSÁRIA: Use o índice composto { category: 1, publishedAt: -1 }\n\n' +
        '💡 ÍNDICES COMPOSTOS:\n' +
        '   Um índice composto indexa múltiplos campos juntos\n' +
        '   A ORDEM dos campos no índice importa!\n\n' +
        '🎯 COMO APROVEITAR O ÍNDICE COMPOSTO:\n' +
        '   1. Filtre primeiro por category (primeiro campo do índice)\n' +
        '   2. Depois filtre por publishedAt (segundo campo do índice)\n' +
        '   3. Ordene por publishedAt (já está no índice!)\n\n' +
        '📝 EXEMPLO DE QUERY OTIMIZADA:\n' +
        '   Post.find({\n' +
        '     category: { $in: [\'Sports\'] },  // Usa primeira parte do índice\n' +
        '     publishedAt: { $gte: ... }        // Usa segunda parte do índice\n' +
        '   }).sort({ publishedAt: -1 })        // Aproveita ordenação do índice\n\n' +
        `📊 ESTATÍSTICAS:\n` +
        `   - Documentos examinados: ${executionStages.totalDocsExamined}\n` +
        `   - Documentos retornados: ${executionStages.totalDocsReturned}`
      );
    }
    
    assert(
      isUsingIndex,
      '✅ Excelente! Sua query está usando IXSCAN'
    );
    
    // Validação do nome do índice usado
    const indexStage = executionStages.stage === 'IXSCAN' ? executionStages : executionStages.inputStage;
    const indexName = indexStage?.indexName;
    assert(
      indexName && (indexName.includes('category') && indexName.includes('publishedAt')),
      `⚠️ AVISO: Índice usado: ${indexName}\n` +
      `💡 DICA: Deveria usar o índice composto category_1_publishedAt_-1`
    );
  });

  test('deve executar dentro do limite de tempo', async () => {
    const startTime = Date.now();
    const query = solution(Post);
    await query;
    const executionTime = Date.now() - startTime;
    
    assert(
      executionTime < 50, 
      `❌ PERFORMANCE: Query levou ${executionTime}ms (limite: 50ms)\n` +
      `💡 DICA: Índices compostos tornam queries complexas muito rápidas`
    );
  });

  test('deve ter eficiência de índice excelente', async () => {
    const query = solution(Post);
    const filter = query.getFilter();
    const sortObj = query.getOptions().sort || {};
    
    const explainResult = await Post.find(filter).sort(sortObj).explain('executionStats');
    const executionStats = explainResult.executionStats;
    
    const docsExamined = executionStats.totalDocsExamined || 0;
    const docsReturned = executionStats.nReturned || 0;
    const efficiencyRatio = docsReturned > 0 ? docsExamined / docsReturned : 0;
    
    assert(
      efficiencyRatio <= 2, 
      `⚠️ EFICIÊNCIA: Ratio de ${efficiencyRatio.toFixed(2)} (examinou ${docsExamined}, retornou ${docsReturned})\n` +
      `💡 IDEAL: Ratio próximo de 1.0 indica índice muito eficiente\n` +
      `📚 APRENDA: Quanto menos documentos extras examinados, melhor o índice`
    );
  });

  test('deve retornar posts ordenados corretamente', async () => {
    const query = solution(Post);
    const posts = await query;
    
    for (let i = 1; i < posts.length; i++) {
      assert(
        posts[i].publishedAt.getTime() <= posts[i - 1].publishedAt.getTime(), 
        '❌ ERRO: Posts deveriam estar ordenados por publishedAt decrescente'
      );
    }
    
    assert.strictEqual(posts[0].id, 4, 'Primeiro deveria ser id 4 (mais recente)');
    assert.strictEqual(posts[1].id, 1, 'Segundo deveria ser id 1');
  });
});
