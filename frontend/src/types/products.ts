export interface Produto {
  id: string;
  cod_produto: string;
  nome: string;
  categoria: string;
  preco: number;
  preco_original: number;
  estoque: number;
  sku: string;
  imagem: string;
  desconto: number;
}

export interface CartItem {
  produto: Produto;
  quantidade: number;
}

export interface Cart {
  itens: CartItem[];
  total: number;
  quantidade_total: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  total?: number;
}
