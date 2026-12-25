import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/space-grotesk";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AppProviders } from "@/app/providers";
import { resolveMetadataBase } from "@/shared/config/env";
import { GrainOverlay } from "@/shared/ui/grain-overlay";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: {
    default: "Fenix BarberShop — Plataforma de Agendamento e Gestão",
    template: "%s | Fenix BarberShop",
  },
  description:
    "Plataforma multi-tenant da Fenix BarberShop para agendamento online, gestão de equipe, pagamentos Pix e programa de fidelidade.",
  applicationName: "Fenix BarberShop",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Fenix BarberShop",
    title: "Fenix BarberShop — Plataforma de Agendamento e Gestão",
    description:
      "Agendamento online, gestão de equipe, pagamentos Pix e fidelidade para barbearias modernas.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0E0E10",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="bg-background text-foreground min-h-dvh antialiased">
        <GrainOverlay />
        <a
          href="#main-content"
          className="focus:bg-primary focus:text-primary-foreground sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
        >
          Pular para o conteúdo principal
        </a>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
