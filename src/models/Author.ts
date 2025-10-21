import mongoose, { Schema, Document } from 'mongoose';

export interface IAuthor extends Document {
  id: number;
  name: string;
  email: string;
}

const AuthorSchema = new Schema<IAuthor>({
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true }
}, {
  timestamps: false
});

// Note: id already has a unique index from the schema definition above

export const Author = mongoose.model<IAuthor>('Author', AuthorSchema);

