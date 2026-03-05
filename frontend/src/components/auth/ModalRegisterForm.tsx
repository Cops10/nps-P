"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { register } from "@/lib/auth/api";
import { setToken } from "@/lib/auth/token";
import { Button } from "@/components/ui/Button";
import { useFormToast } from "@/hooks/use-form-toast";

const schema = z
  .object({
    email: z.string().email("Email invalide"),
    password: z.string().min(6, "Minimum 6 caractères"),
    confirmPassword: z.string(),
    firstName: z.string().min(1, "Prénom requis").max(100, "Trop long"),
    lastName: z.string().min(1, "Nom requis").max(100, "Trop long"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

export type RegisterFormData = z.infer<typeof schema>;

interface ModalRegisterFormProps {
  onSuccess?: () => void;
  onSwitchToLogin?: () => void;
  showSwitchButton?: boolean;
}

export function ModalRegisterForm({ 
  onSuccess, 
  onSwitchToLogin, 
  showSwitchButton = false 
}: ModalRegisterFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const { form, handleSubmit, isSubmitting } = useFormToast({
    schema,
    onSubmit: async (data: RegisterFormData) => {
      setIsLoading(true);
      try {
        const { confirmPassword, ...registerData } = data;
        const response = await register(registerData);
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
    successMessage: "Compte créé avec succès",
    errorMessage: "Erreur lors de la création du compte",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Prénom</label>
          <input
            {...form.register("firstName")}
            type="text"
            placeholder="Jean"
            disabled={isLoading}
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent disabled:opacity-50"
          />
          {form.formState.errors.firstName && (
            <p className="text-sm text-red-400">{form.formState.errors.firstName.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Nom</label>
          <input
            {...form.register("lastName")}
            type="text"
            placeholder="Dupont"
            disabled={isLoading}
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent disabled:opacity-50"
          />
          {form.formState.errors.lastName && (
            <p className="text-sm text-red-400">{form.formState.errors.lastName.message}</p>
          )}
        </div>
      </div>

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

      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Confirmer le mot de passe</label>
        <input
          {...form.register("confirmPassword")}
          type="password"
          placeholder="••••••••"
          disabled={isLoading}
          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent disabled:opacity-50"
        />
        {form.formState.errors.confirmPassword && (
          <p className="text-sm text-red-400">{form.formState.errors.confirmPassword.message}</p>
        )}
      </div>

      <Button
        type="submit"
        onClick={handleSubmit}
        disabled={isSubmitting || isLoading}
        className="w-full"
      >
        {isSubmitting || isLoading ? "Création..." : "Créer un compte"}
      </Button>

      {showSwitchButton && onSwitchToLogin && (
        <div className="text-center">
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="text-brand-400 hover:text-brand-300 text-sm transition-colors"
          >
            Déjà un compte ? Se connecter
          </button>
        </div>
      )}
    </motion.div>
  );
}
