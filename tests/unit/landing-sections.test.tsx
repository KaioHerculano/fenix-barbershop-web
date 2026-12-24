import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const pushMock = vi.fn();
const revertMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

vi.mock("gsap", () => ({
  default: {
    registerPlugin: vi.fn(),
    context: vi.fn((cb: () => void) => {
      cb();
      return { revert: revertMock };
    }),
    matchMedia: vi.fn(() => ({ add: vi.fn(), revert: vi.fn() })),
    fromTo: vi.fn(),
    to: vi.fn(),
    set: vi.fn(),
    quickTo: vi.fn(() => vi.fn()),
  },
}));

vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: {
    create: vi.fn(),
    update: vi.fn(),
  },
}));

describe("Landing page 3D scrollytelling & sections", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("SaasScrollytelling renders frameless 3D objects and micro-controls for all 4 steps", async () => {
    const { SaasScrollytelling } =
      await import("@/features/marketing/components/saas-scrollytelling");

    const { unmount } = render(<SaasScrollytelling />);

    // 01 / Agenda 24h
    expect(screen.getByTestId("widget-agenda")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "14:00" })).toBeInTheDocument();

    // 02 / Pix na Confirmação
    fireEvent.click(
      screen.getByRole("button", {
        name: /pagamento antecipado que zera faltas/i,
      }),
    );
    expect(screen.getByTestId("widget-pix")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Simular pagamento Pix" }),
    );
    expect(screen.getByText("PAGO & CONFIRMADO")).toBeInTheDocument();

    // 03 / Fidelidade Automática
    fireEvent.click(
      screen.getByRole("button", {
        name: /pontos acumulados a cada atendimento/i,
      }),
    );
    expect(screen.getByTestId("widget-fidelidade")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /6 \/ 8 selos/i }));
    expect(screen.getByText(/7 \/ 8 selos/i)).toBeInTheDocument();

    // 04 / Equipe por Convite
    fireEvent.click(
      screen.getByRole("button", {
        name: /convide barbeiros por link em segundos/i,
      }),
    );
    expect(screen.getByTestId("widget-equipe")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Copiar link de convite" }),
    );
    expect(screen.getByText("Link de convite copiado")).toBeInTheDocument();

    unmount();
    expect(revertMock).toHaveBeenCalled();
  });

  it("SaasScrollytelling renders inline 3D inside active card on mobile/tablet with 1 active stage", async () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      const { SaasScrollytelling } =
        await import("@/features/marketing/components/saas-scrollytelling");

      render(<SaasScrollytelling />);

      expect(screen.getAllByTestId("scrolly-glb-stage")).toHaveLength(1);
      expect(screen.getByTestId("widget-agenda")).toBeInTheDocument();

      fireEvent.click(
        screen.getByRole("button", {
          name: /pagamento antecipado que zera faltas/i,
        }),
      );

      expect(screen.getAllByTestId("scrolly-glb-stage")).toHaveLength(1);
      expect(screen.getByTestId("widget-pix")).toBeInTheDocument();
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it("EditorialImpactSection renders tabular metrics and asymmetric bento cards", async () => {
    const { EditorialImpactSection } =
      await import("@/features/marketing/components/editorial-impact-section");

    render(<EditorialImpactSection />);

    expect(screen.getByText("38s")).toBeInTheDocument();
    expect(screen.getByText("-64%")).toBeInTheDocument();
    expect(screen.getByText("+2.4x")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: /vitrine exclusiva com a identidade da sua casa/i,
      }),
    ).toBeInTheDocument();
  });

  it("QuickAccessCtaSection sanitizes company slug and validates empty input", async () => {
    const { QuickAccessCtaSection } =
      await import("@/features/marketing/components/quick-access-cta-section");

    render(<QuickAccessCtaSection />);

    const input = screen.getByLabelText("Código da barbearia");
    const submitBtn = screen.getByRole("button", { name: "Abrir Vitrine" });

    fireEvent.change(input, { target: { value: "  Barbearia Central! " } });
    fireEvent.click(submitBtn);
    expect(pushMock).toHaveBeenCalledWith("/barbeariacentral");

    fireEvent.change(input, { target: { value: "   " } });
    fireEvent.click(submitBtn);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});
