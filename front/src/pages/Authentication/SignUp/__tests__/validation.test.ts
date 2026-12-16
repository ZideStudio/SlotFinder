import { renderHook } from "@testing-library/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { describe, expect, it } from "vitest";
import { useSignUpSchema } from "../useSignUpSchema";

const validSignUp = {
  email: "user@example.com",
  password: "Password1!",
  confirmPassword: "Password1!",
  termsAccepted: true,
};

describe("SignUp validation schema", () => {
  it("should accept valid sign-up data", async () => {
    const { result } = renderHook(() => useSignUpSchema());

    await expect(result.current.parseAsync(validSignUp)).resolves.toEqual(
      validSignUp,
    );
  });

  it("should report mismatched passwords on the confirmation field even when other fields are missing", () => {
    const { result } = renderHook(() => useSignUpSchema());
    const validation = result.current.safeParse({
      password: "Password1!",
      confirmPassword: "Different1!",
    });

    expect(validation.success).toBe(false);
    if (!validation.success) {
      expect(validation.error.issues).toContainEqual(
        expect.objectContaining({
          path: ["confirmPassword"],
          message: "userValidation.passwordsDoNotMatch",
        }),
      );
    }
  });

  it("should prioritize the required confirmation message when it is empty", () => {
    const { result } = renderHook(() => useSignUpSchema());
    const validation = result.current.safeParse({
      ...validSignUp,
      confirmPassword: "",
    });

    expect(validation.success).toBe(false);
    if (!validation.success) {
      expect(validation.error.issues[0]).toEqual(
        expect.objectContaining({
          path: ["confirmPassword"],
          message: "userValidation.requiredConfirmPassword",
        }),
      );
    }
  });

  it("should expose required field messages through the form resolver", async () => {
    const { result } = renderHook(() => useSignUpSchema());
    const validation = await zodResolver(result.current)(
      { email: "", password: "", confirmPassword: "", termsAccepted: false },
      undefined,
      { fields: {}, shouldUseNativeValidation: false },
    );

    expect(validation.errors).toMatchObject({
      email: { message: "userValidation.requiredEmail" },
      password: { message: "userValidation.requiredPassword" },
      confirmPassword: { message: "userValidation.requiredConfirmPassword" },
      termsAccepted: { message: "userValidation.termsAcceptedError" },
    });
  });
});
