import { renderHook } from "@testing-library/react";
import { useForgotPasswordSchema } from "../useForgotPasswordSchema";

describe("ForgotPassword validation schema", () => {
  it("should accept a valid forgot-password submission", async () => {
    const { result } = renderHook(() => useForgotPasswordSchema());
    const validData = { email: "person@example.com" };

    await expect(result.current.validate(validData)).resolves.toStrictEqual(
      validData,
    );
  });
});
