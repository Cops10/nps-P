"use client";

import { motion } from "framer-motion";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  animate?: boolean;
}

/**
 * Client Component Card - version avec animations Framer Motion
 * À utiliser uniquement quand les animations sont nécessaires
 */
export function AnimatedCard({
  children,
  className = "",
  hover = false,
  animate = true,
}: CardProps) {
  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 12 } : undefined}
      animate={animate ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.3 }}
      whileHover={hover ? { y: -2, boxShadow: "0 8px 40px -8px rgba(0,0,0,0.4)" } : undefined}
      className={`rounded-2xl border border-gray-800 bg-gray-900 p-6 shadow-card ${hover ? "transition-shadow duration-300" : ""} ${className}`}
    >
      {children}
    </motion.div>
  );
}

// Alias pour compatibilité
export const Card = AnimatedCard;

// Export CardTitle pour compatibilité
export function CardTitle({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h3
      className={`text-lg font-semibold text-white ${className}`}
    >
      {children}
    </h3>
  );
}
