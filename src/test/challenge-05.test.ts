import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import { connectToDatabase, disconnectFromDatabase, clearDatabase, dropIndexes, recreateIndexes } from '../database.js';
import { solution } from '../challenges/challenge-05.js';
import { Post } from '../models/Post.js';

describe('Challenge 5: Optimized Query with Index', () => {
  before(async () => {
    await connectToDatabase();
    await dropIndexes();
    await recreateIndexes();
    
    // Insert test data with various dates and categories
    await Post.insertMany([
      {
        id: 1,
        title: 'Tech Post 2024',
        kind: 'report',
        publishedAt: new Date('2024-06-15'),
        createdAt: new Date('2024-06-15'),
        category: ['Technology'],
        targets: ['web'],
        authors: [1]
      },
      {
        id: 2,
        title: 'Tech Post 2023',
        kind: 'gallery',
        publishedAt: new Date('2023-12-31'),
        createdAt: new Date('2023-12-31'),
        category: ['Technology'],
        targets: ['mobile'],
        authors: [2]
      },
      {
        id: 3,
        title: 'Sports Post 2024',
        kind: 'video',
        publishedAt: new Date('2024-08-20'),
        createdAt: new Date('2024-08-20'),
        category: ['Sports'],
        targets: ['tablet'],
        authors: [3]
      },
      {
        id: 4,
        title: 'Another Tech Post 2024',
        kind: 'banner',
        publishedAt: new Date('2024-03-10'),
        createdAt: new Date('2024-03-10'),
        category: ['Technology'],
        targets: ['desktop'],
        authors: [4]
      },
      {
        id: 5,
        title: 'Tech Post 2025',
        kind: 'informative',
        publishedAt: new Date('2025-01-15'),
        createdAt: new Date('2025-01-15'),
        category: ['Technology'],
        targets: ['web'],
        authors: [5]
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
    
    // Validação 1: Quantidade correta
    assert.strictEqual(
      posts.length, 
      2, 
      '❌ ERRO: Esperava 2 posts (Technology de 2024), mas recebeu ' + posts.length +
      '\n💡 DICA: Use { category: { $in: [\'Technology\'] }, publishedAt: { $gte: ..., $lte: ... } }'
    );
    
    // Validação 2: Todos são Technology
    posts.forEach(post => {
      assert(
        post.category.includes('Technology'), 
        '❌ ERRO: Todos os posts deveriam ter \'Technology\' na categoria\n💡 DICA: Use $in para verificar se valor está no array'
      );
    });
    
    // Validação 3: Todos são de 2024
    posts.forEach(post => {
      const year = post.publishedAt.getFullYear();
      assert.strictEqual(
        year, 
        2024, 
        `❌ ERRO: Post ${post.id} é de ${year}, mas deveria ser de 2024\n💡 DICA: Use $gte e $lte para intervalo de datas`
      );
    });
    
    // Validação 4: IDs corretos
    const postIds = posts.map(post => post.id).sort();
    assert.deepStrictEqual(
      postIds, 
      [1, 4], 
      '❌ ERRO: Deveria retornar posts com IDs 1 e 4'
    );
  });

  test('deve executar dentro do limite de tempo', async () => {
    const startTime = Date.now();
    const query = solution(Post);
    const posts = await query;
    const executionTime = Date.now() - startTime;
    
    assert(
      executionTime < 50, 
      `❌ ERRO DE PERFORMANCE: Query levou ${executionTime}ms, mas deveria ser < 50ms\n` +
      `💡 DICA: Sua query pode não estar usando índices corretamente\n` +
      `📚 APRENDA: Queries otimizadas com índices são muito mais rápidas`
    );
    
    assert.strictEqual(posts.length, 2, 'Deveria retornar 2 posts');
  });

  test('deve usar IXSCAN (index scan) e NÃO COLLSCAN (collection scan)', async () => {
    // Pega a query do estagiário
    const query = solution(Post);
    
    // Extrai o filtro e sort da query
    const filter = query.getFilter();
    const sortObj = query.getOptions().sort || {};
    
    // Executa explain para analisar a query
    const explainResult = await Post.find(filter).sort(sortObj).explain('executionStats');
    
    const executionStages = explainResult.executionStats.executionStages;
    
    // Validação crítica: Deve usar IXSCAN
    const isUsingIndex = executionStages.stage === 'IXSCAN' || 
                         (executionStages.stage === 'FETCH' && executionStages.inputStage?.stage === 'IXSCAN');
    
    if (executionStages.stage === 'COLLSCAN') {
      assert.fail(
        '❌ ERRO CRÍTICO: Sua query está usando COLLSCAN (varredura completa da coleção)!\n\n' +
        '🔴 PROBLEMA: COLLSCAN examina TODOS os documentos, um por um. Isso é MUITO LENTO em produção!\n\n' +
        '✅ SOLUÇÃO: Sua query precisa usar IXSCAN (varredura de índice)\n\n' +
        '💡 COMO CORRIGIR:\n' +
        '   1. Certifique-se de usar { category: { $in: [...] } } para aproveitar o índice\n' +
        '   2. Use filtros de data com $gte e $lte\n' +
        '   3. A ordem dos campos importa para uso de índices\n\n' +
        '📚 APRENDA MAIS: Índices são estruturas que permitem busca rápida, como um índice de livro\n' +
        '   Sem índice: MongoDB lê TODOS os documentos (lento)\n' +
        '   Com índice: MongoDB pula direto para os documentos relevantes (rápido)\n\n' +
        `📊 ESTATÍSTICAS DA SUA QUERY:\n` +
        `   - Documentos examinados: ${executionStages.totalDocsExamined}\n` +
        `   - Documentos retornados: ${executionStages.totalDocsReturned}\n` +
        `   - Eficiência: ${((executionStages.totalDocsReturned / executionStages.totalDocsExamined) * 100).toFixed(1)}%`
      );
    }
    
    // Validação positiva: Confirma IXSCAN
    assert(
      isUsingIndex,
      '✅ Perfeito! Sua query está usando IXSCAN (index scan)'
    );
    
    // Validação de eficiência
    const docsExamined = executionStages.totalDocsExamined || explainResult.executionStats.totalDocsExamined || 0;
    const docsReturned = executionStages.nReturned || explainResult.executionStats.nReturned || 0;
    const efficiency = docsReturned > 0 ? docsReturned / docsExamined : 0;
    
    assert(
      efficiency > 0.5, 
      `⚠️ AVISO: Eficiência da query é ${(efficiency * 100).toFixed(1)}%\n` +
      `💡 DICA: Uma query eficiente examina poucos documentos extras\n` +
      `   Documentos examinados: ${docsExamined}\n` +
      `   Documentos retornados: ${docsReturned}`
    );
  });

  test('deve retornar posts ordenados por publishedAt decrescente', async () => {
    const query = solution(Post);
    const posts = await query;
    
    // Verifica ordenação
    for (let i = 1; i < posts.length; i++) {
      const currentDate = posts[i].publishedAt.getTime();
      const previousDate = posts[i - 1].publishedAt.getTime();
      
      assert(
        currentDate <= previousDate, 
        `❌ ERRO DE ORDENAÇÃO: Post ${i} (${posts[i].publishedAt.toISOString()}) deveria vir depois de post ${i-1} (${posts[i-1].publishedAt.toISOString()})\n` +
        `💡 DICA: Use .sort({ publishedAt: -1 }) para ordem decrescente (mais recentes primeiro)`
      );
    }
    
    // Verifica ordem específica
    assert.strictEqual(posts[0].id, 1, 'Primeiro post deveria ser id 1 (mais recente)');
    assert.strictEqual(posts[1].id, 4, 'Segundo post deveria ser id 4 (mais antigo)');
  });
});
