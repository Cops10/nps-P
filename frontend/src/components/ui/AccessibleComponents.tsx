"use client";

import React, { useRef, useEffect, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Composant SkipLink amélioré pour l'accessibilité
 */
interface SkipLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
}

export function SkipLink({ href, children, className = "" }: SkipLinkProps) {
  return (
    <a
      href={href}
      className={cn(
        "sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 z-50 bg-brand-600 text-white px-4 py-2 rounded-md font-medium transition-all duration-200",
        className
      )}
      onClick={(e) => {
        e.preventDefault();
        const element = document.querySelector(href) as HTMLElement;
        if (element) {
          element.setAttribute("tabindex", "-1");
          element.focus();
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }}
    >
      {children}
    </a>
  );
}

/**
 * Composant LiveRegion amélioré pour les annonces screen reader
 */
interface LiveRegionProps {
  politeness?: "polite" | "assertive" | "off";
  children: ReactNode;
  className?: string;
}

export function LiveRegion({ 
  politeness = "polite", 
  children, 
  className = "" 
}: LiveRegionProps) {
  const [announcement, setAnnouncement] = React.useState<string>("");
  const previousAnnouncement = useRef<string>("");

  // Méthode pour annoncer un message
  const announce = (message: string) => {
    if (message !== previousAnnouncement.current) {
      setAnnouncement(message);
      previousAnnouncement.current = message;
      
      // Effacer l'annonce après un délai
      setTimeout(() => {
        setAnnouncement("");
      }, 1000);
    }
  };

  return (
    <div
      aria-live={politeness}
      aria-atomic="true"
      className={cn("sr-only", className)}
      role="status"
    >
      {announcement}
    </div>
  );
}

/**
 * Hook pour utiliser les annonces screen reader
 */
export function useScreenReader() {
  const announce = (message: string) => {
    const element = document.createElement("div");
    element.setAttribute("aria-live", "polite");
    element.setAttribute("aria-atomic", "true");
    element.className = "sr-only";
    element.textContent = message;
    
    document.body.appendChild(element);
    
    setTimeout(() => {
      document.body.removeChild(element);
    }, 1000);
  };

  return { announce };
}

/**
 * Composant FocusTrap pour les modales
 */
interface FocusTrapProps {
  children: ReactNode;
  isActive: boolean;
  onEscape?: () => void;
  restoreFocus?: boolean;
}

export function FocusTrap({ 
  children, 
  isActive, 
  onEscape, 
  restoreFocus = true 
}: FocusTrapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isActive || !containerRef.current) return;

    const container = containerRef.current;
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ) as NodeListOf<HTMLElement>;

    // Sauvegarder l'élément focusé précédent
    if (restoreFocus) {
      previousFocusRef.current = document.activeElement as HTMLElement;
    }

    // Focuser le premier élément
    if (focusableElements.length > 0) {
      focusableElements[0].focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && onEscape) {
        onEscape();
      }
      
      if (e.key === "Tab") {
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          // Shift + Tab : navigation arrière
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          // Tab : navigation avant
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    container.addEventListener("keydown", handleKeyDown);

    return () => {
      container.removeEventListener("keydown", handleKeyDown);
      
      // Restaurer le focus précédent
      if (restoreFocus && previousFocusRef.current) {
        previousFocusRef.current.focus();
      }
    };
  }, [isActive, onEscape, restoreFocus]);

  return (
    <div ref={containerRef} className="contents">
      {children}
    </div>
  );
}

/**
 * Hook pour la gestion du focus visible
 */
export function useFocusManagement() {
  const [focusedIndex, setFocusedIndex] = React.useState(0);

  const focusNext = (maxIndex: number) => {
    setFocusedIndex(prev => (prev + 1) % (maxIndex + 1));
  };

  const focusPrevious = (maxIndex: number) => {
    setFocusedIndex(prev => (prev - 1 + (maxIndex + 1)) % (maxIndex + 1));
  };

  const focusFirst = () => {
    setFocusedIndex(0);
  };

  const focusLast = (maxIndex: number) => {
    setFocusedIndex(maxIndex);
  };

  return {
    focusedIndex,
    setFocusedIndex,
    focusNext,
    focusPrevious,
    focusFirst,
    focusLast,
  };
}

/**
 * Hook pour détecter les préférences d'accessibilité
 */
export function useAccessibilityPreferences() {
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false);
  const [prefersHighContrast, setPrefersHighContrast] = React.useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const contrastQuery = window.matchMedia("(prefers-contrast: high)");

    setPrefersReducedMotion(motionQuery.matches);
    setPrefersHighContrast(contrastQuery.matches);

    const handleMotionChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    const handleContrastChange = (e: MediaQueryListEvent) => setPrefersHighContrast(e.matches);

    motionQuery.addEventListener("change", handleMotionChange);
    contrastQuery.addEventListener("change", handleContrastChange);

    return () => {
      motionQuery.removeEventListener("change", handleMotionChange);
      contrastQuery.removeEventListener("change", handleContrastChange);
    };
  }, []);

  return {
    prefersReducedMotion,
    prefersHighContrast,
  };
}

// Styles pour screen reader (sr-only)
if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.textContent = `
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
    
    .focus\\:not-sr-only {
      clip: auto;
      width: auto;
      height: auto;
      margin: 0;
      overflow: visible;
    }
    
    .contents * {
      box-sizing: border-box;
    }
    
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
      }
    }
  `;
  document.head.appendChild(style);
}
