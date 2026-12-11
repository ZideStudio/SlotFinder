import { type ErrorResponseCodeType } from "@Front/types/api.types";
import type { SigninSigninDto } from "@Front/api/generated/slotFinderAPI.schemas";

export type SignInRequestBodyType = SigninSigninDto;

export type SignInErrorCodeType = ErrorResponseCodeType<
  "ERR_INVALID_IDENTIFIER_OR_PASSWORD" | "SERVER_ERROR"
>;
