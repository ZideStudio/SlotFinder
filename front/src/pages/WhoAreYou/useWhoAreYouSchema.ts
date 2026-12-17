import { z } from "zod";
import { useUserSchema } from "@Front/utils/validation/useUserSchema";

export const useWhoAreYouSchema = () => {
  const { avatarSchema, usernameSchema, colorSchema, termsAcceptedSchema } =
    useUserSchema();

  return z.object({
    avatar: avatarSchema,
    username: usernameSchema,
    color: colorSchema,
    termsAccepted: termsAcceptedSchema,
  });
};
