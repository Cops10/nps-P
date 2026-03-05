"use client";

import React from "react";
import { Button } from "./Button";

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error?: Error; reset: () => void }>;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Error Boundary caught an error:", error, errorInfo);
  }

  reset = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback;
      return <FallbackComponent error={this.state.error} reset={this.reset} />;
    }

    return this.props.children;
  }
}

function DefaultErrorFallback({ error, reset }: { error?: Error; reset: () => void }) {
  return (
    <div className="min-h-[200px] flex items-center justify-center">
      <div className="text-center p-6 bg-red-50 rounded-xl border border-red-200 max-w-md">
        <div className="text-red-600 text-4xl mb-4">⚠️</div>
        <h2 className="text-lg font-semibold text-red-900 mb-2">
          Une erreur est survenue
        </h2>
        <p className="text-red-700 mb-4">
          {error?.message || "Une erreur inattendue s'est produite."}
        </p>
        <Button onClick={reset} variant="outline" size="sm">
          Réessayer
        </Button>
      </div>
    </div>
  );
}
