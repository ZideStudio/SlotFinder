import {
  EMAIL_REGEX,
  PASSWORD_MIN_LENGTH,
  PASSWORD_REGEX,
} from "@Front/pages/Authentication/SignUp/constants";
import {
  AVATAR_FILE_TYPES,
  AVATAR_MAX_SIZE_MB,
  COLOR_REGEX,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
} from "@Front/pages/WhoAreYou/constants";
import { z } from "zod";
import { mbToBytes } from "../helpers/fileSizeConversions";
import { useTranslation } from "react-i18next";

export const useUserSchema = () => {
  const { t: translate } = useTranslation("userValidation");

  const emailSchema = z
    .string({ error: translate("requiredEmail") })
    .min(1, translate("requiredEmail"))
    .max(320, translate("invalidEmail"))
    .refine(
      (value) => !value || EMAIL_REGEX.test(value),
      translate("invalidEmail"),
    );

  const avatarSchema = z
    .custom<FileList>(
      (value) => value instanceof FileList && value.length > 0,
      translate("requiredAvatar"),
    )
    .refine(
      (value) =>
        !(value instanceof FileList) ||
        !value.length ||
        value[0].size <= mbToBytes(AVATAR_MAX_SIZE_MB),
      translate("avatarFileSizeError", { maxSize: AVATAR_MAX_SIZE_MB }),
    )
    .refine(
      (value) =>
        !(value instanceof FileList) ||
        !value.length ||
        AVATAR_FILE_TYPES.includes(value[0].type),
      translate("avatarFileTypeError"),
    );
  const usernameSchema = z
    .string({ error: translate("requiredUsername") })
    .min(1, translate("requiredUsername"))
    .min(
      USERNAME_MIN_LENGTH,
      translate("minLengthUsername", { min: USERNAME_MIN_LENGTH }),
    )
    .max(
      USERNAME_MAX_LENGTH,
      translate("maxLengthUsername", { max: USERNAME_MAX_LENGTH }),
    );
  const colorSchema = z
    .string({ error: translate("requiredColor") })
    .min(1, translate("requiredColor"))
    .regex(COLOR_REGEX, translate("invalidColor"));
  const termsAcceptedSchema = z
    .boolean({ error: translate("termsAcceptedError") })
    .refine((value) => value, translate("termsAcceptedError"));
  const passwordSchema = z
    .string({ error: translate("requiredPassword") })
    .min(1, translate("requiredPassword"))
    .min(
      PASSWORD_MIN_LENGTH,
      translate("minLengthPassword", { min: PASSWORD_MIN_LENGTH }),
    )
    .regex(PASSWORD_REGEX, translate("passwordComplexity"));
  const confirmPasswordSchema = z
    .string({ error: translate("requiredConfirmPassword") })
    .min(1, translate("requiredConfirmPassword"));

  return {
    emailSchema,
    avatarSchema,
    usernameSchema,
    colorSchema,
    termsAcceptedSchema,
    passwordSchema,
    confirmPasswordSchema,
  };
};
