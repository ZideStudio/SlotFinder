import { renderHook } from "@testing-library/react";
import { useSignUpSchema } from "../useSignUpSchema";

const translate = ((key) => String(key)) as TFunction<"signUp">;
const schema = getSchema(translate);
const validSignUp = {
  email: "user@example.com",
  password: "Password1!",
  confirmPassword: "Password1!",
  termsAccepted: true,
};

describe("SignUp validation schema", () => {
  it("should accept valid sign-up data", async () => {
    const { result } = renderHook(() => useSignUpSchema());

    await expect(result.current.validate(validSignUp)).resolves.toEqual(
      validSignUp,
    );
  });
});
