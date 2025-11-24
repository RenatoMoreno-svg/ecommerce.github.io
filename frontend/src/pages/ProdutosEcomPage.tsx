import React, { useState, useMemo, useCallback } from 'react';
import { ProductCard } from '../components/ProductCard';
import { CartSidebar } from '../components/CartSidebar';
import { Header } from '../components/Header';
import { SearchBar } from '../components/SearchBar';
import { CategoriesFilter } from '../components/CategoriesFilter';
import { SKUScanner } from '../components/SKUScanner';
import { Loading } from '../components/Loading';
import { Error } from '../components/Error';
import { Pagination } from '../components/Pagination';
import { ProductDetailPage } from './ProductDetailPage';
import { useCart } from '../hooks/useCart';
import { useProdutos } from '../hooks/useProdutos';
import { AnimatePresence } from 'framer-motion';
import { getCategorias, fetchProdutoBySKU } from '../services/produtoService';
import { Produto } from '../types/products';
import { motion } from 'framer-motion';

const WHATSAPP_NUMBER = (import.meta as any).env.VITE_WHATSAPP_NUMBER || '551199999999';

interface ProdutosPageProps {
  onCheckout?: () => void;
}

export const ProdutosPage: React.FC<ProdutosPageProps> = ({ onCheckout }) => {
  const [cartOpen, setCartOpen] = useState(false);
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<string | undefined>();
  const [termoBusca, setTermoBusca] = useState<string | undefined>();
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [produtoSelecionado, setProdutoSelecionado] = useState<Produto | null>(null);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  // Carregar produtos com paginação
  const { 
    produtos, 
    todosProdutos,
    carregando, 
    erro, 
    recarregar,
    totalPages,
    totalProdutos,
  } = useProdutos({
    categoria: categoriaSelecionada,
    search: termoBusca,
    page: paginaAtual,
    pageSize: 24,
  });

  // Carrinho
  const {
    cart,
    adicionarItem,
    removerItem,
    atualizarQuantidade,
    verificarEstoque,
    gerarLinkWhatsApp,
  } = useCart();

  // Categorias - memoizado com todosProdutos para evitar re-cálculos
  const categorias = useMemo(() => {
    return getCategorias(todosProdutos);
  }, [todosProdutos]);

  // Handle busca - resetar paginação
  const handleBusca = useCallback((termo: string) => {
    setTermoBusca(termo || undefined);
    setCategoriaSelecionada(undefined);
    setPaginaAtual(1);
  }, []);

  // Handle categoria - resetar paginação
  const handleSelectCategoria = useCallback((categoria: string | undefined) => {
    setCategoriaSelecionada(categoria);
    setTermoBusca(undefined);
    setPaginaAtual(1);
  }, []);

  // Handle mudança de página
  const handleChangePage = useCallback((newPage: number) => {
    setPaginaAtual(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Handle scan de SKU
  const handleSKUScan = useCallback(async (sku: string) => {
    console.log('Scanned SKU:', sku);
    setShowScanner(false); // Fechar scanner imediatamente
    
    try {
      // Tentar buscar pelo novo endpoint de SKU
      const produto = await fetchProdutoBySKU(sku);
      if (produto) {
        setProdutoSelecionado(produto);
        return;
      }
    } catch (error) {
      console.log('SKU não encontrado no backend, tentando busca local...');
    }

    // Fallback: Procurar no cache local
    const produtoEncontrado = todosProdutos.find(p => 
      p.sku?.toLowerCase() === sku.toLowerCase() || 
      p.cod_produto?.toLowerCase() === sku.toLowerCase() || 
      p.id?.toLowerCase() === sku.toLowerCase()
    );
    
    if (produtoEncontrado) {
      setProdutoSelecionado(produtoEncontrado);
    } else {
      // Se não encontrar, tentar como termo de busca
      console.log('SKU não encontrado, tentando como termo de busca...');
      setTermoBusca(sku);
      setCategoriaSelecionada(undefined);
      setPaginaAtual(1);
    }
  }, [todosProdutos]);

  // Se um produto foi selecionado, mostrar página de detalhe
  if (produtoSelecionado) {
    return (
      <ProductDetailPage
        product={produtoSelecionado}
        onBack={() => setProdutoSelecionado(null)}
        onAddToCart={adicionarItem}
      />
    );
  }

  const whatsappUrl = gerarLinkWhatsApp(WHATSAPP_NUMBER);

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* Header */}
      <Header
        cartCount={cart.quantidade_total}
        onCartClick={() => setCartOpen(true)}
        onSearch={handleBusca}
        onScannerOpen={() => setShowScanner(true)}
      />

      {/* Banner Hero */}
      <motion.div 
        className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 text-white py-12 relative overflow-hidden"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Decorative blobs */}
        <motion.div 
          className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400 opacity-10 rounded-full blur-3xl"
          animate={{ y: [0, 30, 0], x: [0, 20, 0] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <motion.h2 
            className="text-4xl md:text-5xl font-bold mb-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            Nossos Produtos
          </motion.h2>
          <motion.p 
            className="text-blue-100 text-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {totalProdutos > 0
              ? `${totalProdutos} produto(s) disponível(is)`
              : 'Carregando...'}
          </motion.p>
        </div>
      </motion.div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Busca */}
        <motion.div 
          className="mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <SearchBar onSearch={handleBusca} />
        </motion.div>

        {/* Botão Filtros Mobile */}
        <motion.div
          className="lg:hidden mb-6 flex gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <motion.button
            onClick={() => setShowMobileFilters(true)}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-md"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Filtros
          </motion.button>
        </motion.div>

        {/* Mobile Filters Modal */}
        <AnimatePresence>
          {showMobileFilters && (
            <>
              <motion.div
                className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                onClick={() => setShowMobileFilters(false)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
              <motion.div
                className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 lg:hidden max-h-[80vh] overflow-y-auto"
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              >
                <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-3xl">
                  <h2 className="text-lg font-bold text-gray-900">Filtros</h2>
                  <motion.button
                    onClick={() => setShowMobileFilters(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    ✕
                  </motion.button>
                </div>
                <div className="p-6 space-y-4">
                  <CategoriesFilter
                    categorias={categorias}
                    categoriaSelecionada={categoriaSelecionada}
                    onSelectCategoria={(cat) => {
                      handleSelectCategoria(cat);
                      setShowMobileFilters(false);
                    }}
                  />
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Conteúdo Principal */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - Filtros Desktop */}
          <motion.div 
            className="hidden lg:block lg:col-span-1"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <div className="sticky top-24 space-y-4">
              <motion.div 
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
                whileHover={{ boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}
              >
                <h3 className="text-lg font-bold text-gray-900 mb-4">Filtros</h3>
                <CategoriesFilter
                  categorias={categorias}
                  categoriaSelecionada={categoriaSelecionada}
                  onSelectCategoria={handleSelectCategoria}
                />
              </motion.div>
            </div>
          </motion.div>

          {/* Grid de Produtos */}
          <motion.div 
            className="lg:col-span-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            {carregando ? (
              <Loading message="Carregando produtos..." />
            ) : erro ? (
              <Error message={erro} onRetry={recarregar} />
            ) : produtos.length === 0 ? (
              <motion.div 
                className="text-center py-16 bg-white rounded-2xl border border-gray-100"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                <p className="text-gray-500 text-lg">Nenhum produto encontrado</p>
                <motion.button
                  onClick={() => {
                    setTermoBusca(undefined);
                    setCategoriaSelecionada(undefined);
                  }}
                  className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition font-medium"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Ver todos os produtos
                </motion.button>
              </motion.div>
            ) : (
              <>
                {/* Grid */}
                <motion.div 
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, staggerChildren: 0.05 }}
                >
                  {produtos.map((produto) => (
                    <ProductCard
                      key={produto.id}
                      produto={produto}
                      onAddToCart={() => adicionarItem(produto)}
                      onProductClick={() => setProdutoSelecionado(produto)}
                      temEstoque={verificarEstoque(produto)}
                    />
                  ))}
                </motion.div>

                {/* Paginação */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                >
                  <Pagination
                    currentPage={paginaAtual}
                    totalPages={totalPages}
                    onPageChange={handleChangePage}
                  />
                </motion.div>
              </>
            )}
          </motion.div>
        </div>
      </main>
      </div>

      {/* Carrinho Sidebar */}
      <CartSidebar
        cart={cart}
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onRemoveItem={removerItem}
        onUpdateQuantity={atualizarQuantidade}
        onCheckout={onCheckout || (() => {
          window.open(whatsappUrl, '_blank');
        })}
        whatsappUrl={whatsappUrl}
      />

      {/* SKU Scanner */}
      <SKUScanner
        isOpen={showScanner}
        onClose={() => setShowScanner(false)}
        onScan={handleSKUScan}
      />
    </>
  );
};
