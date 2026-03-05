import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { toast } from "./use-toast";

interface UseFormToastOptions<T extends z.ZodSchema> {
  schema: T;
  onSubmit: (data: z.infer<T>) => Promise<void>;
  successMessage?: string;
  errorMessage?: string;
}

export function useFormToast<T extends z.ZodSchema>({
  schema,
  onSubmit,
  successMessage = "Enregistré avec succès",
  errorMessage = "Une erreur est survenue",
}: UseFormToastOptions<T>) {
  const form = useForm<z.infer<T>>({
    resolver: zodResolver(schema),
    defaultValues: {} as z.infer<T>,
  });

  const handleSubmit = form.handleSubmit(async (data) => {
    try {
      await onSubmit(data);
      toast.success(successMessage);
      form.reset();
    } catch (error) {
      const message = error instanceof Error ? error.message : errorMessage;
      toast.error(message);
    }
  });

  return {
    form,
    handleSubmit,
    isSubmitting: form.formState.isSubmitting,
    isDirty: form.formState.isDirty,
  };
}
