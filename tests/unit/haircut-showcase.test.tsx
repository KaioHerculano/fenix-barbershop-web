import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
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
    cleanup();
    vi.clearAllMocks();
  });

  it("defines unique haircut styles with GLB model, studio image and SaaS metadata", () => {
    expect(HAIRCUT_STYLES.length).toBeGreaterThanOrEqual(4);
    const ids = new Set(HAIRCUT_STYLES.map((item) => item.id));
    expect(ids.size).toBe(HAIRCUT_STYLES.length);

    for (const style of HAIRCUT_STYLES) {
      expect(style.nome).toBeTruthy();
      expect(style.imageSrc).toMatch(/^\/images\/haircuts\/.*\.jpg$/);
      expect(style.modelSrc).toMatch(/^\/models\/haircuts\/.*\.glb$/);
      expect(style.duracao).toMatch(/min/);
      expect(style.preco).toMatch(/^R\$/);
      expect(style.slots.length).toBeGreaterThan(0);
    }
  });

  it("renders studio stage fallback when WebGL is unavailable and handles arrows, keyboard and swipe", async () => {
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

    const stage = screen.getByTestId("haircut-studio-stage");
    expect(stage).toBeInTheDocument();
    expect(screen.getByText(activeStyle.nome)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Próximo corte" }));
    expect(onNext).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Corte anterior" }));
    expect(onPrev).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(onNext).toHaveBeenCalledTimes(2);

    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(onPrev).toHaveBeenCalledTimes(2);

    const container = stage.parentElement!;
    fireEvent.touchStart(container, {
      touches: [{ clientX: 220, clientY: 100 }],
    });
    fireEvent.touchEnd(container, {
      changedTouches: [{ clientX: 120, clientY: 105 }],
    });
    expect(onNext).toHaveBeenCalledTimes(3);
  });

  it("opens fullscreen 3D zoom inspection mode and closes on Escape", async () => {
    const { HaircutStage3D } =
      await import("@/features/marketing/components/haircut-stage-3d");

    render(
      <HaircutStage3D
        activeStyle={HAIRCUT_STYLES[0]!}
        onPrev={vi.fn()}
        onNext={vi.fn()}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Ampliar modelo 3D em tela cheia" }),
    );

    expect(
      screen.getByRole("button", { name: "Fechar visualização 3D" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/arraste para girar · scroll ou pinça para zoom/i),
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });

    await waitFor(() => {
      expect(
        screen.queryByRole("button", { name: "Fechar visualização 3D" }),
      ).not.toBeInTheDocument();
    });
  });
});
