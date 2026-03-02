"use client";

import { motion } from "framer-motion";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export function Card({
  children,
  className = "",
  hover = false,
}: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={hover ? { y: -2, boxShadow: "0 8px 40px -8px rgba(0,0,0,0.12)" } : undefined}
      className={`rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card ${hover ? "transition-shadow duration-300" : ""} ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function CardTitle({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h3
      className={`text-lg font-semibold text-slate-900 ${className}`}
    >
      {children}
    </h3>
  );
}
