"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { motion } from "framer-motion";
import { Button } from "./Button";
import { Card, CardTitle } from "./Card";

interface EnhancedErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  showRetry?: boolean;
  title?: string;
}

interface EnhancedErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class EnhancedErrorBoundary extends Component<
  EnhancedErrorBoundaryProps,
  EnhancedErrorBoundaryState
> {
  constructor(props: EnhancedErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): EnhancedErrorBoundaryState {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Appeler le callback onError si fourni
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Logger l'erreur pour le débogage
    console.error("EnhancedErrorBoundary caught an error:", error, errorInfo);
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError) {
      // Fallback personnalisé si fourni
      if (this.props.fallback) {
        return <>{this.props.fallback}</>;
      }

      // Fallback par défaut amélioré
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-md"
          >
            <Card className="border-red-200 bg-red-50">
              <div className="p-6">
                <div className="text-center">
                  <div className="mb-4">
                    <svg
                      className="mx-auto h-12 w-12 text-red-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 2.502-3.18V9.18c0-1.513-1.962-3.18-3.502-3.18H5.418C3.878 6 2 7.667 2 9.18v11.64c0 1.513 1.878 3.18 3.418 3.18h13.856z"
                      />
                    </svg>
                  </div>
                  
                  <CardTitle className="mb-2 text-red-800">
                    {this.props.title || "Une erreur est survenue"}
                  </CardTitle>
                  
                  <p className="mb-6 text-sm text-red-600">
                    {this.state.error?.message || 
                      "Une erreur inattendue s'est produite. Veuillez réessayer ou contacter le support si le problème persiste."}
                  </p>

                  {this.props.showRetry !== false && (
                    <div className="flex flex-col gap-3">
                      <Button
                        onClick={this.handleRetry}
                        variant="default"
                        className="w-full"
                        aria-label="Réessayer l'opération"
                      >
                        Réessayer
                      </Button>
                      
                      <Button
                        onClick={() => window.location.reload()}
                        variant="ghost"
                        className="w-full"
                        aria-label="Recharger la page"
                      >
                        Recharger la page
                      </Button>
                    </div>
                  )}

                  {process.env.NODE_ENV === 'development' && this.state.errorInfo && (
                    <details className="mt-4 text-left">
                      <summary className="cursor-pointer text-sm font-medium text-red-700 hover:text-red-800">
                        Détails techniques (développement)
                      </summary>
                      <pre className="mt-2 overflow-auto bg-red-100 p-2 text-xs text-red-800 rounded">
                        <code>
                          {this.state.error && this.state.error.toString()}
                          {this.state.errorInfo.componentStack}
                        </code>
                      </pre>
                    </details>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Hook pour utiliser l'ErrorBoundary fonctionnel
 */
export function useErrorHandler() {
  const handleError = React.useCallback((error: Error, errorInfo?: ErrorInfo) => {
    // Logger l'erreur
    console.error("Error caught by error handler:", error, errorInfo);
    
    // Envoyer à un service de monitoring en production
    if (process.env.NODE_ENV === 'production') {
      // TODO: Intégrer avec un service comme Sentry
      // Sentry.captureException(error, { contexts: { react: { componentStack: errorInfo?.componentStack } } });
    }
  }, []);

  return { handleError };
}

/**
 * Composant d'ErrorBoundary simplifié pour les cas courants
 */
export function SimpleErrorBoundary({ 
  children, 
  title = "Erreur",
  showRetry = true 
}: { 
  children: ReactNode; 
  title?: string; 
  showRetry?: boolean; 
}) {
  return (
    <EnhancedErrorBoundary
      title={title}
      showRetry={showRetry}
      fallback={
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="text-center">
            <p className="text-slate-600">{title}</p>
            {showRetry && (
              <Button
                onClick={() => window.location.reload()}
                variant="ghost"
                size="sm"
                className="mt-2"
                aria-label="Recharger la page"
              >
                Réessayer
              </Button>
            )}
          </div>
        </div>
      }
    >
      {children}
    </EnhancedErrorBoundary>
  );
}
