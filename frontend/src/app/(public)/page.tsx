"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { GuestGuard } from "@/components/auth/GuestGuard";
import { Button } from "@/components/ui/Button";

export default function LandingPage() {
  return (
    <GuestGuard>
      <section className="relative min-h-[calc(100vh-4rem)] overflow-hidden">
        {/* Gradient background */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-b from-slate-50 via-white to-slate-50" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-brand-400/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-brand-500/5 rounded-full blur-3xl" />
        </div>

        <div className="mx-auto max-w-4xl px-4 py-20 sm:py-28 md:py-36">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center"
          >
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl md:text-6xl"
            >
              Bienvenue sur{" "}
              <span className="bg-gradient-to-r from-brand-500 to-brand-600 bg-clip-text text-transparent">
                P
              </span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-6 text-lg text-slate-600 sm:text-xl md:text-2xl max-w-2xl mx-auto leading-relaxed"
            >
              Le réseau social éducatif : formations, parcours et certifications.
              Créateurs, universités et apprenants réunis.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/register">
                <Button size="lg" className="w-full sm:w-auto min-w-[200px] shadow-lg shadow-brand-500/25">
                  Créer un compte
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg" className="w-full sm:w-auto min-w-[200px]">
                  Se connecter
                </Button>
              </Link>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="mt-10 text-sm text-slate-500"
            >
              <Link href="/login" className="underline hover:text-slate-700 transition-colors">
                Mot de passe oublié
              </Link>{" "}
              <span className="opacity-60">(bientôt)</span>
            </motion.p>
          </motion.div>
        </div>
      </section>
    </GuestGuard>
  );
}
