import { useUserSchema } from "@Front/utils/validation/useUserSchema";
import { object } from "yup";

export const useSignUpSchema = () => {
   const { emailSchema, passwordSchema, confirmPasswordSchema, termsAcceptedSchema } =
      useUserSchema();
  
    return object({
      email: emailSchema,
      password: passwordSchema,
      confirmPassword: confirmPasswordSchema,
      termsAccepted: termsAcceptedSchema,
    });
}
