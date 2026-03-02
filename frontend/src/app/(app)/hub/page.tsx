"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const cards = [
  {
    title: "Mon profil",
    description: "Consulter et modifier vos informations personnelles.",
    href: "/profile",
    cta: "Mon profil",
    delay: 0.05,
  },
  {
    title: "Catalogue",
    description: "Découvrir les formations et parcours.",
    href: "/catalogue",
    cta: "Voir le catalogue",
    delay: 0.1,
  },
  {
    title: "Mes parcours",
    description: "Reprendre où vous en étiez.",
    href: "/my-courses",
    cta: "Mes parcours",
    delay: 0.15,
  },
  {
    title: "Studio",
    description: "Créateurs et universités : gérer vos formations.",
    href: "/studio",
    cta: "Accéder au studio",
    delay: 0.2,
  },
];

export default function HubPage() {
  return (
    <div className="space-y-10">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          Mon espace
        </h1>
        <p className="mt-2 text-slate-600">
          Bienvenue. Choisissez une destination selon votre rôle.
        </p>
      </motion.div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, i) => (
          <motion.div
            key={card.href}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: card.delay }}
          >
            <Link href={card.href}>
              <Card hover className="h-full">
                <CardTitle className="mb-3">{card.title}</CardTitle>
                <p className="mb-6 text-sm text-slate-600 leading-relaxed">
                  {card.description}
                </p>
                <Button variant="outline" size="sm">
                  {card.cta}
                </Button>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-sm text-slate-500"
      >
        Catalogue, Mes parcours et Studio sont disponibles.
      </motion.p>
    </div>
  );
}
