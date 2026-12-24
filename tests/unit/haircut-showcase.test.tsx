import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HAIRCUT_STYLES } from "@/shared/config/haircuts";

describe("HaircutStage3D & HAIRCUT_STYLES", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 404 }),
    );
  });

  it("defines unique haircut styles with studio image and SaaS metadata", () => {
    expect(HAIRCUT_STYLES.length).toBeGreaterThanOrEqual(4);
    const ids = new Set(HAIRCUT_STYLES.map((item) => item.id));
    expect(ids.size).toBe(HAIRCUT_STYLES.length);

    for (const style of HAIRCUT_STYLES) {
      expect(style.nome).toBeTruthy();
      expect(style.imageSrc).toMatch(/^\/images\/haircuts\/.*\.jpg$/);
      expect(style.duracao).toMatch(/min/);
      expect(style.preco).toMatch(/^R\$/);
      expect(style.slots.length).toBeGreaterThan(0);
    }
  });

  it("renders studio stage and handles desktop arrows, keyboard and mobile swipe", async () => {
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

    const container = stage.parentElement!.parentElement!;
    fireEvent.touchStart(container, {
      touches: [{ clientX: 220, clientY: 100 }],
    });
    fireEvent.touchEnd(container, {
      changedTouches: [{ clientX: 120, clientY: 105 }],
    });
    expect(onNext).toHaveBeenCalledTimes(3);
  });
});
