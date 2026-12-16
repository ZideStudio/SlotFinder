import { useUserSchema } from "@Front/utils/validation/useUserSchema";
import { useTranslation } from "react-i18next";
import { z } from "zod";

export const useSignUpSchema = () => {
  const {
    emailSchema,
    passwordSchema,
    confirmPasswordSchema,
    termsAcceptedSchema,
  } = useUserSchema();
  const { t: translate } = useTranslation("userValidation");

  const schema = z.object({
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: confirmPasswordSchema,
    termsAccepted: termsAcceptedSchema,
  });

  return schema.refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: translate("passwordsDoNotMatch"),
    when: ({ value }) =>
      z
        .object({ password: z.string(), confirmPassword: z.string().min(1) })
        .safeParse(value).success,
  });
};
