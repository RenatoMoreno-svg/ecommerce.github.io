import React from 'react';
import { AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface ErrorProps {
  message: string;
  onRetry?: () => void;
}

export const Error: React.FC<ErrorProps> = ({ message, onRetry }) => {
  return (
    <motion.div 
      className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-xl p-5 flex gap-3 items-start shadow-sm"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
      </motion.div>
      <div className="flex-1">
        <motion.p 
          className="text-red-800 font-semibold"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          Erro ao carregar
        </motion.p>
        <motion.p 
          className="text-red-700 text-sm mt-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
        >
          {message}
        </motion.p>
        {onRetry && (
          <motion.button
            onClick={onRetry}
            className="mt-3 px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg text-sm hover:from-red-700 hover:to-red-800 transition font-medium shadow-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Tentar Novamente
          </motion.button>
        )}
      </div>
    </motion.div>
  );
};
