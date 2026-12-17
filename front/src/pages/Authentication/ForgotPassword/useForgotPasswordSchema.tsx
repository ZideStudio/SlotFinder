import { useUserSchema } from "@Front/utils/validation/useUserSchema";
import { z } from "zod";

export const useForgotPasswordSchema = () => {
  const { emailSchema } = useUserSchema();

  return z.object({
    email: emailSchema,
  });
};
