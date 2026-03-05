"use client";

import React, { Suspense as ReactSuspense, ReactNode } from "react";
import { motion } from "framer-motion";
import { Spinner } from "./Spinner";

interface EnhancedSuspenseProps {
  children: ReactNode;
  fallback?: ReactNode;
  delay?: number;
  minHeight?: string;
  className?: string;
}

/**
 * Composant Suspense amélioré avec animations et accessibilité
 */
export function EnhancedSuspense({
  children,
  fallback,
  delay = 200,
  minHeight = "200px",
  className = "",
}: EnhancedSuspenseProps) {
  const [showFallback, setShowFallback] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setShowFallback(true);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay]);

  const defaultFallback = (
    <div 
      className={`flex items-center justify-center ${minHeight.includes('h-') ? minHeight : `min-h-[${minHeight}]`} ${className}`}
      role="status"
      aria-label="Chargement en cours"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ 
          duration: 0.3,
          ease: "easeInOut"
        }}
        className="flex flex-col items-center gap-4"
      >
        <Spinner 
          className="h-8 w-8 text-brand-500" 
          aria-hidden="true"
        />
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.3 }}
          className="text-sm text-slate-500"
        >
          Chargement...
        </motion.p>
      </motion.div>
    </div>
  );

  const fallbackToShow = showFallback ? (fallback || defaultFallback) : null;

  return (
    <ReactSuspense fallback={fallbackToShow}>
      {children}
    </ReactSuspense>
  );
}

/**
 * Composant pour les chargements de page
 */
export function PageSuspense({ children }: { children: ReactNode }) {
  return (
    <EnhancedSuspense
      minHeight="100vh"
      fallback={
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center gap-6"
          >
            <div className="relative">
              <Spinner className="h-12 w-12 text-brand-500" aria-hidden="true" />
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-brand-200"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ 
                  duration: 1.5, 
                  repeat: Infinity, 
                  ease: "easeInOut" 
                }}
              />
            </div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="text-center"
            >
              <h2 className="text-lg font-medium text-slate-700 mb-2">
                Chargement de la page...
              </h2>
              <p className="text-sm text-slate-500">
                Veuillez patienter pendant que nous préparons votre contenu
              </p>
            </motion.div>
          </motion.div>
        </div>
      }
    >
      {children}
    </EnhancedSuspense>
  );
}

/**
 * Composant pour les chargements de contenu
 */
export function ContentSuspense({ 
  children, 
  fallback,
  className 
}: { 
  children: ReactNode; 
  fallback?: ReactNode; 
  className?: string; 
}) {
  return (
    <EnhancedSuspense
      minHeight="300px"
      className={className}
      fallback={
        fallback || (
          <div className="flex items-center justify-center p-8">
            <div className="flex items-center gap-3">
              <Spinner className="h-5 w-5 text-brand-500" aria-hidden="true" />
              <span className="text-sm text-slate-500">Chargement...</span>
            </div>
          </div>
        )
      }
    >
      {children}
    </EnhancedSuspense>
  );
}

/**
 * Hook pour gérer les états de chargement personnalisés
 */
export function useLoadingState(initialState = false) {
  const [isLoading, setIsLoading] = React.useState(initialState);

  const startLoading = React.useCallback(() => {
    setIsLoading(true);
  }, []);

  const stopLoading = React.useCallback(() => {
    setIsLoading(false);
  }, []);

  const toggleLoading = React.useCallback(() => {
    setIsLoading(prev => !prev);
  }, []);

  return {
    isLoading,
    setIsLoading,
    startLoading,
    stopLoading,
    toggleLoading,
  };
}

/**
 * Composant Skeleton pour les chargements de contenu
 */
export function Skeleton({ 
  className = "", 
  height = "h-4", 
  width = "w-full" 
}: { 
  className?: string; 
  height?: string; 
  width?: string; 
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className={`${height} ${width} rounded bg-slate-200 ${className}`}
      role="presentation"
      aria-hidden="true"
    />
  );
}

/**
 * Composant Skeleton Card
 */
export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-3 p-4">
      <Skeleton height="h-6" width="w-3/4" className="mb-4" />
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton key={index} height="h-4" />
      ))}
    </div>
  );
}
