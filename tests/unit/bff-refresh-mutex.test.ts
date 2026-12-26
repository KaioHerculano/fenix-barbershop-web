import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  refreshTokensSingleFlight,
  resetRefreshMutexForTests,
} from "@/shared/auth/refresh-mutex";

describe("refreshTokensSingleFlight", () => {
  beforeEach(() => {
    resetRefreshMutexForTests();
  });

  it("executes only 1 upstream refresh call for 5 concurrent requests sharing the same token", async () => {
    const fetcher = vi.fn(async (token: string) => {
      await new Promise((resolve) => setTimeout(resolve, 20));
      return {
        access: `new-access-for-${token}`,
        refresh: `new-refresh-for-${token}`,
      };
    });

    const results = await Promise.all([
      refreshTokensSingleFlight("refresh-v1", fetcher),
      refreshTokensSingleFlight("refresh-v1", fetcher),
      refreshTokensSingleFlight("refresh-v1", fetcher),
      refreshTokensSingleFlight("refresh-v1", fetcher),
      refreshTokensSingleFlight("refresh-v1", fetcher),
    ]);

    expect(fetcher).toHaveBeenCalledTimes(1);
    for (const pair of results) {
      expect(pair).toEqual({
        access: "new-access-for-refresh-v1",
        refresh: "new-refresh-for-refresh-v1",
      });
    }
  });

  it("clears in-flight promise after rejection so subsequent retries can run", async () => {
    const fetcher = vi
      .fn()
      .mockRejectedValueOnce(new Error("network_error"))
      .mockResolvedValueOnce({ access: "a2", refresh: "r2" });

    await expect(refreshTokensSingleFlight("r1", fetcher)).rejects.toThrow(
      "network_error",
    );

    const recovered = await refreshTokensSingleFlight("r1", fetcher);
    expect(recovered).toEqual({ access: "a2", refresh: "r2" });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
