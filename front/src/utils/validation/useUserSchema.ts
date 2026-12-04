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
import { boolean, mixed, ref, string } from "yup";
import { mbToBytes } from "../helpers/fileSizeConversions";
import { useTranslation } from "react-i18next";

export const useUserSchema = () => {
  const { t: translate } = useTranslation("userValidation");

  const emailSchema = string()
    .required(translate("requiredEmail"))
    .max(320, translate("invalidEmail"))
    .matches(EMAIL_REGEX, {
      message: translate("invalidEmail"),
      excludeEmptyString: true,
    });

  const avatarSchema = mixed<FileList>()
    .required(translate("avatarRequired"))
    .test("fileList", translate("avatarRequired"), (value) => {
      if (!value || !(value instanceof FileList) || value.length === 0) {
        return false;
      }
      return true;
    })
    .test(
      "fileSize",
      translate("avatarFileSizeError", { maxSize: AVATAR_MAX_SIZE_MB }),
      (value) => {
        if (!value || !(value instanceof FileList) || value.length === 0) {
          return false;
        }
        return value[0].size <= mbToBytes(AVATAR_MAX_SIZE_MB);
      },
    )
    .test("fileType", translate("avatarFileTypeError"), (value) => {
      if (!value || !(value instanceof FileList) || value.length === 0) {
        return false;
      }
      return AVATAR_FILE_TYPES.includes(value[0].type);
    });
  const usernameSchema = string()
    .required(translate("requiredUsername"))
    .min(
      USERNAME_MIN_LENGTH,
      translate("minLengthUsername", { min: USERNAME_MIN_LENGTH }),
    )
    .max(
      USERNAME_MAX_LENGTH,
      translate("maxLengthUsername", { max: USERNAME_MAX_LENGTH }),
    );
  const colorSchema = string()
    .required(translate("colorRequired"))
    .matches(COLOR_REGEX, translate("colorInvalid"));
  const termsAcceptedSchema = boolean()
    .oneOf([true], translate("termsAcceptedError"))
    .required(translate("termsAcceptedError"));
  const passwordSchema = string()
    .required(translate("requiredPassword"))
    .min(
      PASSWORD_MIN_LENGTH,
      translate("minLengthPassword", { min: PASSWORD_MIN_LENGTH }),
    )
    .matches(PASSWORD_REGEX, translate("passwordComplexity"));
  const confirmPasswordSchema = string()
    .required(translate("requiredConfirmPassword"))
    .oneOf([ref("password")], translate("passwordsDoNotMatch"));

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
