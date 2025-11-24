import { Produto, ApiResponse } from '../types/products';

// Detecta automaticamente o host para funcionar tanto em localhost quanto em rede
const getApiUrl = () => {
  const envUrl = (import.meta as any).env.VITE_API_URL;
  if (envUrl && !envUrl.includes('localhost')) {
    return envUrl;
  }
  
  // Se em dev e usando localhost no .env, detecta o host automaticamente
  if (typeof window !== 'undefined') {
    const protocol = window.location.protocol;
    const hostname = window.location.hostname;
    const port = '5000';
    return `${protocol}//${hostname}:${port}/api`;
  }
  
  return envUrl || 'http://localhost:5000/api';
};

const API_URL = getApiUrl();

interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  error?: string;
}

export async function fetchProdutos(
  categoria?: string,
  search?: string,
  page: number = 1,
  pageSize: number = 24
): Promise<Produto[]> {
  try {
    const params = new URLSearchParams();
    if (categoria) params.append('categoria', categoria);
    if (search) params.append('search', search);
    params.append('page', page.toString());
    params.append('pageSize', pageSize.toString());

    const url = `${API_URL}/produtos?${params.toString()}`;
    console.log('Fetching produtos from:', url);
    
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data: PaginatedResponse<Produto> = await response.json();

    if (!data.success || !data.data) {
      throw new Error(data.error || 'Erro ao carregar produtos');
    }

    console.log(`Successfully loaded ${data.data.length} produtos`);
    return data.data;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('Erro ao buscar produtos:', errorMessage);
    throw error;
  }
}

export async function fetchProdutoById(id: string): Promise<Produto> {
  try {
    const response = await fetch(`${API_URL}/produtos/${id}`);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data: ApiResponse<Produto> = await response.json();

    if (!data.success || !data.data) {
      throw new Error(data.error || 'Produto não encontrado');
    }

    return data.data;
  } catch (error) {
    console.error('Erro ao buscar produto:', error);
    throw error;
  }
}

export async function fetchProdutoBySKU(sku: string): Promise<Produto> {
  try {
    const response = await fetch(`${API_URL}/sku/${encodeURIComponent(sku)}`);

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`Produto com SKU '${sku}' não encontrado`);
      }
      throw new Error(`HTTP ${response.status}`);
    }

    const data: ApiResponse<Produto> = await response.json();

    if (!data.success || !data.data) {
      throw new Error(data.error || 'Produto não encontrado');
    }

    return data.data;
  } catch (error) {
    console.error('Erro ao buscar produto por SKU:', error);
    throw error;
  }
}

export async function fetchProdutosByCategoria(
  categoria: string,
  page: number = 1,
  pageSize: number = 24
): Promise<Produto[]> {
  try {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('pageSize', pageSize.toString());

    const response = await fetch(
      `${API_URL}/produtos/categoria/${encodeURIComponent(categoria)}?${params.toString()}`
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data: PaginatedResponse<Produto> = await response.json();

    if (!data.success || !data.data) {
      throw new Error(data.error || 'Erro ao carregar produtos');
    }

    return data.data;
  } catch (error) {
    console.error('Erro ao buscar produtos por categoria:', error);
    throw error;
  }
}

export async function searchProdutos(
  termo: string,
  page: number = 1,
  pageSize: number = 24
): Promise<Produto[]> {
  try {
    const params = new URLSearchParams();
    params.append('termo', termo);
    params.append('page', page.toString());
    params.append('pageSize', pageSize.toString());

    const url = `${API_URL}/buscar?${params.toString()}`;
    console.log('Searching products from:', url);
    
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data: PaginatedResponse<Produto> = await response.json();

    if (!data.success || !data.data) {
      throw new Error(data.error || 'Nenhum produto encontrado');
    }

    console.log(`Successfully loaded ${data.data.length} produtos from search`);
    return data.data;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('Erro ao buscar produtos:', errorMessage);
    throw error;
  }
}

export function getCategorias(produtos: Produto[]): string[] {
  const categorias = new Set(produtos.map(p => p.categoria));
  return Array.from(categorias).sort();
}
