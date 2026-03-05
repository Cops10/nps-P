"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Logo } from "./Logo";

export function SimpleHeader() {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="sticky top-0 z-50 border-b border-gray-800/60 bg-black/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo color="white" />
        {/* Empty space to maintain balance */}
        <div className="w-16" />
      </div>
    </motion.header>
  );
}
