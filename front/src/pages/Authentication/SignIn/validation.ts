import { type TFunction } from "i18next";
import { z } from "zod";

export const getSchema = (translate: TFunction<"signIn">) =>
  z.object({
    identifier: z.string().min(1, translate("requiredIdentifier")),
    password: z.string().min(1, translate("requiredPassword")),
  });

export type SignInFormType = z.infer<ReturnType<typeof getSchema>>;
