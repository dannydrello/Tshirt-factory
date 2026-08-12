import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Toast: React.FC = () => {
  const { toast } = useApp();

  if (!toast) return null;

  const bgColors = {
    success: 'bg-zinc-900 border-yellow-400 text-white',
    error: 'bg-red-900 border-red-500 text-white',
    info: 'bg-zinc-900 border-zinc-700 text-white',
  };

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-yellow-400 shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />,
    info: <Info className="w-5 h-5 text-zinc-400 shrink-0" />,
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        className="fixed bottom-6 right-6 z-50 max-w-md"
      >
        <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-md ${bgColors[toast.type]}`}>
          {icons[toast.type]}
          <p className="text-sm font-medium">{toast.message}</p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
