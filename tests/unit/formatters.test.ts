import { describe, expect, it } from "vitest";
import {
  formatCurrencyBRL,
  formatDateBR,
  formatPhoneBR,
  formatTimeBR,
  generateIdempotencyKey,
} from "@/shared/lib/formatters";

describe("formatters", () => {
  it("formats BRL currency from number or numeric string", () => {
    expect(formatCurrencyBRL(75)).toContain("75,00");
    expect(formatCurrencyBRL("129.90")).toContain("129,90");
    expect(formatCurrencyBRL("invalid")).toContain("0,00");
  });

  it("formats ISO dates and times in pt-BR without UTC day drift", () => {
    expect(formatDateBR("2026-12-24")).toBe("24/12/2026");
    expect(formatDateBR("2026-12-24T15:30:00Z")).toMatch(/24\/12\/2026/);
    expect(formatTimeBR("14:30:00")).toBe("14:30");
    expect(formatTimeBR("09:15")).toBe("09:15");
  });

  it("formats 10-digit and 11-digit Brazilian phone numbers", () => {
    expect(formatPhoneBR("11999998888")).toBe("(11) 99999-8888");
    expect(formatPhoneBR("1133334444")).toBe("(11) 3333-4444");
    expect(formatPhoneBR("123")).toBe("123");
  });

  it("generates unique UUID v4 idempotency keys", () => {
    const k1 = generateIdempotencyKey();
    const k2 = generateIdempotencyKey();
    expect(k1).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
    expect(k1).not.toBe(k2);
  });
});
