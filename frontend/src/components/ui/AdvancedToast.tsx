"use client";

import React from "react";
import { toast as sonnerToast, Toaster } from "sonner";
import { Button } from "./Button";
import { cn } from "@/lib/utils";

// Types pour les toasts avancés
interface AdvancedToastOptions {
  duration?: number;
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right" | "top-center" | "bottom-center";
  action?: {
    label: string;
    onClick: () => void;
  };
  dismissible?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

// Toast de succès avec action
export function successToast(message: string, options?: AdvancedToastOptions) {
  return sonnerToast.success(message, {
    duration: options?.duration || 4000,
    position: options?.position || "top-right",
    action: options?.action ? {
      label: options.action.label,
      onClick: options.action.onClick,
    } : undefined,
    icon: options?.icon || "✅",
    className: cn(
      "bg-green-50 border border-green-200 text-green-900",
      options?.className
    ),
  });
}

// Toast d'erreur avec retry
export function errorToast(message: string, options?: AdvancedToastOptions) {
  return sonnerToast.error(message, {
    duration: options?.duration || 6000,
    position: options?.position || "top-right",
    action: options?.action ? {
      label: options.action.label,
      onClick: options.action.onClick,
    } : undefined,
    icon: options?.icon || "❌",
    className: cn(
      "bg-red-50 border border-red-200 text-red-900",
      options?.className
    ),
  });
}

// Toast d'information avec lien
export function infoToast(message: string, options?: AdvancedToastOptions) {
  return sonnerToast.info(message, {
    duration: options?.duration || 5000,
    position: options?.position || "top-right",
    action: options?.action ? {
      label: options.action.label,
      onClick: options.action.onClick,
    } : undefined,
    icon: options?.icon || "ℹ️",
    className: cn(
      "bg-blue-50 border border-blue-200 text-blue-900",
      options?.className
    ),
  });
}

// Toast d'avertissement avec action
export function warningToast(message: string, options?: AdvancedToastOptions) {
  return sonnerToast.warning(message, {
    duration: options?.duration || 5000,
    position: options?.position || "top-right",
    action: options?.action ? {
      label: options.action.label,
      onClick: options.action.onClick,
    } : undefined,
    icon: options?.icon || "⚠️",
    className: cn(
      "bg-yellow-50 border border-yellow-200 text-yellow-900",
      options?.className
    ),
  });
}

// Toast de chargement
export function loadingToast(message: string, options?: Omit<AdvancedToastOptions, 'action'>) {
  return sonnerToast.loading(message, {
    position: options?.position || "top-right",
    icon: options?.icon || (
      <div className="animate-spin h-4 w-4 border-2 border-yellow-600 border-t-transparent rounded-full" />
    ),
    className: cn(
      "bg-yellow-50 border border-yellow-200 text-yellow-900",
      options?.className
    ),
  });
}

// Toast personnalisé avec composant
export function customToast(message: React.ReactNode, options?: AdvancedToastOptions) {
  return sonnerToast.custom(
    (id) => (
      <div
        className={cn(
          "p-4 rounded-lg border shadow-lg flex items-center justify-between",
          options?.className || "bg-white border-slate-200"
        )}
      >
        <div className="flex items-center space-x-3">
          {options?.icon}
          <div>{message}</div>
        </div>
        {options?.dismissible !== false && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => sonnerToast.dismiss(id)}
            className="h-6 w-6"
          >
            ×
          </Button>
        )}
      </div>
    ),
    {
      duration: options?.duration || 4000,
      position: options?.position || "top-right",
    }
  );
}

// Toast pour les actions réseau
export function networkToast(action: string, options?: AdvancedToastOptions) {
  const id = loadingToast(`${action} en cours...`, options);
  
  return {
    success: (message?: string) => {
      sonnerToast.dismiss(id);
      successToast(message || `${action} réussie`, options);
    },
    error: (message?: string) => {
      sonnerToast.dismiss(id);
      errorToast(message || `${action} échouée`, {
        ...options,
        action: {
          label: "Réessayer",
          onClick: () => networkToast(action, options),
        }
      });
    },
  };
}

// Toast pour les formulaires
export function formToast(action: string, options?: AdvancedToastOptions) {
  const id = loadingToast(`${action} en cours...`, options);
  
  return {
    success: (message?: string) => {
      sonnerToast.dismiss(id);
      successToast(message || `${action} enregistré`, options);
    },
    error: (errors?: string[]) => {
      sonnerToast.dismiss(id);
      const errorMessage = errors?.join(", ") || `Erreur lors de ${action}`;
      errorToast(errorMessage, options);
    },
  };
}

// Toast pour les notifications persistantes
export function persistentToast(message: string, options?: AdvancedToastOptions) {
  return sonnerToast(message, {
    duration: Infinity,
    position: options?.position || "top-right",
    action: options?.action ? {
      label: options.action.label,
      onClick: options.action.onClick,
    } : {
      label: "Fermer",
      onClick: () => sonnerToast.dismiss(),
    },
    icon: options?.icon || "🔔",
    className: cn(
      "bg-indigo-50 border border-indigo-200 text-indigo-900",
      options?.className
    ),
  });
}

// Composant Toaster configuré
export function AdvancedToaster() {
  return (
    <Toaster
      richColors
      closeButton
      position="top-right"
      expand={false}
      theme="light"
      toastOptions={{
        style: {
          background: "white",
          border: "1px solid #e2e8f0",
          borderRadius: "0.5rem",
          padding: "1rem",
        },
      }}
      className="toast-container"
    />
  );
}

// Hook pour les toasts contextuels
export function useAdvancedToast() {
  return {
    success: successToast,
    error: errorToast,
    info: infoToast,
    warning: warningToast,
    loading: loadingToast,
    custom: customToast,
    network: networkToast,
    form: formToast,
    persistent: persistentToast,
    dismiss: sonnerToast.dismiss,
  };
}
