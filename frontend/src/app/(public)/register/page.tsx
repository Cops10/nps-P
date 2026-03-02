"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { GuestGuard } from "@/components/auth/GuestGuard";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { register as registerApi } from "@/lib/auth/api";

const schema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Au moins 6 caractères"),
  firstName: z.string().min(1, "Prénom requis"),
  lastName: z.string().min(1, "Nom requis"),
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    setServerError(null);
    try {
      await registerApi({
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
      });
      router.replace("/hub");
      router.refresh();
    } catch (e) {
      setServerError(
        e instanceof Error ? e.message : "Erreur d'inscription"
      );
    }
  }

  return (
    <GuestGuard>
      <div className="relative min-h-[calc(100vh-4rem)]">
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-b from-slate-50 via-white to-slate-50" />
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-brand-400/8 rounded-full blur-3xl" />
        </div>

        <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card>
              <CardTitle className="mb-6">Créer un compte</CardTitle>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Prénom"
                    autoComplete="given-name"
                    error={errors.firstName?.message}
                    {...register("firstName")}
                  />
                  <Input
                    label="Nom"
                    autoComplete="family-name"
                    error={errors.lastName?.message}
                    {...register("lastName")}
                  />
                </div>
                <Input
                  label="Email"
                  type="email"
                  autoComplete="email"
                  error={errors.email?.message}
                  {...register("email")}
                />
                <Input
                  label="Mot de passe"
                  type="password"
                  autoComplete="new-password"
                  error={errors.password?.message}
                  {...register("password")}
                />
                {serverError && (
                  <Alert variant="error">{serverError}</Alert>
                )}
                <Button
                  type="submit"
                  className="w-full"
                  loading={isSubmitting}
                  disabled={isSubmitting}
                >
                  S&apos;inscrire
                </Button>
              </form>
              <p className="mt-6 text-center text-sm text-slate-600">
                Déjà un compte ?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-brand-600 hover:text-brand-700 underline-offset-2 hover:underline transition-colors"
                >
                  Se connecter
                </Link>
              </p>
            </Card>
          </motion.div>
        </div>
      </div>
    </GuestGuard>
  );
}
