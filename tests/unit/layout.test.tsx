import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/font/google", () => ({
  Space_Grotesk: () => ({ variable: "--font-space-grotesk" }),
  Plus_Jakarta_Sans: () => ({ variable: "--font-plus-jakarta" }),
  JetBrains_Mono: () => ({ variable: "--font-jetbrains-mono" }),
}));

const ORIGINAL_APP_URL = process.env.NEXT_PUBLIC_APP_URL;

beforeEach(() => {
  vi.resetModules();
});

afterEach(() => {
  if (ORIGINAL_APP_URL === undefined) {
    delete process.env.NEXT_PUBLIC_APP_URL;
  } else {
    process.env.NEXT_PUBLIC_APP_URL = ORIGINAL_APP_URL;
  }
  vi.resetModules();
});

describe("RootLayout metadata configuration", () => {
  it("fails fast when NEXT_PUBLIC_APP_URL is missing", async () => {
    delete process.env.NEXT_PUBLIC_APP_URL;
    await expect(import("@/app/layout")).rejects.toThrowError(
      /Missing required environment variable NEXT_PUBLIC_APP_URL/i,
    );
  });

  it("fails fast when NEXT_PUBLIC_APP_URL is invalid without localhost fallback", async () => {
    process.env.NEXT_PUBLIC_APP_URL = "/relative-url";
    await expect(import("@/app/layout")).rejects.toThrowError(
      /Invalid environment variable NEXT_PUBLIC_APP_URL/i,
    );
  });

  it("resolves metadataBase and preserves metadata and editorial viewport", async () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://fenixbarbershop.com.br";
    const { metadata, viewport } = await import("@/app/layout");

    expect(metadata.metadataBase).toBeInstanceOf(URL);
    expect(metadata.metadataBase?.origin).toBe(
      "https://fenixbarbershop.com.br",
    );
    expect(metadata.applicationName).toBe("Fenix BarberShop");
    expect(metadata.title).toEqual({
      default: "Fenix BarberShop — Plataforma de Agendamento e Gestão",
      template: "%s | Fenix BarberShop",
    });
    expect(metadata.openGraph).toMatchObject({
      type: "website",
      locale: "pt_BR",
      siteName: "Fenix BarberShop",
    });
    expect(viewport).toMatchObject({
      themeColor: "#0E0E10",
      colorScheme: "dark",
    });
  });

  it("uses editorial Carvão & Cobre tokens without legacy generic fonts in globals.css", () => {
    const cssPath = path.resolve(process.cwd(), "src/app/globals.css");
    const css = fs.readFileSync(cssPath, "utf-8");

    expect(css).not.toMatch(/Inter|Roboto|Arial/);
    expect(css).toContain("#0e0e10");
    expect(css).toContain("#c88a4b");
    expect(css).toContain("--font-space-grotesk");
    expect(css).toContain("--font-plus-jakarta");
    expect(css).toContain("--font-jetbrains-mono");
  });
});
