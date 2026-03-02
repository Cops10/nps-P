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
import { login } from "@/lib/auth/api";

const schema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Au moins 6 caractères"),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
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
      await login(data.email, data.password);
      router.replace("/hub");
      router.refresh();
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Erreur de connexion");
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
              <CardTitle className="mb-6">Connexion</CardTitle>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
                  autoComplete="current-password"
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
                  Se connecter
                </Button>
              </form>
              <p className="mt-6 text-center text-sm text-slate-600">
                Pas encore de compte ?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-brand-600 hover:text-brand-700 underline-offset-2 hover:underline transition-colors"
                >
                  S&apos;inscrire
                </Link>
              </p>
            </Card>
          </motion.div>
        </div>
      </div>
    </GuestGuard>
  );
}
