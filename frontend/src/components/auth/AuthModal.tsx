"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { ModalLoginForm } from "./ModalLoginForm";
import { ModalRegisterForm } from "./ModalRegisterForm";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "login" | "register";
  onSwitchToRegister?: () => void;
  onSwitchToLogin?: () => void;
}

export function AuthModal({ isOpen, onClose, mode, onSwitchToRegister, onSwitchToLogin }: AuthModalProps) {
  const switchToRegister = () => {
    if (onSwitchToRegister) onSwitchToRegister();
  };
  
  const switchToLogin = () => {
    if (onSwitchToLogin) onSwitchToLogin();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
        >
          {/* Fond semi-transparent */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          
          {/* Contenu de la modale */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.3 }}
            className="relative z-10 w-full max-w-md mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl shadow-black/50">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-800">
                <h2 className="text-xl font-semibold text-white">
                  {mode === "login" ? "Connexion" : "Créer un compte"}
                </h2>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
                  aria-label="Fermer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Contenu */}
              <div className="p-6">
                {mode === "login" ? (
                  <ModalLoginForm 
                    onSuccess={onClose}
                    onSwitchToRegister={switchToRegister}
                    showSwitchButton={true}
                  />
                ) : (
                  <ModalRegisterForm 
                    onSuccess={onClose}
                    onSwitchToLogin={switchToLogin}
                    showSwitchButton={true}
                  />
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
