import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import type { ReactNode } from "react";
import { resolveMetadataBase } from "@/shared/config/env";
import { cn } from "@/shared/lib/cn";
import { GrainOverlay } from "@/shared/ui/grain-overlay";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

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
    <html
      lang="pt-BR"
      className={cn(
        "dark",
        spaceGrotesk.variable,
        plusJakartaSans.variable,
        jetbrainsMono.variable,
      )}
    >
      <body className="bg-background text-foreground min-h-dvh antialiased">
        <GrainOverlay />
        <a
          href="#main-content"
          className="focus:bg-primary focus:text-primary-foreground sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
        >
          Pular para o conteúdo principal
        </a>
        {children}
      </body>
    </html>
  );
}
