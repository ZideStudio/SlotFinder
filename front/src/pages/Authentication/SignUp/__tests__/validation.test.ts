import { renderHook } from "@testing-library/react";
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

    await expect(result.current.validate(validSignUp)).resolves.toStrictEqual(
      validSignUp,
    );
  });
});
