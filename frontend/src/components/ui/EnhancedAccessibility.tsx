"use client";

import React, { useRef, useEffect, useState, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Composant SkipLink amélioré pour l'accessibilité
 */
interface SkipLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
}

export function EnhancedSkipLink({ href, children, className = "" }: SkipLinkProps) {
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
interface EnhancedLiveRegionProps {
  politeness?: "polite" | "assertive" | "off";
  children: ReactNode;
  className?: string;
}

export function EnhancedLiveRegion({ 
  politeness = "polite", 
  children, 
  className = "" 
}: EnhancedLiveRegionProps) {
  const [announcement, setAnnouncement] = useState<string>("");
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
 * Hook amélioré pour utiliser les annonces screen reader
 */
export function useEnhancedScreenReader() {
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

  const announcePolite = (message: string) => {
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

  const announceAssertive = (message: string) => {
    const element = document.createElement("div");
    element.setAttribute("aria-live", "assertive");
    element.setAttribute("aria-atomic", "true");
    element.className = "sr-only";
    element.textContent = message;
    
    document.body.appendChild(element);
    
    setTimeout(() => {
      document.body.removeChild(element);
    }, 1000);
  };

  return { announce, announcePolite, announceAssertive };
}

/**
 * Composant FocusTrap amélioré pour les modales
 */
interface EnhancedFocusTrapProps {
  children: ReactNode;
  isActive: boolean;
  onEscape?: () => void;
  restoreFocus?: boolean;
}

export function EnhancedFocusTrap({ 
  children, 
  isActive, 
  onEscape, 
  restoreFocus = true 
}: EnhancedFocusTrapProps) {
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
 * Hook amélioré pour la gestion du focus visible
 */
export function useEnhancedFocusManagement() {
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [focusedElement, setFocusedElement] = useState<HTMLElement | null>(null);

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

  const focusElement = (element: HTMLElement) => {
    setFocusedElement(element);
    element.focus();
  };

  return {
    focusedIndex,
    setFocusedIndex,
    focusedElement,
    setFocusedElement,
    focusNext,
    focusPrevious,
    focusFirst,
    focusLast,
    focusElement,
  };
}

/**
 * Hook amélioré pour détecter les préférences d'accessibilité
 */
export function useEnhancedAccessibilityPreferences() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [prefersHighContrast, setPrefersHighContrast] = useState(false);
  const [prefersDarkMode, setPrefersDarkMode] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const contrastQuery = window.matchMedia("(prefers-contrast: high)");
    const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

    setPrefersReducedMotion(motionQuery.matches);
    setPrefersHighContrast(contrastQuery.matches);
    setPrefersDarkMode(darkQuery.matches);

    const handleMotionChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    const handleContrastChange = (e: MediaQueryListEvent) => setPrefersHighContrast(e.matches);
    const handleDarkChange = (e: MediaQueryListEvent) => setPrefersDarkMode(e.matches);

    motionQuery.addEventListener("change", handleMotionChange);
    contrastQuery.addEventListener("change", handleContrastChange);
    darkQuery.addEventListener("change", handleDarkChange);

    return () => {
      motionQuery.removeEventListener("change", handleMotionChange);
      contrastQuery.removeEventListener("change", handleContrastChange);
      darkQuery.removeEventListener("change", handleDarkChange);
    };
  }, []);

  return {
    prefersReducedMotion,
    prefersHighContrast,
    prefersDarkMode,
  };
}

/**
 * Composant KeyboardNavigation amélioré
 */
interface EnhancedKeyboardNavigationProps {
  children: ReactNode;
  onNavigate?: (direction: "up" | "down" | "left" | "right") => void;
  onSelect?: () => void;
  onEscape?: () => void;
  disabled?: boolean;
  loop?: boolean;
}

export function EnhancedKeyboardNavigation({ 
  children, 
  onNavigate, 
  onSelect, 
  onEscape, 
  disabled = false,
  loop = true
}: EnhancedKeyboardNavigationProps) {
  useEffect(() => {
    if (disabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowUp":
          e.preventDefault();
          onNavigate?.("up");
          break;
        case "ArrowDown":
          e.preventDefault();
          onNavigate?.("down");
          break;
        case "ArrowLeft":
          e.preventDefault();
          onNavigate?.("left");
          break;
        case "ArrowRight":
          e.preventDefault();
          onNavigate?.("right");
          break;
        case "Enter":
        case " ":
          e.preventDefault();
          onSelect?.();
          break;
        case "Escape":
          e.preventDefault();
          onEscape?.();
          break;
        case "Home":
          e.preventDefault();
          if (loop) onNavigate?.("up");
          break;
        case "End":
          e.preventDefault();
          if (loop) onNavigate?.("down");
          break;
        case "PageUp":
          e.preventDefault();
          if (loop) onNavigate?.("up");
          break;
        case "PageDown":
          e.preventDefault();
          if (loop) onNavigate?.("down");
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [disabled, onNavigate, onSelect, onEscape, loop]);

  return <>{children}</>;
}

/**
 * Hook pour la navigation clavier avec grille
 */
export function useKeyboardGridNavigation(itemsCount: number) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const navigateUp = () => {
    const gridSize = Math.ceil(Math.sqrt(itemsCount));
    setSelectedIndex(prev => Math.max(0, prev - gridSize));
  };

  const navigateDown = () => {
    const gridSize = Math.ceil(Math.sqrt(itemsCount));
    setSelectedIndex(prev => Math.min(itemsCount - 1, prev + gridSize));
  };

  const navigateLeft = () => {
    const gridSize = Math.ceil(Math.sqrt(itemsCount));
    setSelectedIndex(prev => {
      const row = Math.floor(prev / gridSize);
      const col = prev % gridSize;
      const newCol = Math.max(0, col - 1);
      return row * gridSize + newCol;
    });
  };

  const navigateRight = () => {
    const gridSize = Math.ceil(Math.sqrt(itemsCount));
    setSelectedIndex(prev => {
      const row = Math.floor(prev / gridSize);
      const col = prev % gridSize;
      const maxCol = gridSize - 1;
      const newCol = Math.min(maxCol, col + 1);
      return row * gridSize + newCol;
    });
  };

  return {
    selectedIndex,
    setSelectedIndex,
    navigateUp,
    navigateDown,
    navigateLeft,
    navigateRight,
  };
}
