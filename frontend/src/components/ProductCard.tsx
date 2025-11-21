import React, { memo, useState } from 'react';
import { Produto } from '../types/products';
import { ShoppingCart, Heart } from 'lucide-react';
import { motion } from 'framer-motion';

interface ProductCardProps {
  produto: Produto;
  onAddToCart: (produto: Produto) => void;
  onProductClick?: (produto: Produto) => void;
  temEstoque: boolean;
}

const ProductCardComponent: React.FC<ProductCardProps> = ({
  produto,
  onAddToCart,
  onProductClick,
  temEstoque,
}) => {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToCart = () => {
    setIsAdding(true);
    onAddToCart(produto);
    setTimeout(() => setIsAdding(false), 600);
  };

  const desconto = produto.preco_original > 0 
    ? Math.round(((produto.preco_original - produto.preco) / produto.preco_original) * 100)
    : 0;

  return (
    <motion.div 
      className="group relative bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col h-full border border-gray-100"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
    >
      {/* Imagem Container */}
      <motion.div 
        className="relative aspect-square bg-gradient-to-br from-gray-100 to-gray-50 overflow-hidden flex items-center justify-center cursor-pointer"
        onClick={() => onProductClick?.(produto)}
        whileHover={{ scale: 1.02 }}
      >
        <motion.img
          src={produto.imagem}
          alt={produto.nome}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"%3E%3Crect fill="%23f0f0f0" width="200" height="200"/%3E%3Ctext x="50%25" y="50%25" font-size="16" fill="%23999" text-anchor="middle" dy=".3em"%3EIndisponível%3C/text%3E%3C/svg%3E';
          }}
          whileHover={{ scale: 1.1 }}
          transition={{ duration: 0.4 }}
          pointer-events="none"
        />
        
        {/* Overlay gradient ao hover */}
        <motion.div 
          className="absolute inset-0 bg-black/0 group-hover:bg-black/10"
          transition={{ duration: 0.3 }}
        />

        {/* Botão Wishlist */}
        <motion.button
          onClick={() => setIsWishlisted(!isWishlisted)}
          className="absolute top-4 right-4 p-2.5 bg-white/90 hover:bg-white rounded-full shadow-lg transition-all duration-200 backdrop-blur-sm"
          aria-label="Adicionar aos favoritos"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
        >
          <motion.div
            initial={{ scale: 1 }}
            animate={isWishlisted ? { scale: 1.2 } : { scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 10 }}
          >
            <Heart
              size={18}
              className={`transition-colors ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-400 hover:text-red-500'}`}
            />
          </motion.div>
        </motion.button>
        
        {/* Badge de desconto */}
        {desconto > 0 && (
          <motion.div 
            className="absolute top-4 left-4 bg-gradient-to-r from-red-500 to-red-600 text-white px-3 py-1.5 rounded-full text-sm font-bold shadow-lg"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
          >
            -{desconto}%
          </motion.div>
        )}

        {/* Badge de estoque */}
        {!temEstoque && (
          <motion.div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <span className="text-white font-bold text-lg">Fora de Estoque</span>
          </motion.div>
        )}
      </motion.div>

      {/* Conteúdo */}
      <div className="p-4 flex flex-col flex-grow">
        {/* Categoria Badge */}
        <motion.div 
          className="mb-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <span className="inline-block text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full hover:bg-blue-100 transition-colors">
            {produto.categoria}
          </span>
        </motion.div>

        {/* Nome */}
        <motion.h3 
          className="font-semibold text-sm line-clamp-2 mb-2 text-gray-900 group-hover:text-blue-600 transition-colors"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
        >
          {produto.nome}
        </motion.h3>

        {/* Preço */}
        <motion.div 
          className="mb-3 mt-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-xl font-bold text-gray-900">
              R$ {produto.preco.toFixed(2)}
            </span>
            {produto.preco_original > produto.preco && (
              <span className="text-sm text-gray-400 line-through">
                R$ {produto.preco_original.toFixed(2)}
              </span>
            )}
          </div>
        </motion.div>

        {/* Estoque Info */}
        {temEstoque && (
          <motion.p 
            className="text-xs text-green-600 font-medium mb-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
          >
            ✓ {produto.estoque} em estoque
          </motion.p>
        )}

        {/* Botão com animação */}
        <motion.button
          onClick={handleAddToCart}
          disabled={!temEstoque}
          className={`w-full py-2.5 px-3 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 transform ${
            temEstoque
              ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:shadow-lg hover:from-blue-700 hover:to-blue-800'
              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
          }`}
          whileHover={temEstoque ? { scale: 1.02 } : {}}
          whileTap={temEstoque ? { scale: 0.98 } : {}}
          animate={isAdding ? { scale: [1, 1.1, 1] } : {}}
          transition={isAdding ? { duration: 0.6, ease: 'easeInOut' } : {}}
        >
          <motion.div
            animate={isAdding ? { y: [-2, -8, 0] } : {}}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
          >
            <ShoppingCart size={16} />
          </motion.div>
          {isAdding ? 'Adicionado!' : 'Adicionar'}
        </motion.button>
      </div>
    </motion.div>
  );
};

export const ProductCard = memo(ProductCardComponent);
