"use client";

import { useEffect, useState } from "react";

interface PerformanceMetrics {
  fcp: number; // First Contentful Paint
  lcp: number; // Largest Contentful Paint
  fid: number; // First Input Delay
  cls: number; // Cumulative Layout Shift
  ttfb: number; // Time to First Byte
}

interface PerformanceMonitorProps {
  onMetricsUpdate?: (metrics: PerformanceMetrics) => void;
  enableLogging?: boolean;
}

export function PerformanceMonitor({ 
  onMetricsUpdate, 
  enableLogging = process.env.NODE_ENV === "development" 
}: PerformanceMonitorProps) {
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.performance) return;

    const measurePerformance = () => {
      try {
        const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
        const paint = performance.getEntriesByType("paint");
        
        const fcpEntry = paint.find(entry => entry.name === "first-contentful-paint");
        const lcpEntry = performance.getEntriesByType("largest-contentful-paint")[0];
        
        const newMetrics: PerformanceMetrics = {
          fcp: fcpEntry ? Math.round(fcpEntry.startTime) : 0,
          lcp: lcpEntry ? Math.round(lcpEntry.startTime) : 0,
          fid: 0, // Need PerformanceObserver for this
          cls: 0, // Need PerformanceObserver for this
          ttfb: navigation ? Math.round(navigation.responseStart - navigation.requestStart) : 0,
        };

        setMetrics(newMetrics);
        onMetricsUpdate?.(newMetrics);

        if (enableLogging) {
          console.log("Performance Metrics:", newMetrics);
        }

        // Send to analytics service
        if (typeof window !== "undefined" && window.gtag) {
          window.gtag("event", "performance_metrics", {
            fcp: newMetrics.fcp,
            lcp: newMetrics.lcp,
            ttfb: newMetrics.ttfb,
          });
        }
      } catch (error) {
        console.error("Error measuring performance:", error);
      }
    };

    // Measure after page load
    if (document.readyState === "complete") {
      setTimeout(measurePerformance, 0);
    } else {
      window.addEventListener("load", () => {
        setTimeout(measurePerformance, 0);
      });
    }

    // Monitor CLS and FID with PerformanceObserver
    if ("PerformanceObserver" in window) {
      try {
        // Monitor CLS
        const clsObserver = new PerformanceObserver((list) => {
          let clsValue = 0;
          for (const entry of list.getEntries()) {
            if (!(entry as any).hadRecentInput) {
              clsValue += (entry as any).value;
            }
          }
          
          setMetrics(prev => prev ? { ...prev, cls: Math.round(clsValue * 1000) / 1000 } : null);
        });
        clsObserver.observe({ entryTypes: ["layout-shift"] });

        // Monitor FID
        const fidObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const fid = (entry as any).processingStart - entry.startTime;
            setMetrics(prev => prev ? { ...prev, fid: Math.round(fid) } : null);
          }
        });
        fidObserver.observe({ entryTypes: ["first-input"] });
      } catch (error) {
        console.error("Error setting up PerformanceObserver:", error);
      }
    }
  }, [onMetricsUpdate, enableLogging]);

  // Performance monitoring component (invisible in production)
  if (process.env.NODE_ENV === "production") return null;

  return (
    <div className="fixed bottom-4 left-4 bg-black/80 text-white p-2 rounded text-xs font-mono z-50">
      <div className="font-bold mb-1">Performance</div>
      {metrics ? (
        <div className="space-y-1">
          <div>FCP: {metrics.fcp}ms</div>
          <div>LCP: {metrics.lcp}ms</div>
          <div>FID: {metrics.fid}ms</div>
          <div>CLS: {metrics.cls}</div>
          <div>TTFB: {metrics.ttfb}ms</div>
        </div>
      ) : (
        <div>Chargement...</div>
      )}
    </div>
  );
}

// Hook pour utiliser les métriques de performance
export function usePerformanceMetrics() {
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);

  return {
    metrics,
    updateMetrics: setMetrics,
  };
}

// Composant pour afficher un score de performance
export function PerformanceScore({ metrics }: { metrics: PerformanceMetrics }) {
  const calculateScore = () => {
    let score = 100;
    
    // FCP scoring (Good: <1.8s, Needs Improvement: 1.8-3s, Poor: >3s)
    if (metrics.fcp > 3000) score -= 30;
    else if (metrics.fcp > 1800) score -= 15;
    
    // LCP scoring (Good: <2.5s, Needs Improvement: 2.5-4s, Poor: >4s)
    if (metrics.lcp > 4000) score -= 30;
    else if (metrics.lcp > 2500) score -= 15;
    
    // FID scoring (Good: <100ms, Needs Improvement: 100-300ms, Poor: >300ms)
    if (metrics.fid > 300) score -= 20;
    else if (metrics.fid > 100) score -= 10;
    
    // CLS scoring (Good: <0.1, Needs Improvement: 0.1-0.25, Poor: >0.25)
    if (metrics.cls > 0.25) score -= 20;
    else if (metrics.cls > 0.1) score -= 10;
    
    return Math.max(0, score);
  };

  const score = calculateScore();
  const getColor = () => {
    if (score >= 90) return "text-green-600";
    if (score >= 70) return "text-yellow-600";
    if (score >= 50) return "text-orange-600";
    return "text-red-600";
  };

  return (
    <div className={`text-2xl font-bold ${getColor()}`}>
      {score}/100
    </div>
  );
}
