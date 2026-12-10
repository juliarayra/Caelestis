import { API_URL } from '../api';

export function imagemUrl(imagem) {
  if (!imagem) return '';

  if (imagem.startsWith('http')) {
    return imagem;
  }

  return `${API_URL}${imagem.startsWith('/') ? '' : '/'}${imagem}`;
}