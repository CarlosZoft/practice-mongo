# MongoDB Workshop for Interns

Workshop prático de MongoDB com desafios progressivos estilo HackerRank/LeetCode.

## 🚀 Como Rodar o Workshop

### Pré-requisitos

- Node.js 18+ instalado
- Docker e Docker Compose instalados
- Conhecimento básico de JavaScript/TypeScript

### 1. Instalar Dependências

```bash
npm install
```

### 2. Subir o MongoDB

```bash
npm run docker:up
```

### 3. Popular o Banco de Dados

```bash
npm run populate
```

### 4. Executar os Testes

```bash
npm test
```

## 📚 Como Funciona (Estilo HackerRank)

Diferente de projetos tradicionais, aqui você **NÃO executa as queries diretamente**. 

### Formato dos Desafios

Cada desafio tem uma função `solution()` que recebe o Model do Mongoose:

```typescript
export function solution(Post: Model<IPost>) {
  // Sua solução aqui - construa e RETORNE a query
  return Post.find({...});
}
```

**Você deve:**
- ✅ Construir a query usando o Model recebido
- ✅ RETORNAR a query (não executar com `await`)
- ✅ Usar métodos como `.find()`, `.sort()`, `.select()`, etc.

**Os testes farão:**
- ✅ Executar sua query
- ✅ Validar os resultados
- ✅ Verificar performance (IXSCAN vs COLLSCAN)
- ✅ Dar feedback detalhado

### Exemplo Prático

```typescript
// ❌ ERRADO - Não execute a query
export function solution(Post: Model<IPost>) {
  const posts = await Post.find({});  // ❌ Não use await
  return posts;
}

// ✅ CORRETO - Retorne a query
export function solution(Post: Model<IPost>) {
  return Post.find({});  // ✅ Retorna a query
}
```

## 🎯 Estrutura do Workshop

### Desafio 1: Busca Básica
**Problema**: Listar todas as publicações do blog  
**Conceito**: `find({})`

### Desafio 2: Busca com Filtros
**Problema**: Filtrar relatórios de tecnologia  
**Conceito**: Operadores de query (`$in`)

### Desafio 3: Ordenação
**Problema**: Últimas notícias primeiro  
**Conceito**: `.sort()`

### Desafio 4: Projeção
**Problema**: Otimizar carregamento retornando poucos campos  
**Conceito**: `.select()`

### Desafio 5: Query Otimizada com Índice ⚡
**Problema**: Relatório anual de tecnologia (alta performance)  
**Conceito**: Índices, IXSCAN vs COLLSCAN

### Desafio 6: Operações de Update
**Problema**: Adicionar target mobile sem duplicar  
**Conceito**: `findOneAndUpdate()`, `$addToSet`

### Desafio 7: Índice Composto ⚡⚡
**Problema**: Seção de esportes com milhares de acessos  
**Conceito**: Índices compostos, otimização avançada

### Desafio 8: Aggregation com Lookup
**Problema**: Vídeos com créditos dos autores  
**Conceito**: Pipeline de agregação, `$match`, `$lookup`

## 🧪 Sistema de Testes Inteligente

Os testes validam múltiplos aspectos:

### 1. Correção dos Resultados
```
✅ Quantidade correta de documentos
✅ Filtros aplicados corretamente
✅ Ordenação correta
```

### 2. Performance e Otimização
```
⚡ Tempo de execução < 50ms
⚡ Uso de índices (IXSCAN)
⚡ Eficiência do índice
```

### 3. Mensagens de Erro Educativas

Quando algo está errado, você recebe feedback detalhado:

```
❌ ERRO CRÍTICO: Sua query está usando COLLSCAN!

🔴 PROBLEMA: COLLSCAN examina TODOS os documentos, um por um

✅ SOLUÇÃO: Use índices para busca rápida

💡 COMO CORRIGIR:
   1. Use { category: { $in: [...] } }
   2. Adicione filtros de data com $gte e $lte
   3. A ordem dos campos importa

📊 ESTATÍSTICAS:
   - Documentos examinados: 100
   - Documentos retornados: 2
   - Eficiência: 2%
```

## 📁 Pasta de Soluções

A pasta `solutions/` contém todas as soluções corretas.

**⚠️ IMPORTANTE**: Tente resolver sozinho primeiro!

Use as soluções para:
- Consultar quando estiver travado
- Comparar sua solução com a oficial
- Entender diferentes abordagens
- Ver exemplos de boas práticas

## 🛠️ Scripts Disponíveis

```bash
npm run docker:up      # Iniciar MongoDB
npm run docker:down    # Parar MongoDB
npm run populate       # Gerar dados de exemplo
npm test              # Executar todos os testes
npm run test:watch    # Modo watch
```

## 📊 Modelo de Dados

### Post
```typescript
{
  id: number
  title: string
  kind: 'report' | 'gallery' | 'video' | 'banner' | 'informative'
  publishedAt: Date
  createdAt: Date
  category: string[]
  targets: string[]
  authors: number[]
}
```

### Author
```typescript
{
  id: number
  name: string
  email: string
}
```

## 💡 Dicas para Sucesso

### 1. Entenda o Problema
Leia o contexto do desafio. Cada um simula uma situação real.

### 2. Construa a Query Passo a Passo
```typescript
// Comece simples
Post.find({})

// Adicione filtros
Post.find({ kind: 'report' })

// Adicione ordenação
Post.find({ kind: 'report' }).sort({ publishedAt: -1 })
```

### 3. Use os Erros como Guia
As mensagens de erro ensinam! Leia com atenção.

### 4. Aprenda sobre Índices
Desafios 5 e 7 focam em performance. Entenda:
- **COLLSCAN**: Lento, examina tudo
- **IXSCAN**: Rápido, usa índice

### 5. Teste Localmente
```typescript
// No MongoDB shell ou código de teste
const query = Post.find({ category: { $in: ['Technology'] } });
const explain = await query.explain('executionStats');
console.log(explain);
```

## 🎓 Conceitos do MongoDB

### O que é MongoDB?
Banco de dados NoSQL orientado a documentos. Armazena dados em formato JSON-like (BSON).

### Por que Índices são Importantes?
- **Sem índice**: MongoDB lê TODOS os documentos (COLLSCAN)
- **Com índice**: MongoDB pula direto para documentos relevantes (IXSCAN)

É como um índice de livro: ao invés de ler página por página, você vai direto ao tópico.

### Índices Compostos
Indexam múltiplos campos juntos. A ordem importa!

```javascript
// Índice: { category: 1, publishedAt: -1 }

// ✅ USA o índice eficientemente
Post.find({ 
  category: { $in: ['Sports'] },
  publishedAt: { $gte: date }
}).sort({ publishedAt: -1 })

// ❌ NÃO usa o índice (ordem errada)
Post.find({ 
  publishedAt: { $gte: date },
  category: { $in: ['Sports'] }
})
```

## 🔍 Debugging

### Ver Explain Plan
```typescript
const query = Post.find({ ... });
const explain = await query.explain('executionStats');
console.log(JSON.stringify(explain, null, 2));
```

### Verificar Índices
```typescript
const indexes = await Post.collection.getIndexes();
console.log(indexes);
```

## 📖 Recursos

- [MongoDB Docs](https://docs.mongodb.com/)
- [Mongoose Docs](https://mongoosejs.com/)
- [MongoDB University](https://university.mongodb.com/) - Cursos gratuitos

## 🏆 Próximos Passos

Após completar o workshop:

1. Explore agregações mais complexas (`$group`, `$project`, `$unwind`)
2. Aprenda sobre transações
3. Estude sharding e replicação
4. Pratique com MongoDB Atlas (cloud)
5. Leia sobre schema design patterns

---

**Bom Aprendizado!** 🚀

*Lembre-se: O objetivo não é apenas passar nos testes, mas entender profundamente como MongoDB funciona em produção.*
