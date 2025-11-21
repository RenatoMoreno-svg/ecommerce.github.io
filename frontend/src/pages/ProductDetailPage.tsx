import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Heart, ArrowLeft, Share2, Check, AlertCircle } from 'lucide-react';
import { Produto } from '../types/products';

interface ProductDetailPageProps {
  product: Produto;
  onBack: () => void;
  onAddToCart: (produto: Produto) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  onBack,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const temEstoque = product.estoque > 0;
  const desconto = product.preco_original > 0
    ? Math.round(((product.preco_original - product.preco) / product.preco_original) * 100)
    : 0;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      onAddToCart(product);
    }
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const economizando = product.preco_original > 0
    ? (product.preco_original - product.preco).toFixed(2)
    : '0.00';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* Header com botão voltar */}
      <motion.div
        className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4">
          <motion.button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <ArrowLeft size={24} className="text-gray-700" />
          </motion.button>
          <h1 className="text-xl font-bold text-gray-900 truncate">{product.nome}</h1>
        </div>
      </motion.div>

      {/* Conteúdo Principal */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Imagem do Produto */}
          <motion.div
            className="flex flex-col gap-4"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="relative bg-white rounded-2xl shadow-lg overflow-hidden aspect-square flex items-center justify-center">
              <motion.img
                src={product.imagem}
                alt={product.nome}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"%3E%3Crect fill="%23f0f0f0" width="400" height="400"/%3E%3Ctext x="50%25" y="50%25" font-size="24" fill="%23999" text-anchor="middle" dy=".3em"%3EIndisponível%3C/text%3E%3C/svg%3E';
                }}
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.4 }}
              />
              {desconto > 0 && (
                <motion.div
                  className="absolute top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-full font-bold text-lg"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  -{desconto}%
                </motion.div>
              )}
              {!temEstoque && (
                <motion.div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <span className="text-white font-bold text-xl">Fora de Estoque</span>
                </motion.div>
              )}
            </div>

            {/* Info de estoque */}
            <motion.div
              className="bg-white rounded-xl p-4 border border-gray-200"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center gap-2 mb-2">
                {temEstoque ? (
                  <Check size={20} className="text-green-500" />
                ) : (
                  <AlertCircle size={20} className="text-red-500" />
                )}
                <span className={temEstoque ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                  {temEstoque ? `${product.estoque} em estoque` : 'Fora de estoque'}
                </span>
              </div>
              <p className="text-xs text-gray-500">
                {temEstoque && product.estoque <= 5 && '⚠️ Estoque limitado, aproveite!'}
              </p>
            </motion.div>
          </motion.div>

          {/* Informações do Produto */}
          <motion.div
            className="flex flex-col gap-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Header Info */}
            <div>
              <motion.span
                className="inline-block text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full mb-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                {product.categoria}
              </motion.span>

              <h1 className="text-3xl font-bold text-gray-900 mb-3">{product.nome}</h1>

              {/* Código e SKU */}
              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                <span>
                  <strong>Código:</strong> {product.cod_produto}
                </span>
                <span>
                  <strong>SKU:</strong> {product.sku}
                </span>
              </div>
            </div>

            {/* Preço */}
            <motion.div
              className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="space-y-3">
                {product.preco_original > product.preco && (
                  <div className="flex items-center gap-3">
                    <span className="text-gray-500 line-through text-lg">
                      R$ {product.preco_original.toFixed(2)}
                    </span>
                    <span className="text-green-600 font-semibold text-sm">
                      Economize R$ {economizando}
                    </span>
                  </div>
                )}
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-blue-600">
                    R$ {product.preco.toFixed(2)}
                  </span>
                  <span className="text-gray-500">à vista</span>
                </div>
              </div>
            </motion.div>

            {/* Controle de Quantidade */}
            {temEstoque && (
              <motion.div
                className="bg-white rounded-xl p-6 border border-gray-200"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Quantidade:
                </label>
                <div className="flex items-center gap-4">
                  <motion.button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    −
                  </motion.button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Math.min(product.estoque, parseInt(e.target.value) || 1)))}
                    className="w-16 text-center font-bold border border-gray-300 rounded-lg py-2"
                    min="1"
                    max={product.estoque}
                  />
                  <motion.button
                    onClick={() => setQuantity(Math.min(product.estoque, quantity + 1))}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    +
                  </motion.button>
                  <span className="text-sm text-gray-500 ml-auto">
                    Máx: {product.estoque}
                  </span>
                </div>
              </motion.div>
            )}

            {/* Subtotal */}
            {temEstoque && (
              <motion.div
                className="bg-gray-50 rounded-xl p-4 border border-gray-200"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45 }}
              >
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 font-medium">Subtotal:</span>
                  <span className="text-2xl font-bold text-blue-600">
                    R$ {(product.preco * quantity).toFixed(2)}
                  </span>
                </div>
              </motion.div>
            )}

            {/* Botões de Ação */}
            <div className="flex gap-3">
              <motion.button
                onClick={handleAddToCart}
                disabled={!temEstoque}
                className={`flex-1 py-4 px-6 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
                  temEstoque
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 shadow-lg'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
                whileHover={temEstoque ? { scale: 1.02 } : {}}
                whileTap={temEstoque ? { scale: 0.98 } : {}}
              >
                {isAdded ? (
                  <>
                    <Check size={20} />
                    Adicionado!
                  </>
                ) : (
                  <>
                    <ShoppingCart size={20} />
                    Adicionar ao Carrinho
                  </>
                )}
              </motion.button>

              <motion.button
                onClick={() => setIsWishlisted(!isWishlisted)}
                className={`py-4 px-6 rounded-xl font-semibold border transition-all ${
                  isWishlisted
                    ? 'bg-red-50 border-red-300 text-red-600'
                    : 'bg-white border-gray-300 text-gray-700 hover:border-red-300'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Heart size={20} fill={isWishlisted ? 'currentColor' : 'none'} />
              </motion.button>

              <motion.button
                className="py-4 px-6 rounded-xl font-semibold border border-gray-300 text-gray-700 hover:border-blue-300 bg-white transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Share2 size={20} />
              </motion.button>
            </div>

            {/* Informações Adicionais */}
            <motion.div
              className="bg-blue-50 border border-blue-200 rounded-xl p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <ul className="space-y-2 text-sm text-blue-900">
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-green-600" />
                  Frete grátis para compras acima de R$ 100
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-green-600" />
                  Garantia do fabricante
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-green-600" />
                  Devolução em até 30 dias
                </li>
              </ul>
            </motion.div>
          </motion.div>
        </div>

        {/* Descrição do Produto */}
        <motion.div
          className="mt-12 bg-white rounded-2xl p-8 border border-gray-200 shadow-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Descrição</h2>
          <p className="text-gray-700 leading-relaxed">
            {product.nome} - Produto de alta qualidade com excelentes especificações técnicas.
            Ideal para profissionais e entusiastas que buscam desempenho e confiabilidade.
          </p>

          {/* Especificações fictícias */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-600 font-semibold">Categoria</p>
              <p className="text-lg font-bold text-gray-900">{product.categoria}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-600 font-semibold">Código</p>
              <p className="text-lg font-bold text-gray-900">{product.cod_produto}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-600 font-semibold">SKU</p>
              <p className="text-lg font-bold text-gray-900">{product.sku}</p>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};
