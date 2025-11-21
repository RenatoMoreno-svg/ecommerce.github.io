import React, { memo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const PaginationComponent: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);

      if (currentPage > 3) {
        pages.push('...');
      }

      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (currentPage < totalPages - 2) {
        pages.push('...');
      }

      pages.push(totalPages);
    }

    return pages;
  };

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
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1 },
  };

  return (
    <motion.div 
      className="flex items-center justify-center gap-2 mt-12 mb-8 flex-wrap"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Botão anterior */}
      <motion.button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="p-2.5 rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 border border-gray-200 hover:border-blue-500 hover:text-blue-600"
        aria-label="Página anterior"
        variants={itemVariants}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <ChevronLeft size={20} />
      </motion.button>

      {/* Números das páginas */}
      <motion.div 
        className="flex gap-2"
        variants={containerVariants}
      >
        {getPageNumbers().map((page, idx) => (
          <motion.button
            key={idx}
            onClick={() => typeof page === 'number' && onPageChange(page)}
            disabled={typeof page === 'string' || page === currentPage}
            className={`px-3.5 py-2 rounded-lg transition-all duration-300 font-medium ${
              page === currentPage
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200'
                : typeof page === 'number'
                ? 'hover:bg-gray-100 hover:border border-gray-200 text-gray-700'
                : 'cursor-default text-gray-500'
            }`}
            variants={itemVariants}
            whileHover={typeof page === 'number' && page !== currentPage ? { scale: 1.05 } : {}}
            whileTap={typeof page === 'number' && page !== currentPage ? { scale: 0.95 } : {}}
            layout
          >
            {page}
          </motion.button>
        ))}
      </motion.div>

      {/* Botão próximo */}
      <motion.button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="p-2.5 rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 border border-gray-200 hover:border-blue-500 hover:text-blue-600"
        aria-label="Próxima página"
        variants={itemVariants}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <ChevronRight size={20} />
      </motion.button>

      {/* Info */}
      <motion.div 
        className="ml-2 text-sm text-gray-600 bg-gray-50 px-4 py-2 rounded-full font-medium"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        Página <motion.span 
          className="font-bold text-gray-900"
          key={currentPage}
          initial={{ scale: 1.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          {currentPage}
        </motion.span> de{' '}
        <span className="font-bold text-gray-900">{totalPages}</span>
      </motion.div>
    </motion.div>
  );
};

export const Pagination = memo(PaginationComponent);
