import { AuthHeader } from "@/components/layout/AuthHeader";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AuthHeader />
      <main className="min-h-[calc(100vh-3.5rem)]">{children}</main>
    </>
  );
}
