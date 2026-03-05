"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { useState } from "react";
import { AuthModal } from "@/components/auth/AuthModal";

const catchyMessages = [
  "Connectez votre ambition au savoir réel.",
  "L'Éducation Réinventée. Formations, Experts, Avenir.",
  "Débloquez Votre Potentiel. Apprenez, Partagez, Grandissez.",
  "Le Futur de l'Apprentissage est Ici. Explorez, Collaborez, Réussissez.",
  "Votre Parcours, Nos Ressources. L'excellence à portée de clic."
];

const currentMessage = catchyMessages[0];

export function HeroSection() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"login" | "register">("login");

  const openLoginModal = () => {
    setModalMode("login");
    setIsModalOpen(true);
  };

  const openRegisterModal = () => {
    setModalMode("register");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const switchToRegister = () => {
    setModalMode("register");
  };

  const switchToLogin = () => {
    setModalMode("login");
  };
  return (
    <section 
      className="relative min-h-screen overflow-hidden bg-black"
      role="main"
      aria-label="Page d'accueil - Réseau social éducatif"
    >
      {/* Dark gradient background with subtle texture */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-900" />
        {/* Subtle radial gradient for depth */}
        <div className="absolute top-1/4 left-1/4 w-[800px] h-[800px] bg-brand-600/3 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-blue-600/2 rounded-full blur-3xl" />
        {/* Fine texture overlay */}
        <div className="absolute inset-0 opacity-20">
          <div 
            className="h-full w-full" 
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
            }}
          />
        </div>
      </div>

      <div className="relative min-h-screen flex flex-col lg:flex-row">
        {/* Left Column - Large Logo */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex-1 flex items-center justify-center p-8 lg:p-12"
          role="img"
          aria-label="Logo de la plateforme éducative"
        >
          <div className="relative">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
              className="relative"
            >
              <div className="relative">
                <Image
                  src="/logo.jpeg"
                  alt="Logo — Réseau social éducatif"
                  width={540}
                  height={540}
                  className="hover:opacity-100 transition-all duration-500"
                  priority
                />
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Right Column - Content */}
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
          className="flex-1 flex items-center justify-center p-8 lg:p-12"
        >
          <div className="max-w-lg w-full space-y-8">
            {/* Main Headline */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="space-y-6"
            >
              <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight text-white leading-tight">
                Connectez votre ambition au savoir réel.
              </h1>
              
              <p className="text-lg sm:text-xl text-gray-300 leading-relaxed max-w-md">
                Une plateforme unique pour découvrir, apprendre et certifier vos compétences auprès d&apos;experts et d&apos;institutions prestigieuses.
              </p>
            </motion.div>

            {/* Action Buttons */}
            <motion.nav
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="space-y-4"
              role="navigation"
              aria-label="Navigation principale"
            >
              <Button 
                size="lg" 
                onClick={openRegisterModal}
                className="w-full min-h-[56px] text-lg font-semibold bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white border-0 shadow-lg shadow-brand-500/25 hover:shadow-xl hover:shadow-brand-500/40 transition-all duration-300 transform hover:scale-[1.02]"
                aria-label="Créer un nouveau compte"
              >
                Créer un compte
              </Button>
              
              <Button 
                variant="outline" 
                size="lg" 
                onClick={openLoginModal}
                className="w-full min-h-[56px] text-lg bg-gray-900/50 border-gray-700 text-white hover:bg-gray-800/70 hover:border-gray-600 transition-all duration-300 backdrop-blur-sm"
                aria-label="Se connecter à un compte existant"
              >
                Se connecter
              </Button>
            </motion.nav>

            {/* Additional Info */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="pt-4 space-y-2"
              role="complementary"
              aria-label="Informations supplémentaires"
            >
              <div className="flex flex-wrap gap-6 text-sm text-gray-400">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full" aria-hidden="true"></span>
                  Formations gratuites
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-400 rounded-full" aria-hidden="true"></span>
                  Certifications
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-purple-400 rounded-full" aria-hidden="true"></span>
                  Communauté active
                </span>
              </div>
              
              <p className="text-xs text-gray-500">
                En vous inscrivant, vous acceptez nos conditions d&apos;utilisation et notre politique de confidentialité.
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>
      
      {/* Auth Modal */}
      <AuthModal 
        isOpen={isModalOpen}
        onClose={closeModal}
        mode={modalMode}
        onSwitchToRegister={switchToRegister}
        onSwitchToLogin={switchToLogin}
      />
    </section>
  );
}
