import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { AdvancedToaster } from "@/components/ui/AdvancedToast";
import "./globals.css";

const font = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
});

export const metadata: Metadata = {
  title: "P - Réseau Social Éducatif",
  description: "Le réseau social éducatif : formations, parcours et certifications",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={font.variable}>
      <head>
        <meta name="description" content={metadata.description || ""} />
        <link rel="manifest" href={metadata.manifest as string} />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body className="font-sans antialiased">
        {/* Providers */}
        <QueryProvider>
          <AuthProvider>
            {children}
            <AdvancedToaster />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
