import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Filter, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SearchBarProps {
  onSearch: (termo: string) => void;
  placeholder?: string;
}

const SEARCH_SUGGESTIONS = ['Placa mãe', 'Processador', 'Memória RAM', 'SSD', 'Fonte'];

export const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  placeholder = 'Buscar por nome, código, SKU...',
}) => {
  const [termo, setTermo] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounce - aguarda 500ms após o usuário parar de digitar
  useEffect(() => {
    const timer = setTimeout(() => {
      if (termo.trim() || termo === '') {
        setIsSearching(true);
        onSearch(termo);
        setTimeout(() => setIsSearching(false), 300);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [termo, onSearch]);

  // Fechar sugestões ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleClear = () => {
    setTermo('');
    inputRef.current?.focus();
  };

  const handleSuggestionClick = (suggestion: string) => {
    setTermo(suggestion);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const filteredSuggestions = SEARCH_SUGGESTIONS.filter(s =>
    s.toLowerCase().includes(termo.toLowerCase()) && termo.trim() !== ''
  );

  return (
    <motion.div
      ref={containerRef}
      className="w-full"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="relative">
        <motion.div
          className="relative flex items-center"
          whileFocus={{ scale: 1.02 }}
        >
          {/* Ícone de lupa à esquerda */}
          <motion.div
            className="absolute left-4 text-gray-400 pointer-events-none"
            animate={isSearching ? { rotate: 360 } : { rotate: 0 }}
            transition={{ duration: 1, repeat: isSearching ? Infinity : 0 }}
          >
            <Search size={20} />
          </motion.div>

          {/* Input */}
          <motion.input
            ref={inputRef}
            type="text"
            value={termo}
            onChange={(e) => {
              setTermo(e.target.value);
              setShowSuggestions(e.target.value.length > 0);
            }}
            onFocus={() => termo.length > 0 && setShowSuggestions(true)}
            placeholder={placeholder}
            className="w-full pl-12 pr-12 py-3 border-2 border-gray-200 rounded-full focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all bg-white text-gray-900 placeholder-gray-500 text-sm"
            whileFocus={{ 
              borderColor: '#3b82f6',
              boxShadow: '0 0 0 4px rgba(59, 130, 246, 0.1)'
            }}
          />
          
          {/* Botões à direita */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {termo && !isSearching && (
              <motion.button
                type="button"
                onClick={handleClear}
                className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-full"
                aria-label="Limpar busca"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                whileHover={{ scale: 1.15, backgroundColor: 'rgba(243, 244, 246, 1)' }}
                whileTap={{ scale: 0.85 }}
              >
                <X size={18} />
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Sugestões */}
        <AnimatePresence>
          {showSuggestions && filteredSuggestions.length > 0 && (
            <motion.div
              className="absolute top-full mt-2 left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="p-2 space-y-1">
                {filteredSuggestions.map((suggestion, index) => (
                  <motion.button
                    key={suggestion}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full text-left px-4 py-2.5 rounded-lg hover:bg-blue-50 transition-colors flex items-center gap-2 group"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ x: 4 }}
                  >
                    <Zap size={16} className="text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span className="text-sm text-gray-700">{suggestion}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Indicador de busca ativa */}
        {isSearching && (
          <motion.div
            className="absolute right-3 top-1/2 -translate-y-1/2"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <Search size={18} className="text-blue-600" />
          </motion.div>
        )}
      </div>

      {/* Info de ajuda */}
      {!termo && (
        <motion.p
          className="text-xs text-gray-500 mt-2 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          💡 Dica: Busque por nome, código do produto ou SKU
        </motion.p>
      )}
    </motion.div>
  );
};
