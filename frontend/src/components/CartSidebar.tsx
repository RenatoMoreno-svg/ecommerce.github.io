import React from 'react';
import { Cart, CartItem } from '../types/products';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface CartSidebarProps {
  cart: Cart;
  isOpen: boolean;
  onClose: () => void;
  onRemoveItem: (produtoId: string) => void;
  onUpdateQuantity: (produtoId: string, quantidade: number) => void;
  onCheckout: () => void;
  whatsappUrl: string;
}

// Componentes extraídos para melhor organização
const CartOverlay: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <motion.div
    className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm pointer-events-auto"
    onClick={onClose}
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.2 }}
  />
);

const CartHeader: React.FC<{ itemCount: number; onClose: () => void }> = ({ itemCount, onClose }) => (
  <motion.div 
    className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 flex justify-between items-center shadow-lg"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ delay: 0.2 }}
  >
    <div className="flex items-center gap-3">
      <motion.div 
        className="p-2.5 bg-white/20 rounded-lg backdrop-blur-sm"
        whileHover={{ scale: 1.05, rotate: 5 }}
      >
        <ShoppingBag size={20} />
      </motion.div>
      <div>
        <h2 className="text-lg font-bold">Carrinho</h2>
        <p className="text-blue-100 text-sm">{itemCount} item(s)</p>
      </div>
    </div>
    <motion.button
      onClick={onClose}
      className="text-xl hover:opacity-80 transition-opacity p-2 hover:bg-white/10 rounded-lg"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      aria-label="Fechar carrinho"
    >
      ✕
    </motion.button>
  </motion.div>
);

const EmptyCart: React.FC = () => (
  <motion.div 
    className="flex flex-col items-center justify-center h-full text-center py-12"
    initial={{ scale: 0.8, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    transition={{ delay: 0.4 }}
  >
    <motion.div 
      animate={{ y: [0, -10, 0] }}
      transition={{ duration: 2, repeat: Infinity }}
    >
      <ShoppingBag size={48} className="text-gray-300 mb-4 mx-auto" />
    </motion.div>
    <p className="text-gray-500 font-medium">Seu carrinho está vazio</p>
    <p className="text-gray-400 text-sm mt-2">Adicione produtos para começar</p>
  </motion.div>
);

const CartItemComponent = React.forwardRef<
  HTMLDivElement,
  {
    item: CartItem;
    index: number;
    onUpdateQuantity: (id: string, qty: number) => void;
    onRemoveItem: (id: string) => void;
  }
>(({ item, index, onUpdateQuantity, onRemoveItem }, ref) => (
  <motion.div
    ref={ref}
    className="flex gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group"
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: 20 }}
    transition={{ delay: index * 0.05 }}
    layout
  >
    {/* Imagem */}
    <motion.img
      src={item.produto.imagem}
      alt={item.produto.nome}
      className="w-20 h-20 rounded-lg object-cover bg-white flex-shrink-0"
      whileHover={{ scale: 1.05 }}
      onError={(e) => {
        e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="80"%3E%3Crect fill="%23f0f0f0" width="80" height="80"/%3E%3C/svg%3E';
      }}
    />

    {/* Info */}
    <div className="flex-1 min-w-0">
      <p className="font-medium text-gray-900 line-clamp-2 text-sm">
        {item.produto.nome}
      </p>
      <p className="text-blue-600 font-bold mt-1">
        R$ {(item.produto.preco * item.quantidade).toFixed(2)}
      </p>

      {/* Controles de Quantidade */}
      <div className="flex items-center gap-2 mt-2 bg-white rounded-lg p-1 w-fit">
        <motion.button
          onClick={() => onUpdateQuantity(item.produto.id, Math.max(1, item.quantidade - 1))}
          className="p-1 hover:bg-gray-100 rounded transition-colors"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          aria-label="Diminuir quantidade"
        >
          <Minus size={14} />
        </motion.button>
        <span className="text-xs font-bold w-6 text-center">{item.quantidade}</span>
        <motion.button
          onClick={() => onUpdateQuantity(item.produto.id, item.quantidade + 1)}
          disabled={item.quantidade >= item.produto.estoque}
          className="p-1 hover:bg-gray-100 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          whileHover={{ scale: item.quantidade < item.produto.estoque ? 1.1 : 1 }}
          whileTap={{ scale: item.quantidade < item.produto.estoque ? 0.9 : 1 }}
          aria-label="Aumentar quantidade"
        >
          <Plus size={14} />
        </motion.button>
      </div>
    </div>

    {/* Botão Remover */}
    <motion.button
      onClick={() => onRemoveItem(item.produto.id)}
      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      aria-label="Remover do carrinho"
    >
      <Trash2 size={16} />
    </motion.button>
  </motion.div>
));

CartItemComponent.displayName = 'CartItemComponent';

const CartFooter: React.FC<{
  total: number;
  hasItems: boolean;
  whatsappUrl: string;
  onCheckout: () => void;
  onClose: () => void;
}> = ({ total, hasItems, whatsappUrl, onCheckout, onClose }) => (
  <motion.div 
    className="border-t border-gray-200 p-6 space-y-3 bg-gradient-to-t from-gray-50 to-transparent pointer-events-auto"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.4 }}
  >
    {/* Total */}
    <div className="flex justify-between items-center pb-4">
      <span className="text-gray-700 font-medium">Subtotal:</span>
      <motion.span 
        className="text-2xl font-bold text-blue-600"
        key={total}
        initial={{ scale: 1.2, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300 }}
      >
        R$ {total.toFixed(2)}
      </motion.span>
    </div>

    {/* Botão Checkout */}
    <motion.button
      onClick={() => {
        onCheckout();
        onClose();
      }}
      disabled={!hasItems}
      className="w-full py-3 px-4 rounded-xl font-semibold text-center bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
      whileHover={{ scale: hasItems ? 1.02 : 1 }}
      whileTap={{ scale: hasItems ? 0.98 : 1 }}
    >
      <span>Ir para Checkout</span>
      <motion.div
        animate={{ x: [0, 4, 0] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        <ArrowRight size={18} />
      </motion.div>
    </motion.button>

    {/* Botão WhatsApp */}
    <motion.a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`block w-full py-3 px-4 rounded-xl font-semibold text-center transition-all ${
        hasItems
          ? 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700'
          : 'bg-gray-200 text-gray-400 cursor-not-allowed'
      }`}
      whileHover={{ scale: hasItems ? 1.02 : 1 }}
      whileTap={{ scale: hasItems ? 0.98 : 1 }}
    >
      💬 Enviar Orçamento
    </motion.a>

    {/* Botão Continuar Comprando */}
    <motion.button
      onClick={onClose}
      className="w-full py-2.5 px-4 text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all font-medium"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      Continuar Comprando
    </motion.button>
  </motion.div>
);

export const CartSidebar: React.FC<CartSidebarProps> = ({
  cart,
  isOpen,
  onClose,
  onRemoveItem,
  onUpdateQuantity,
  onCheckout,
  whatsappUrl,
}) => {
  const isEmpty = cart.itens.length === 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <CartOverlay onClose={onClose} />

          {/* Sidebar */}
          <motion.div
            className="fixed top-0 right-0 h-screen w-full md:w-96 bg-white shadow-2xl z-50 flex flex-col pointer-events-auto"
            initial={{ x: 400 }}
            animate={{ x: 0 }}
            exit={{ x: 400 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <CartHeader itemCount={cart.quantidade_total} onClose={onClose} />

            {/* Itens do Carrinho */}
            <motion.div 
              className="flex-1 overflow-y-auto p-6 space-y-4 pointer-events-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {isEmpty ? (
                <EmptyCart />
              ) : (
                <AnimatePresence mode="popLayout">
                  {cart.itens.map((item, index) => (
                    <CartItemComponent
                      key={item.produto.id}
                      item={item}
                      index={index}
                      onUpdateQuantity={onUpdateQuantity}
                      onRemoveItem={onRemoveItem}
                    />
                  ))}
                </AnimatePresence>
              )}
            </motion.div>

            {/* Footer com botões */}
            {!isEmpty && (
              <CartFooter
                total={cart.total}
                hasItems={!isEmpty}
                whatsappUrl={whatsappUrl}
                onCheckout={onCheckout}
                onClose={onClose}
              />
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
