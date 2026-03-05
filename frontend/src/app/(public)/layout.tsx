import { SimpleHeader } from "@/components/layout/SimpleHeader";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { AdvancedToaster } from "@/components/ui/AdvancedToast";
import { AuthModalController } from "@/components/auth/AuthModalController";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <QueryProvider>
      <AuthProvider>
        <SimpleHeader />
        <AuthModalController />
        <main className="min-h-screen">{children}</main>
        <AdvancedToaster />
      </AuthProvider>
    </QueryProvider>
  );
}
