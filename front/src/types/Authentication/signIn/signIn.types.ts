import { type ErrorResponseCodeType } from "@Front/types/api.types";

export type SignInRequestBodyType = {
  identifier: string;
  password: string;
};

export type SignInResponseType = {
  access_token: string;
  createdAt: string;
  email: string;
  id: string;
  providers:
    | [
        {
          provider: string;
        },
      ]
    | null;
  userName: string;
};

export type SignInErrorCodeType = ErrorResponseCodeType<
  "ERR_INVALID_IDENTIFIER_OR_PASSWORD" | "SERVER_ERROR"
>;
