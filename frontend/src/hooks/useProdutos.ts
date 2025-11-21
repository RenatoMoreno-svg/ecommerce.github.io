import { useState, useEffect, useCallback, useMemo } from 'react';
import { Produto } from '../types/products';
import { fetchProdutos, searchProdutos } from '../services/produtoService';

interface UseProdutosOptions {
  categoria?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

const PRODUCTS_PER_PAGE = 24;

export function useProdutos(options?: UseProdutosOptions) {
  const [todosProdutos, setTodosProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const page = options?.page || 1;
  const pageSize = options?.pageSize || PRODUCTS_PER_PAGE;

  const carregar = useCallback(async () => {
    try {
      setCarregando(true);
      setErro(null);

      let dados: Produto[] = [];

      // Buscar todos os produtos primeiro (sem paginação no backend)
      if (options?.search) {
        // Para busca, buscamos todos os resultados
        dados = await searchProdutos(options.search, 1, 10000);
      } else {
        // Para categoria, buscamos todos os resultados
        dados = await fetchProdutos(options?.categoria, undefined, 1, 10000);
      }

      setTodosProdutos(dados);
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro desconhecido';
      setErro(mensagem);
      setTodosProdutos([]);
    } finally {
      setCarregando(false);
    }
  }, [options?.categoria, options?.search]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  // Paginação - calcula produtos da página atual
  const produtos = useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return todosProdutos.slice(startIndex, endIndex);
  }, [todosProdutos, page, pageSize]);

  // Calcula total de páginas
  const totalPages = useMemo(() => {
    return Math.ceil(todosProdutos.length / pageSize);
  }, [todosProdutos.length, pageSize]);

  return {
    produtos,
    todosProdutos,
    carregando,
    erro,
    recarregar: carregar,
    page,
    totalPages,
    totalProdutos: todosProdutos.length,
  };
}
