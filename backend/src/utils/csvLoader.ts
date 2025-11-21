import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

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
}

let produtosCache: Produto[] | null = null;
let lastLoadTime = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

export async function loadProdutosFromCSV(): Promise<Produto[]> {
  const now = Date.now();
  
  // Retorna cache se ainda válido
  if (produtosCache && now - lastLoadTime < CACHE_DURATION) {
    return produtosCache;
  }

  return new Promise((resolve, reject) => {
    const produtos: Produto[] = [];
    // Procura o arquivo em múltiplos locais possíveis
    let csvPath = path.join(__dirname, '../../produtos.csv');
    if (!fs.existsSync(csvPath)) {
      csvPath = path.join(process.cwd(), 'produtos.csv');
    }
    if (!fs.existsSync(csvPath)) {
      csvPath = path.join(__dirname, '../../../produtos.csv');
    }

    if (!fs.existsSync(csvPath)) {
      reject(new Error(`Arquivo CSV não encontrado em: ${csvPath} (ou alternativas)`));
      return;
    }

    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row: any) => {
        // Garantir que estoque seja um número válido
        const estoqueValue = parseInt(row.estoque, 10);
        const estoque = isNaN(estoqueValue) ? 0 : estoqueValue;
        
        const produto: Produto = {
          id: row.cod_produto || '',
          cod_produto: row.cod_produto || '',
          nome: row.nome || '',
          categoria: row.categoria || '',
          preco: parseFloat(row.preco) || 0,
          preco_original: parseFloat(row.preco_original) || 0,
          estoque: Math.max(0, estoque), // Garante que nunca seja negativo
          sku: row.sku || '',
          imagem: row.imagem || '',
        };
        produtos.push(produto);
      })
      .on('end', () => {
        produtosCache = produtos;
        lastLoadTime = now;
        resolve(produtos);
      })
      .on('error', (error) => {
        reject(new Error(`Erro ao ler CSV: ${error.message}`));
      });
  });
}

export function getProdutoById(id: string, produtos: Produto[]): Produto | undefined {
  return produtos.find(p => p.id === id || p.cod_produto === id);
}

const categoryCache = new Map<string, Produto[]>();
const searchCache = new Map<string, Produto[]>();

export function filterProdutos(
  produtos: Produto[],
  categoria?: string,
  search?: string
): Produto[] {
  // Cache de categoria
  if (categoria && !search) {
    const cacheKey = categoria.toLowerCase();
    if (categoryCache.has(cacheKey)) {
      return categoryCache.get(cacheKey)!;
    }
  }
  
  // Cache de busca
  if (search && !categoria) {
    const cacheKey = search.toLowerCase();
    if (searchCache.has(cacheKey)) {
      return searchCache.get(cacheKey)!;
    }
  }
  
  const resultado = produtos.filter(p => {
    const matchCategoria = !categoria || p.categoria.toLowerCase() === categoria.toLowerCase();
    const searchLower = search?.toLowerCase() || '';
    const matchSearch = !search || 
      p.nome.toLowerCase().includes(searchLower) ||
      p.cod_produto.toLowerCase().includes(searchLower) ||
      p.sku.toLowerCase().includes(searchLower);
    return matchCategoria && matchSearch;
  });
  
  // Armazenar em cache
  if (categoria && !search) categoryCache.set(categoria.toLowerCase(), resultado);
  if (search && !categoria) searchCache.set(search.toLowerCase(), resultado);
  
  return resultado;
}

export function formatProduto(produto: Produto): Produto & { desconto: number } {
  const desconto = produto.preco_original > 0 
    ? Math.round(((produto.preco_original - produto.preco) / produto.preco_original) * 100)
    : 0;
  
  return {
    ...produto,
    desconto,
  };
}
