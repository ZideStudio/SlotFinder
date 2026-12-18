import { useUserSchema } from "@Front/utils/validation/useUserSchema";
import { object } from "yup";

export const useResetPasswordSchema = () => {
  const { passwordSchema, confirmPasswordSchema } = useUserSchema();
  return object({
    password: passwordSchema,
    confirmPassword: confirmPasswordSchema,
  });
};
