import { connectToDatabase, disconnectFromDatabase, clearDatabase } from './database.js';
import { Post } from './models/Post.js';
import { Author } from './models/Author.js';

// Sample data for realistic content generation
const sampleTitles = [
  'The Future of Technology', 'Sports Highlights', 'Entertainment News',
  'Political Analysis', 'Health and Wellness', 'Breaking News Update',
  'Market Trends Report', 'Cultural Events', 'Scientific Discovery',
  'Business Insights', 'Travel Guide', 'Food Review', 'Movie Review',
  'Book Recommendation', 'Tech Tutorial', 'Fitness Tips', 'Investment Guide',
  'Environmental News', 'Educational Content', 'Social Media Trends'
];

const categories = ['Technology', 'Sports', 'Entertainment', 'Politics', 'Health'];
const targets = ['web', 'mobile', 'tablet', 'desktop'];
const kinds: Array<'report' | 'gallery' | 'video' | 'banner' | 'informative'> = 
  ['report', 'gallery', 'video', 'banner', 'informative'];

const authorNames = [
  'John Smith', 'Sarah Johnson', 'Michael Brown', 'Emily Davis', 'David Wilson',
  'Lisa Anderson', 'Robert Taylor', 'Jennifer Martinez', 'Christopher Garcia', 'Amanda Rodriguez'
];

const emailDomains = ['company.com', 'news.org', 'media.net', 'blog.io'];

function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)] as T;
}

function getRandomElements<T>(array: T[], count: number): T[] {
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function generateRandomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

async function generateAuthors(): Promise<void> {
  console.log('Generating authors...');
  
  const authors = authorNames.map((name, index) => ({
    id: index + 1,
    name,
    email: `${name.toLowerCase().replace(' ', '.')}@${getRandomElement(emailDomains)}`
  }));

  await Author.insertMany(authors);
  console.log(`Generated ${authors.length} authors`);
}

async function generatePosts(): Promise<void> {
  console.log('Generating posts...');
  
  const posts = [];
  const now = new Date();
  const sixMonthsAgo = new Date(now.getTime() - (6 * 30 * 24 * 60 * 60 * 1000));

  for (let i = 1; i <= 100; i++) {
    const publishedAt = generateRandomDate(sixMonthsAgo, now);
    const createdAt = new Date(publishedAt.getTime() - Math.random() * (7 * 24 * 60 * 60 * 1000)); // Created up to 7 days before published

    const post = {
      id: i,
      title: `${getRandomElement(sampleTitles)} ${i}`,
      kind: getRandomElement(kinds),
      publishedAt,
      createdAt,
      category: getRandomElements(categories, Math.floor(Math.random() * 3) + 1), // 1-3 categories
      targets: getRandomElements(targets, Math.floor(Math.random() * 3) + 1), // 1-3 targets
      authors: getRandomElements([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], Math.floor(Math.random() * 3) + 1) // 1-3 authors
    };

    posts.push(post);
  }

  await Post.insertMany(posts);
  console.log(`Generated ${posts.length} posts`);
}

async function populateDatabase(): Promise<void> {
  try {
    await connectToDatabase();
    await clearDatabase();
    
    await generateAuthors();
    await generatePosts();
    
    console.log('Database populated successfully!');
    console.log('You can now run the challenges and tests.');
    
  } catch (error) {
    console.error('Error populating database:', error);
    throw error;
  } finally {
    await disconnectFromDatabase();
  }
}

// Run if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  populateDatabase().catch(console.error);
}

export { populateDatabase };

