import { Model } from 'mongoose';
import { IPost } from '../models/Post.js';

/**
 * Challenge 2: Find with Filters
 * 
 * A equipe de marketing da empresa está criando uma seção especial no site para destacar
 * relatórios técnicos sobre tecnologia. Eles precisam de uma consulta que filtre apenas
 * os posts que são do tipo "report" E que tenham "Technology" como uma de suas categorias.
 * 
 * Exemplo de retorno esperado:
 * [
 *   { id: 1, title: "Tech Report", kind: "report", category: ["Technology"], ... },
 *   { id: 4, title: "Another Tech Report", kind: "report", category: ["Technology", "Politics"], ... }
 * ]
 */
export function solution(Post: Model<IPost>) {
  // Sua solução aqui
  
}

