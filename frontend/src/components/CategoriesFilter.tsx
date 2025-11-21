import React, { memo, useState, useMemo } from 'react';
import { Check, Grid3x3, Search, X, ChevronDown, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface CategoriesFilterProps {
  categorias: string[];
  categoriaSelecionada: string | undefined;
  onSelectCategoria: (categoria: string | undefined) => void;
}

type SortType = 'alphabetical' | 'relevance' | 'count';

const CategoriesFilterComponent: React.FC<CategoriesFilterProps> = ({
  categorias,
  categoriaSelecionada,
  onSelectCategoria,
}) => {
  const [searchTermo, setSearchTermo] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [sortBy, setSortBy] = useState<SortType>('relevance');

  // Filtrar categorias baseado na busca
  const categoriasFiltradas = useMemo(() => {
    let filtered = categorias.filter(cat =>
      cat.toLowerCase().includes(searchTermo.toLowerCase())
    );

    // Aplicar ordenação
    if (sortBy === 'alphabetical') {
      filtered.sort((a, b) => a.localeCompare(b));
    } else if (sortBy === 'count') {
      // Simular contagem (em produção viriam do backend)
      filtered.sort((a, b) => b.length - a.length);
    }
    // relevance usa ordem original

    return filtered;
  }, [categorias, searchTermo, sortBy]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
  };

  const isFiltered = searchTermo !== '' || sortBy !== 'relevance';

  return (
    <motion.div 
      className="flex flex-col gap-4"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div 
        className="flex items-center gap-2 mb-2"
        variants={itemVariants}
      >
        <motion.div whileHover={{ rotate: 10 }}>
          <Grid3x3 size={20} className="text-blue-600" />
        </motion.div>
        <h3 className="font-bold text-gray-900">Categorias</h3>
        {categorias.length > 0 && (
          <motion.span 
            className="ml-auto text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-semibold"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            {categoriasFiltradas.length}
          </motion.span>
        )}
      </motion.div>

      {/* Search Input para categorias */}
      {categorias.length > 5 && (
        <motion.div
          className="relative"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <input
            type="text"
            value={searchTermo}
            onChange={(e) => setSearchTermo(e.target.value)}
            placeholder="Buscar categoria..."
            className="w-full px-3 py-2 pl-9 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
          />
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          {searchTermo && (
            <motion.button
              onClick={() => setSearchTermo('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <X size={16} />
            </motion.button>
          )}
        </motion.div>
      )}

      {/* Botão Filtro Avançado */}
      {categorias.length > 3 && (
        <motion.button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center justify-between px-3 py-2 text-sm text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-all"
          variants={itemVariants}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <span className="font-medium">⚙️ Opções avançadas</span>
          <motion.div
            animate={{ rotate: showAdvanced ? 180 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <ChevronDown size={16} />
          </motion.div>
        </motion.button>
      )}

      {/* Filtro Avançado - Expandível */}
      <AnimatePresence>
        {showAdvanced && (
          <motion.div
            className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {/* Ordenação */}
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-2">
                Ordenar por:
              </label>
              <div className="space-y-2">
                {(['relevance', 'alphabetical', 'count'] as const).map((option) => (
                  <motion.label
                    key={option}
                    className="flex items-center gap-2 cursor-pointer"
                    whileHover={{ x: 2 }}
                  >
                    <input
                      type="radio"
                      name="sort"
                      value={option}
                      checked={sortBy === option}
                      onChange={(e) => setSortBy(e.target.value as SortType)}
                      className="w-4 h-4 accent-blue-600 cursor-pointer"
                    />
                    <span className="text-sm text-gray-700">
                      {option === 'relevance' && '🎯 Relevância'}
                      {option === 'alphabetical' && '🔤 Alfabética'}
                      {option === 'count' && '📊 Populares'}
                    </span>
                  </motion.label>
                ))}
              </div>
            </div>

            {/* Info */}
            <div className="bg-blue-50 border border-blue-200 rounded p-2">
              <p className="text-xs text-blue-900">
                💡 Dica: Use a busca acima para filtrar categorias por nome
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lista de categorias */}
      <motion.div className="space-y-2" variants={containerVariants}>
        {/* Todas as categorias */}
        <motion.button
          onClick={() => onSelectCategoria(undefined)}
          className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-300 flex items-center justify-between group ${
            !categoriaSelecionada
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
              : 'text-gray-700 hover:bg-gray-100 border border-transparent hover:border-gray-200'
          }`}
          variants={itemVariants}
          whileHover={{ scale: 1.02, translateX: 4 }}
          whileTap={{ scale: 0.98 }}
        >
          <span className="font-medium">Todas ({categorias.length})</span>
          {!categoriaSelecionada && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Check size={18} />
            </motion.div>
          )}
        </motion.button>

        {/* Categorias filtradas */}
        {categoriasFiltradas.length > 0 ? (
          categoriasFiltradas.map((categoria, index) => (
            <motion.button
              key={categoria}
              onClick={() => onSelectCategoria(categoria)}
              className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-300 flex items-center justify-between text-sm font-medium group ${
                categoriaSelecionada === categoria
                  ? 'bg-blue-100 text-blue-900 border border-blue-300 shadow-sm'
                  : 'text-gray-700 hover:bg-gray-100 border border-transparent hover:border-gray-200'
              }`}
              variants={itemVariants}
              whileHover={{ scale: 1.02, translateX: 4 }}
              whileTap={{ scale: 0.98 }}
              layout
              custom={index}
            >
              <span className="truncate">{categoria}</span>
              {categoriaSelecionada === categoria && (
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ duration: 0.3 }}
                  className="text-blue-600 flex-shrink-0"
                >
                  <Check size={16} />
                </motion.div>
              )}
            </motion.button>
          ))
        ) : (
          <motion.div
            className="text-center py-6 text-gray-500"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <p className="text-sm">Nenhuma categoria encontrada</p>
          </motion.div>
        )}
      </motion.div>

      {/* Botões de ação */}
      <div className="flex gap-2">
        {/* Botão para limpar filtro (se houver seleção) */}
        {categoriaSelecionada && (
          <motion.button
            onClick={() => onSelectCategoria(undefined)}
            className="flex-1 py-2 px-4 text-sm text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-all font-medium"
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            ✕ Limpar Categoria
          </motion.button>
        )}

        {/* Botão resetar filtros avançados */}
        {isFiltered && (
          <motion.button
            onClick={() => {
              setSearchTermo('');
              setSortBy('relevance');
            }}
            className="flex-1 py-2 px-4 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all font-medium flex items-center justify-center gap-1"
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <RotateCcw size={14} />
            Resetar
          </motion.button>
        )}
      </div>
    </motion.div>
  );
};

export const CategoriesFilter = memo(CategoriesFilterComponent);
