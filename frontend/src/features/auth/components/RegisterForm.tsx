"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import Link from "next/link";
import { register } from "@/lib/auth/api";
import { setToken } from "@/lib/auth/token";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/forms/FormField";
import { useFormToast } from "@/hooks/use-form-toast";
import { useNavigation } from "@/lib/navigation";

const schema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Minimum 6 caractères"),
  confirmPassword: z.string(),
  firstName: z.string().min(1, "Prénom requis").max(100, "Trop long"),
  lastName: z.string().min(1, "Nom requis").max(100, "Trop long"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirmPassword"],
});

export type RegisterFormData = z.infer<typeof schema>;

export function RegisterForm() {
  const router = useRouter();
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(false);

  const { form, handleSubmit, isSubmitting } = useFormToast({
    schema,
    onSubmit: async (data: RegisterFormData) => {
      setIsLoading(true);
      try {
        const { confirmPassword, ...registerData } = data;
        const response = await register(registerData);
        setToken(response.access_token);
        
        // Redirection vers le hub
        navigation.push("/hub");
        router.refresh();
      } finally {
        setIsLoading(false);
      }
    },
    successMessage: "Compte créé avec succès",
    errorMessage: "Erreur lors de la création du compte",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-md mx-auto"
    >
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Créer un compte</h1>
          <p className="text-slate-600 mt-2">Rejoignez la communauté éducative</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              id="firstName"
              label="Prénom"
              placeholder="Votre prénom"
              error={form.formState.errors.firstName}
              {...form.register("firstName")}
              autoComplete="given-name"
            />
            <FormField
              id="lastName"
              label="Nom"
              placeholder="Votre nom"
              error={form.formState.errors.lastName}
              {...form.register("lastName")}
              autoComplete="family-name"
            />
          </div>

          <FormField
            id="email"
            type="email"
            label="Email"
            placeholder="votre@email.com"
            error={form.formState.errors.email}
            {...form.register("email")}
            autoComplete="email"
          />

          <FormField
            id="password"
            type="password"
            label="Mot de passe"
            placeholder="••••••••"
            error={form.formState.errors.password}
            {...form.register("password")}
            autoComplete="new-password"
          />

          <FormField
            id="confirmPassword"
            type="password"
            label="Confirmer le mot de passe"
            placeholder="••••••••"
            error={form.formState.errors.confirmPassword}
            {...form.register("confirmPassword")}
            autoComplete="new-password"
          />

          <Button
            type="submit"
            className="w-full"
            loading={isSubmitting || isLoading}
            disabled={isSubmitting || isLoading}
          >
            Créer mon compte
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-slate-600">
            Déjà un compte ?{" "}
            <button
              type="button"
              onClick={() => navigation.login()}
              className="text-brand-600 hover:text-brand-700 font-medium transition-colors"
            >
              Se connecter
            </button>
          </p>
        </div>
      </div>
    </motion.div>
  );
}
