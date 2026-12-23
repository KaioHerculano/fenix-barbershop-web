import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("gsap", () => ({
  default: {
    registerPlugin: vi.fn(),
    ticker: { add: vi.fn(), remove: vi.fn(), lagSmoothing: vi.fn() },
    context: vi.fn((cb: () => void) => {
      cb();
      return { revert: vi.fn() };
    }),
    matchMedia: vi.fn(() => ({ add: vi.fn(), revert: vi.fn() })),
    fromTo: vi.fn(),
    to: vi.fn(),
    set: vi.fn(),
    quickTo: vi.fn(() => vi.fn()),
  },
}));

vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: { update: vi.fn() },
}));

vi.mock("next/dynamic", () => ({
  default: () =>
    function MockStage({
      activeStyle,
      onPrev,
      onNext,
    }: {
      activeStyle: { code: string; nome: string };
      onPrev: () => void;
      onNext: () => void;
    }) {
      return (
        <div>
          <button type="button" aria-label="Corte anterior" onClick={onPrev}>
            Anterior
          </button>
          <button type="button" aria-label="Próximo corte" onClick={onNext}>
            Próximo
          </button>
          <p>
            {activeStyle.code} / {activeStyle.nome}
          </p>
        </div>
      );
    },
}));

import HomePage from "@/app/(marketing)/page";

describe("HomePage", () => {
  it("renders editorial hero landmarks and synced SaaS booking panel", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /precisão de navalha na agenda da sua barbearia/i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: /mid fade navalhado/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("R$ 75,00")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /testar agendamento/i }),
    ).toBeInTheDocument();
  });
});
