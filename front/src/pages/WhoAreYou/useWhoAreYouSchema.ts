import { object } from "yup";
import { useUserSchema } from "@Front/utils/validation/useUserSchema";

export const useWhoAreYouSchema = () => {
  const { avatarSchema, usernameSchema, colorSchema, termsAcceptedSchema } =
    useUserSchema();

  return object({
    avatar: avatarSchema,
    username: usernameSchema,
    color: colorSchema,
    termsAccepted: termsAcceptedSchema,
  });
};
