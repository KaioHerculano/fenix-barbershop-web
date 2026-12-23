import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HAIRCUT_STYLES } from "@/shared/config/haircuts";

vi.mock("three", async () => {
  const actual = await vi.importActual<typeof import("three")>("three");
  return {
    ...actual,
    WebGLRenderer: vi.fn(() => {
      throw new Error("WebGL unsupported in jsdom");
    }),
  };
});

describe("HaircutStage3D & HAIRCUT_STYLES", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("defines unique haircut styles with required SaaS metadata", () => {
    expect(HAIRCUT_STYLES.length).toBeGreaterThanOrEqual(4);
    const ids = new Set(HAIRCUT_STYLES.map((item) => item.id));
    expect(ids.size).toBe(HAIRCUT_STYLES.length);

    for (const style of HAIRCUT_STYLES) {
      expect(style.nome).toBeTruthy();
      expect(style.duracao).toMatch(/min/);
      expect(style.preco).toMatch(/^R\$/);
      expect(style.slots.length).toBeGreaterThan(0);
    }
  });

  it("renders editorial fallback when WebGL is unavailable and handles arrow/keyboard controls", async () => {
    const { HaircutStage3D } =
      await import("@/features/marketing/components/haircut-stage-3d");

    const onPrev = vi.fn();
    const onNext = vi.fn();
    const activeStyle = HAIRCUT_STYLES[0]!;

    render(
      <HaircutStage3D
        activeStyle={activeStyle}
        onPrev={onPrev}
        onNext={onNext}
      />,
    );

    expect(screen.getByTestId("haircut-stage-fallback")).toBeInTheDocument();
    expect(screen.getByText(activeStyle.nome)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Próximo corte" }));
    expect(onNext).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Corte anterior" }));
    expect(onPrev).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(onNext).toHaveBeenCalledTimes(2);

    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(onPrev).toHaveBeenCalledTimes(2);
  });
});
