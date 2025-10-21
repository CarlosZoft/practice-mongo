import mongoose from 'mongoose';
import { Post } from './models/Post.js';
import { Author } from './models/Author.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/workshop';

export async function connectToDatabase(): Promise<void> {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB successfully');
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    throw error;
  }
}

export async function disconnectFromDatabase(): Promise<void> {
  try {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Error disconnecting from MongoDB:', error);
    throw error;
  }
}

export async function clearDatabase(): Promise<void> {
  try {
    const collections = await mongoose.connection.db?.collections();
    if (collections) {
      for (const collection of collections) {
        await collection.deleteMany({});
      }
    }
    console.log('Database cleared');
  } catch (error) {
    console.error('Error clearing database:', error);
    throw error;
  }
}

export async function dropIndexes(): Promise<void> {
  try {
    const collections = await mongoose.connection.db?.collections();
    if (collections) {
      for (const collection of collections) {
        try {
          // Drop the entire collection to avoid index conflicts
          await collection.drop();
        } catch (error: any) {
          // Ignore error if collection doesn't exist
          if (error.code !== 26 && error.codeName !== 'NamespaceNotFound') {
            console.warn(`Warning dropping collection ${collection.collectionName}:`, error.message);
          }
        }
      }
    }
    console.log('Collections dropped');
  } catch (error) {
    console.error('Error dropping collections:', error);
    throw error;
  }
}

export async function recreateIndexes(): Promise<void> {
  try {
    // Force mongoose models to recreate their indexes
    // syncIndexes() will create the collection if it doesn't exist
    const models = [Post, Author];
    
    for (const model of models) {
      await model.syncIndexes();
    }
    console.log('Collections and indexes recreated');
  } catch (error) {
    console.error('Error recreating indexes:', error);
    throw error;
  }
}

// Handle connection events
mongoose.connection.on('error', (error) => {
  console.error('MongoDB connection error:', error);
});

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
  console.log('MongoDB reconnected');
});

