import { createContext, useContext, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

const Toast = ({ toast, onRemove }) => {
  const getToastIcon = (type) => {
    const iconClass = "w-5 h-5 text-white";
    switch (type) {
      case 'success':
        return (
          <svg className={iconClass} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        );
      case 'error':
        return (
          <svg className={iconClass} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        );
      case 'info':
        return (
          <svg className={iconClass} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        );
      default:
        return null;
    }
  };

  const getToastColors = (type) => {
    // Return CSS custom properties instead of hardcoded Tailwind classes
    switch (type) {
      case 'success':
        return {
          backgroundColor: 'var(--success-color)',
          borderColor: 'var(--success-color)',
          color: 'white'
        };
      case 'error':
        return {
          backgroundColor: 'var(--error-color)',
          borderColor: 'var(--error-color)',
          color: 'white'
        };
      case 'info':
        return {
          backgroundColor: 'var(--accent-color)',
          borderColor: 'var(--accent-color)',
          color: 'white'
        };
      default:
        return {
          backgroundColor: 'var(--card-bg)',
          borderColor: 'var(--border-color)',
          color: 'var(--text-primary)'
        };
    }
  };

  return (
    <motion.div
      className="flex items-center p-4 mb-3 rounded-lg border shadow-lg"
      style={{
        ...getToastColors(toast.type),
        boxShadow: '0 10px 25px -5px var(--shadow-color), 0 10px 10px -5px var(--shadow-color)'
      }}
      initial={{ opacity: 0, x: 300, scale: 0.8 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 300, scale: 0.8 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      layout
    >
      <div className="flex-shrink-0 mr-3">
        {getToastIcon(toast.type)}
      </div>
      
      <div className="flex-1">
        {toast.title && (
          <h4 className="font-medium mb-1">{toast.title}</h4>
        )}
        <p className="text-sm">{toast.message}</p>
      </div>

      <button
        onClick={() => onRemove(toast.id)}
        className="ml-3 flex-shrink-0 text-white/80 hover:text-white transition-colors"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>
    </motion.div>
  );
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = ({ type = 'info', title, message, duration = 3000 }) => {
    const id = Date.now() + Math.random();
    const toast = { id, type, title, message };
    
    setToasts(prev => [...prev, toast]);

    // Auto remove after duration
    setTimeout(() => {
      removeToast(id);
    }, duration);

    return id;
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const showSuccess = (message, title = 'Success') => {
    return addToast({ type: 'success', title, message });
  };

  const showError = (message, title = 'Error') => {
    return addToast({ type: 'error', title, message });
  };

  const showInfo = (message, title = 'Info') => {
    return addToast({ type: 'info', title, message });
  };

  const value = {
    addToast,
    removeToast,
    showSuccess,
    showError,
    showInfo,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      
      {/* Toast Container */}
      <div className="fixed top-4 right-4 z-[9999] max-w-sm w-full pointer-events-none">
        <div className="pointer-events-auto">
          <AnimatePresence mode="popLayout">
            {toasts.map(toast => (
              <Toast 
                key={toast.id} 
                toast={toast} 
                onRemove={removeToast}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>
    </ToastContext.Provider>
  );
};
