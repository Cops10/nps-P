"use client";

import React, { Suspense } from "react";
import { ErrorBoundary } from "./ErrorBoundary";
import { LoadingSpinner, CardSkeleton } from "./LoadingStates";

interface SuspenseBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  errorFallback?: React.ComponentType<{ error?: Error; reset: () => void }>;
  loadingType?: "spinner" | "skeleton" | "card" | "custom";
  className?: string;
}

export function SuspenseBoundary({
  children,
  fallback,
  errorFallback,
  loadingType = "spinner",
  className,
}: SuspenseBoundaryProps) {
  const getFallback = () => {
    if (fallback) return fallback;
    
    switch (loadingType) {
      case "spinner":
        return (
          <div className="flex items-center justify-center p-8">
            <LoadingSpinner text="Chargement..." />
          </div>
        );
      case "skeleton":
        return (
          <div className="p-6 space-y-4">
            <div className="h-8 bg-slate-200 rounded w-1/3 animate-pulse"></div>
            <div className="space-y-2">
              <div className="h-4 bg-slate-200 rounded w-full animate-pulse"></div>
              <div className="h-4 bg-slate-200 rounded w-3/4 animate-pulse"></div>
            </div>
          </div>
        );
      case "card":
        return <CardSkeleton />;
      default:
        return (
          <div className="flex items-center justify-center p-8">
            <LoadingSpinner text="Chargement..." />
          </div>
        );
    }
  };

  return (
    <ErrorBoundary fallback={errorFallback}>
      <Suspense fallback={getFallback()}>
        <div className={className}>
          {children}
        </div>
      </Suspense>
    </ErrorBoundary>
  );
}

// Boundary spécifique pour les listes
export function ListSuspense({ children }: { children: React.ReactNode }) {
  return (
    <SuspenseBoundary
      loadingType="skeleton"
      className="space-y-2"
    >
      {children}
    </SuspenseBoundary>
  );
}

// Boundary spécifique pour les formulaires
export function FormSuspense({ children }: { children: React.ReactNode }) {
  return (
    <SuspenseBoundary
      loadingType="custom"
      fallback={
        <div className="space-y-6">
          <div className="h-8 bg-slate-200 rounded w-32 animate-pulse"></div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 bg-slate-200 rounded w-24 animate-pulse"></div>
                <div className="h-10 bg-slate-200 rounded w-full animate-pulse"></div>
              </div>
            ))}
            <div className="h-10 bg-slate-200 rounded w-32 animate-pulse"></div>
          </div>
        </div>
      }
    >
      {children}
    </SuspenseBoundary>
  );
}

// Boundary spécifique pour les grilles
export function GridSuspense({ children }: { children: React.ReactNode }) {
  return (
    <SuspenseBoundary
      loadingType="card"
      className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
    >
      {children}
    </SuspenseBoundary>
  );
}

// Boundary spécifique pour les tables
export function TableSuspense({ children }: { children: React.ReactNode }) {
  return (
    <SuspenseBoundary
      loadingType="custom"
      fallback={
        <div className="space-y-2">
          <div className="grid grid-cols-4 gap-4 p-4 border-b border-slate-200">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-4 bg-slate-200 rounded animate-pulse"></div>
            ))}
          </div>
          {[1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="grid grid-cols-4 gap-4 p-4 border-b border-slate-100">
              {[1, 2, 3, 4].map((col) => (
                <div key={col} className="h-4 bg-slate-200 rounded animate-pulse"></div>
              ))}
            </div>
          ))}
        </div>
      }
    >
      {children}
    </SuspenseBoundary>
  );
}
