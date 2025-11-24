import React from 'react';
import { ShoppingCart, Search, Menu, X, Camera } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import logoImg from '../assets/logo.jpg';

interface HeaderProps {
  cartCount: number;
  onCartClick: () => void;
  onSearch?: (termo: string) => void;
  onScannerOpen?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ cartCount, onCartClick, onSearch, onScannerOpen }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [termo, setTermo] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Debounce - aguarda 500ms após o usuário parar de digitar
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (onSearch) {
        setIsSearching(true);
        onSearch(termo);
        setTimeout(() => setIsSearching(false), 300);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [termo, onSearch]);

  const handleClear = () => {
    setTermo('');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200/50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex justify-between items-center gap-4">
          {/* Logo e Menu Mobile */}
          <motion.div 
            className="flex items-center gap-4"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2.5 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isMenuOpen ? (
                <X size={24} className="text-gray-700" />
              ) : (
                <Menu size={24} className="text-gray-700" />
              )}
            </motion.button>

            {/* Logo */}
            <motion.a 
              href="/" 
              className="flex items-center gap-3 group cursor-pointer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <motion.img 
                src={logoImg}
                alt="MultSystems Logo"
                className="h-12 object-contain"
                whileHover={{ scale: 1.05 }}
              />
            </motion.a>
          </motion.div>

          {/* Search Bar - Desktop */}
          <motion.div 
            className="hidden md:flex flex-1 mx-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="w-full relative">
              <motion.input
                type="text"
                value={termo}
                onChange={(e) => setTermo(e.target.value)}
                placeholder="Buscar por nome, código ou SKU..."
                className="w-full px-4 py-2.5 rounded-full border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all bg-gray-50 hover:bg-white"
                whileFocus={{ scale: 1.02 }}
              />
              <motion.div 
                className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2"
                animate={isSearching ? { rotate: 360 } : { rotate: 0 }}
                transition={{ duration: 1, repeat: isSearching ? Infinity : 0 }}
              >
                {termo && !isSearching && (
                  <motion.button
                    type="button"
                    onClick={handleClear}
                    className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-full"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <X size={18} />
                  </motion.button>
                )}
                {!isSearching && !termo && (
                  <Search size={18} className="text-gray-400" />
                )}
              </motion.div>
            </div>
          </motion.div>

          {/* Actions - Scanner, Link e Carrinho */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Link Button */}
            <motion.a
              href="http://localhost:3000/"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 hover:bg-gray-100 rounded-full transition-all duration-300 text-gray-700 hover:text-blue-600 group"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              title="Abrir em nova aba"
            >
              <motion.div
                whileHover={{ rotate: 5 }}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4m-4-6l6-6m0 0l-6 6m6-6v6" />
                </svg>
              </motion.div>
            </motion.a>

            {/* Scanner */}
            <motion.button
              onClick={onScannerOpen}
              className="p-2.5 hover:bg-gray-100 rounded-full transition-all duration-300 text-gray-700 hover:text-blue-600 group"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              title="Escanear SKU"
            >
              <motion.div
                whileHover={{ rotate: -5 }}
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Camera size={24} className="group-hover:scale-110 transition-transform" />
              </motion.div>
            </motion.button>

            {/* Carrinho */}
            <motion.button
              onClick={onCartClick}
              className="relative p-2.5 hover:bg-gray-100 rounded-full transition-all duration-300 flex items-center gap-2 font-medium text-gray-700 hover:text-blue-600 group"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <motion.div 
                className="relative"
                whileHover={{ rotate: 5 }}
              >
                <ShoppingCart size={24} className="group-hover:scale-110 transition-transform" />
                {cartCount > 0 && (
                  <motion.span 
                    className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-lg"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 10 }}
                  >
                    {cartCount > 9 ? '9+' : cartCount}
                  </motion.span>
                )}
              </motion.div>
              <span className="hidden sm:inline text-sm">Carrinho</span>
            </motion.button>
          </div>
        </div>

        {/* Search Bar - Mobile */}
        <motion.div 
          className="md:hidden mt-4"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <div className="relative">
            <input
              type="text"
              value={termo}
              onChange={(e) => setTermo(e.target.value)}
              placeholder="Buscar por nome, código ou SKU..."
              className="w-full px-4 py-2 rounded-full border border-gray-200 focus:border-blue-500 outline-none text-sm transition-all"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
              {termo && !isSearching && (
                <motion.button
                  type="button"
                  onClick={handleClear}
                  className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <X size={16} />
                </motion.button>
              )}
              {!isSearching && !termo && (
                <Search size={16} className="text-gray-400" />
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </header>
  );
};
