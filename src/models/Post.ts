import mongoose, { Schema, Document } from 'mongoose';

export interface IPost extends Document {
  id: number;
  title: string;
  kind: 'report' | 'gallery' | 'video' | 'banner' | 'informative';
  publishedAt: Date;
  createdAt: Date;
  category: string[];
  targets: string[];
  authors: number[];
}

const PostSchema = new Schema<IPost>({
  id: { type: Number, required: true, unique: true },
  title: { type: String, required: true },
  kind: { 
    type: String, 
    required: true, 
    enum: ['report', 'gallery', 'video', 'banner', 'informative'] 
  },
  publishedAt: { type: Date, required: true },
  createdAt: { type: Date, required: true },
  category: [{ type: String }],
  targets: [{ type: String }],
  authors: [{ type: Number }]
}, {
  timestamps: false // We're using our own createdAt field
});

// Indexes for optimization challenges

// TODO: Add your indexes here

export const Post = mongoose.model<IPost>('Post', PostSchema);

