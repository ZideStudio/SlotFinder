import { useUserSchema } from "@Front/utils/validation/useUserSchema";
import { object } from "yup";

export const useForgotPasswordSchema = () => {
  const { emailSchema } = useUserSchema();

  return object({
    email: emailSchema,
  });
};
