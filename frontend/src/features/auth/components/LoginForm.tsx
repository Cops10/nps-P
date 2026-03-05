"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import Link from "next/link";
import { login } from "@/lib/auth/api";
import { setToken, getToken } from "@/lib/auth/token";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/forms/FormField";
import { useFormToast } from "@/hooks/use-form-toast";
import { useNavigation } from "@/lib/navigation";

const schema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Minimum 6 caractères"),
});

export type LoginFormData = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(false);

  const { form, handleSubmit, isSubmitting } = useFormToast({
    schema,
    onSubmit: async (data: LoginFormData) => {
      setIsLoading(true);
      try {
        const response = await login(data.email, data.password);
        setToken(response.access_token);
        
        // Redirection vers le hub
        navigation.push("/hub");
        router.refresh();
      } finally {
        setIsLoading(false);
      }
    },
    successMessage: "Connexion réussie",
    errorMessage: "Email ou mot de passe incorrect",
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
          <h1 className="text-2xl font-bold text-slate-900">Connexion</h1>
          <p className="text-slate-600 mt-2">Accédez à votre espace personnel</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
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
            autoComplete="current-password"
          />

          <Button
            type="submit"
            className="w-full"
            loading={isSubmitting || isLoading}
            disabled={isSubmitting || isLoading}
          >
            Se connecter
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-slate-600">
            Pas encore de compte ?{" "}
            <button
              type="button"
              onClick={() => navigation.register()}
              className="text-brand-600 hover:text-brand-700 font-medium transition-colors"
            >
              Créer un compte
            </button>
          </p>
        </div>

        <div className="mt-4 text-center">
          <Link
            href="/forgot-password"
            className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
          >
            Mot de passe oublié ?
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

export default LoginForm;
