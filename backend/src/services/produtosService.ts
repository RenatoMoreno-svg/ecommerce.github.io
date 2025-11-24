import { loadProdutosFromCSV, getProdutoById as findProdutoById, filterProdutos, formatProduto } from '../utils/csvLoader.js';
import { AppError, HTTP_STATUS } from '../utils/errors.js';
import type { Produto } from '../utils/csvLoader.js';

interface PaginatedResult {
  data: (Produto & { desconto: number })[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

class ProdutosService {
  private readonly DEFAULT_PAGE_SIZE = 24;

  async getTodosProdutos(
    categoria?: string, 
    search?: string,
    page: number = 1,
    pageSize: number = this.DEFAULT_PAGE_SIZE
  ): Promise<PaginatedResult> {
    try {
      const produtos = await loadProdutosFromCSV();
      const resultado = filterProdutos(produtos, categoria, search);
      
      // Paginação no backend também
      const total = resultado.length;
      const totalPages = Math.ceil(total / pageSize);
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginados = resultado.slice(startIndex, endIndex);
      
      return {
        data: paginados.map(formatProduto),
        total,
        page,
        pageSize,
        totalPages,
      };
    } catch (error) {
      throw new AppError(
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        'Erro ao carregar produtos'
      );
    }
  }

  async getProdutoById(id: string): Promise<Produto & { desconto: number }> {
    try {
      const produtos = await loadProdutosFromCSV();
      const produto = findProdutoById(id, produtos);

      if (!produto) {
        throw new AppError(
          HTTP_STATUS.NOT_FOUND,
          `Produto com ID ${id} não encontrado`
        );
      }

      return formatProduto(produto);
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        'Erro ao buscar produto'
      );
    }
  }

  async getProdutoBySKU(sku: string): Promise<Produto & { desconto: number }> {
    try {
      const produtos = await loadProdutosFromCSV();
      const produto = produtos.find(p => 
        p.sku.toLowerCase() === sku.toLowerCase() ||
        p.cod_produto.toLowerCase() === sku.toLowerCase()
      );

      if (!produto) {
        throw new AppError(
          HTTP_STATUS.NOT_FOUND,
          `Produto com SKU ${sku} não encontrado`
        );
      }

      return formatProduto(produto);
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        'Erro ao buscar produto por SKU'
      );
    }
  }

  async getProdutosByCategoria(
    categoria: string,
    page: number = 1,
    pageSize: number = this.DEFAULT_PAGE_SIZE
  ): Promise<PaginatedResult> {
    return this.getTodosProdutos(categoria, undefined, page, pageSize);
  }

  async searchProdutos(
    termo: string,
    page: number = 1,
    pageSize: number = this.DEFAULT_PAGE_SIZE
  ): Promise<PaginatedResult> {
    return this.getTodosProdutos(undefined, termo, page, pageSize);
  }
}

export const produtosService = new ProdutosService();
