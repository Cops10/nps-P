"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { login } from "@/lib/auth/api";
import { setToken } from "@/lib/auth/token";
import { Button } from "@/components/ui/Button";
import { useFormToast } from "@/hooks/use-form-toast";

const schema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Minimum 6 caractères"),
});

export type LoginFormData = z.infer<typeof schema>;

interface ModalLoginFormProps {
  onSuccess?: () => void;
  onSwitchToRegister?: () => void;
  showSwitchButton?: boolean;
}

export function ModalLoginForm({ 
  onSuccess, 
  onSwitchToRegister, 
  showSwitchButton = false 
}: ModalLoginFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const { form, handleSubmit, isSubmitting } = useFormToast({
    schema,
    onSubmit: async (data: LoginFormData) => {
      setIsLoading(true);
      try {
        const response = await login(data.email, data.password);
        setToken(response.access_token);
        
        // Redirection vers le hub
        router.push("/hub");
        router.refresh();
        
        // Callback de succès (optionnel)
        if (onSuccess) onSuccess();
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
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Email</label>
        <input
          {...form.register("email")}
          type="email"
          placeholder="votre@email.com"
          disabled={isLoading}
          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent disabled:opacity-50"
        />
        {form.formState.errors.email && (
          <p className="text-sm text-red-400">{form.formState.errors.email.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Mot de passe</label>
        <input
          {...form.register("password")}
          type="password"
          placeholder="••••••••"
          disabled={isLoading}
          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent disabled:opacity-50"
        />
        {form.formState.errors.password && (
          <p className="text-sm text-red-400">{form.formState.errors.password.message}</p>
        )}
      </div>

      <Button
        type="submit"
        onClick={handleSubmit}
        disabled={isSubmitting || isLoading}
        className="w-full"
      >
        {isSubmitting || isLoading ? "Connexion..." : "Se connecter"}
      </Button>

      {showSwitchButton && onSwitchToRegister && (
        <div className="text-center">
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="text-brand-400 hover:text-brand-300 text-sm transition-colors"
          >
            Pas encore de compte ? Créer un compte
          </button>
        </div>
      )}
    </motion.div>
  );
}
