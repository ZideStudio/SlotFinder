import { TestProviders } from "@Front/utils/testsUtils/customRender/TestProviders";
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useSignIn } from "../useSignIn";

describe("useSignIn", () => {
  it("should render without an error before signing in", () => {
    const { result } = renderHook(() => useSignIn(), {
      wrapper: TestProviders,
    });

    expect(result.current.errorCode).toBeUndefined();
    expect(result.current.isLoading).toBe(false);
  });
});
