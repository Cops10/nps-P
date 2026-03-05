"use client";

import React, { createContext, useContext, useCallback, useState, useEffect, ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, AlertCircle, Info, X } from "lucide-react";

type ToastType = "success" | "error" | "warning" | "info";

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
  persistent?: boolean;
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
  clearAllToasts: () => void;
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  warning: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const addToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast: Toast = { ...toast, id };

    setToasts(prev => [...prev, newToast]);

    // Auto-suppression si non persistant
    if (!toast.persistent) {
      setTimeout(() => {
        removeToast(id);
      }, toast.duration || 5000);
    }
  }, [removeToast]);

  const clearAllToasts = useCallback(() => {
    setToasts([]);
  }, [setToasts]);

  const success = useCallback((title: string, message?: string) => {
    addToast({ type: "success", title, message, duration: 3000 });
  }, [addToast]);

  const error = useCallback((title: string, message?: string) => {
    addToast({ type: "error", title, message, duration: 8000 });
  }, [addToast]);

  const warning = useCallback((title: string, message?: string) => {
    addToast({ type: "warning", title, message, duration: 6000 });
  }, [addToast]);

  const info = useCallback((title: string, message?: string) => {
    addToast({ type: "info", title, message, duration: 4000 });
  }, [addToast]);

  const value: ToastContextType = {
    toasts,
    addToast,
    removeToast,
    clearAllToasts,
    success,
    error,
    warning,
    info,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer />
    </ToastContext.Provider>
  );
};

/**
 * Conteneur de toasts avec animations et accessibilité
 */
function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div
      className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            onRemove={removeToast}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

/**
 * Composant Toast individuel
 */
function ToastItem({ 
  toast, 
  onRemove 
}: { 
  toast: Toast; 
  onRemove: (id: string) => void; 
}) {
  const getIcon = () => {
    switch (toast.type) {
      case "success":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "error":
        return <XCircle className="h-5 w-5 text-red-500" />;
      case "warning":
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      case "info":
        return <Info className="h-5 w-5 text-blue-500" />;
      default:
        return <Info className="h-5 w-5 text-slate-500" />;
    }
  };

  const getColors = () => {
    switch (toast.type) {
      case "success":
        return "bg-green-50 border-green-200 text-green-800";
      case "error":
        return "bg-red-50 border-red-200 text-red-800";
      case "warning":
        return "bg-yellow-50 border-yellow-200 text-yellow-800";
      case "info":
        return "bg-blue-50 border-blue-200 text-blue-800";
      default:
        return "bg-slate-50 border-slate-200 text-slate-800";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: -20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: -20 }}
      transition={{ 
        type: "spring", 
        stiffness: 300, 
        damping: 30 
      }}
      className={`
        pointer-events-auto
        max-w-sm w-full
        rounded-lg border
        shadow-lg
        backdrop-blur-sm
        ${getColors()}
      `}
      role="alert"
      aria-atomic="true"
    >
      <div className="flex items-start gap-3 p-4">
        <div className="flex-shrink-0 mt-0.5">
          {getIcon()}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-medium text-sm leading-tight">
              {toast.title}
            </h4>
            
            <button
              onClick={() => onRemove(toast.id)}
              className="flex-shrink-0 rounded-md p-1 hover:bg-black/5 transition-colors"
              aria-label="Fermer la notification"
              type="button"
            >
              <X className="h-4 w-4 opacity-60" />
            </button>
          </div>
          
          {toast.message && (
            <p className="mt-1 text-sm opacity-90 leading-relaxed">
              {toast.message}
            </p>
          )}
          
          {toast.action && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              onClick={toast.action.onClick}
              className="mt-3 w-full rounded-md px-3 py-2 text-sm font-medium bg-white/20 hover:bg-white/30 transition-colors border border-white/30"
              type="button"
            >
              {toast.action.label}
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Hook pour les toasts avec méthodes raccourcies
 */
export function useAdvancedToast() {
  const toast = useToast();

  return {
    ...toast,
    // Méthodes additionnelles
    showSuccess: (message: string) => toast.success("Succès", message),
    showError: (message: string) => toast.error("Erreur", message),
    showWarning: (message: string) => toast.warning("Attention", message),
    showInfo: (message: string) => toast.info("Information", message),
    
    // Toast avec action
    withAction: (type: ToastType, title: string, actionLabel: string, actionFn: () => void, message?: string) => {
      toast.addToast({
        type,
        title,
        message,
        action: {
          label: actionLabel,
          onClick: actionFn,
        },
      });
    },
    
    // Toast persistant
    persistent: (type: ToastType, title: string, message?: string) => {
      toast.addToast({
        type,
        title,
        message,
        persistent: true,
      });
    },
  };
}

export { ToastProvider };
