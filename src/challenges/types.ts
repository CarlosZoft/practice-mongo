import { IPost } from '../models/Post.js';
import { IAuthor } from '../models/Author.js';

export type Post = IPost;
export type Author = IAuthor;

export type PostWithAuthors = IPost & {
  authorDetails: IAuthor[];
};

