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

describe("Landing page Phase L4 sections", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("SaasScrollytelling switches active step on click and reverts gsap context", async () => {
    const { SaasScrollytelling } =
      await import("@/features/marketing/components/saas-scrollytelling");

    const { unmount } = render(<SaasScrollytelling />);

    expect(
      screen.getByText("Agendamento confirmado em 38 segundos"),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: /pagamento antecipado que zera faltas/i,
      }),
    );
    expect(
      screen.getByText("Pagamento confirmado · horário garantido"),
    ).toBeInTheDocument();

    unmount();
    expect(revertMock).toHaveBeenCalled();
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
