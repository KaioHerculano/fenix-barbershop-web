import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const lenisOnMock = vi.fn();
const lenisRafMock = vi.fn();
const lenisDestroyMock = vi.fn();
const lenisConstructorMock = vi.fn(() => ({
  on: lenisOnMock,
  raf: lenisRafMock,
  destroy: lenisDestroyMock,
}));

const tickerAddMock = vi.fn();
const tickerRemoveMock = vi.fn();
const tickerLagSmoothingMock = vi.fn();
const contextRevertMock = vi.fn();
const matchMediaAddMock = vi.fn();
const fromToMock = vi.fn();
const setMock = vi.fn();
const quickToMock = vi.fn(() => vi.fn());
const registerPluginMock = vi.fn();
const scrollTriggerUpdateMock = vi.fn();

vi.mock("lenis", () => ({
  default: lenisConstructorMock,
}));

vi.mock("gsap", () => ({
  default: {
    registerPlugin: registerPluginMock,
    ticker: {
      add: tickerAddMock,
      remove: tickerRemoveMock,
      lagSmoothing: tickerLagSmoothingMock,
    },
    context: vi.fn((cb: () => void) => {
      cb();
      return { revert: contextRevertMock };
    }),
    matchMedia: vi.fn(() => ({
      add: matchMediaAddMock,
      revert: vi.fn(),
    })),
    fromTo: fromToMock,
    set: setMock,
    quickTo: quickToMock,
  },
}));

vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: {
    update: scrollTriggerUpdateMock,
  },
}));

function mockMatchMedia(reducedMotion: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn((query: string) => ({
      matches:
        query === "(prefers-reduced-motion: reduce)" ? reducedMotion : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe("Marketing motion infrastructure", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockMatchMedia(false);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("initializes Lenis synced with gsap.ticker and cleans up on unmount", async () => {
    const { SmoothScrollProvider } = await import(
      "@/features/marketing/components/smooth-scroll-provider"
    );

    const { unmount } = render(
      <SmoothScrollProvider>
        <div>Conteúdo</div>
      </SmoothScrollProvider>,
    );

    expect(registerPluginMock).toHaveBeenCalledTimes(1);
    expect(lenisConstructorMock).toHaveBeenCalledTimes(1);
    expect(lenisOnMock).toHaveBeenCalledWith("scroll", scrollTriggerUpdateMock);
    expect(tickerAddMock).toHaveBeenCalledTimes(1);
    expect(tickerLagSmoothingMock).toHaveBeenCalledWith(0);

    const tickerCallback = tickerAddMock.mock.calls[0]?.[0] as
      | ((time: number) => void)
      | undefined;
    tickerCallback?.(2);
    expect(lenisRafMock).toHaveBeenCalledWith(2000);

    unmount();
    expect(tickerRemoveMock).toHaveBeenCalledWith(tickerCallback);
    expect(lenisDestroyMock).toHaveBeenCalledTimes(1);
  });

  it("skips Lenis initialization when prefers-reduced-motion is enabled", async () => {
    mockMatchMedia(true);
    const { SmoothScrollProvider } = await import(
      "@/features/marketing/components/smooth-scroll-provider"
    );

    render(
      <SmoothScrollProvider>
        <span>Sem movimento</span>
      </SmoothScrollProvider>,
    );

    expect(lenisConstructorMock).not.toHaveBeenCalled();
    expect(tickerAddMock).not.toHaveBeenCalled();
  });

  it("MaskedReveal uses gsap.context and reverts on unmount", async () => {
    const { MaskedReveal } = await import(
      "@/features/marketing/motion/masked-reveal"
    );

    const { unmount } = render(
      <MaskedReveal>
        <h1>Título Editorial</h1>
      </MaskedReveal>,
    );

    expect(screen.getByText("Título Editorial")).toBeInTheDocument();
    expect(matchMediaAddMock).toHaveBeenCalledTimes(1);

    unmount();
    expect(contextRevertMock).toHaveBeenCalledTimes(1);
  });

  it("MagneticButton renders accessible button and link variants", async () => {
    const { MagneticButton } = await import(
      "@/features/marketing/motion/magnetic-button"
    );

    render(
      <div>
        <MagneticButton>Agendar</MagneticButton>
        <MagneticButton href="/register/owner" variant="secondary">
          Criar Barbearia
        </MagneticButton>
      </div>,
    );

    expect(
      screen.getByRole("button", { name: "Agendar" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Criar Barbearia" }),
    ).toHaveAttribute("href", "/register/owner");
  });

  it("CursorGlowCard updates --mouse-x and --mouse-y for mouse pointer only", async () => {
    const { CursorGlowCard } = await import(
      "@/features/marketing/motion/cursor-glow-card"
    );

    render(
      <CursorGlowCard data-testid="glow-card">
        <p>Card conteúdo</p>
      </CursorGlowCard>,
    );

    const card = screen.getByTestId("glow-card");
    vi.spyOn(card, "getBoundingClientRect").mockReturnValue({
      left: 10,
      top: 20,
      width: 200,
      height: 100,
      right: 210,
      bottom: 120,
      x: 10,
      y: 20,
      toJSON: () => ({}),
    });

    const mouseMove = Object.assign(
      new MouseEvent("pointermove", {
        bubbles: true,
        clientX: 60,
        clientY: 70,
      }),
      { pointerType: "mouse" },
    );
    fireEvent(card, mouseMove);

    expect(card.style.getPropertyValue("--mouse-x")).toBe("50px");
    expect(card.style.getPropertyValue("--mouse-y")).toBe("50px");

    const touchMove = Object.assign(
      new MouseEvent("pointermove", {
        bubbles: true,
        clientX: 120,
        clientY: 90,
      }),
      { pointerType: "touch" },
    );
    fireEvent(card, touchMove);

    expect(card.style.getPropertyValue("--mouse-x")).toBe("50px");
  });
});
