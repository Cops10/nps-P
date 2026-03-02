"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`group inline-flex items-center gap-2.5 ${className}`}>
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.98 }}
        className="relative overflow-hidden rounded-xl"
      >
        <Image
          src="/logo.jpeg"
          alt="P — Réseau social éducatif"
          width={40}
          height={40}
          className="rounded-xl ring-1 ring-slate-200/80"
        />
      </motion.div>
      <span className="text-xl font-bold tracking-tight text-slate-900 group-hover:text-brand-600 transition-colors">
        P
      </span>
    </Link>
  );
}
