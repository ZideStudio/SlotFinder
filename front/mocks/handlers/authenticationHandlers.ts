import type { HelpersApiError } from "@Front/api/generated/slotFinderAPI.schemas";
import type { SignInErrorCodeType } from "@Front/types/Authentication/signIn/signIn.types";
import { http, HttpResponse } from "msw/http";

export const postSignInError = (code: SignInErrorCodeType, status: number) =>
  http.post(`${import.meta.env.FRONT_BACKEND_URL}/v1/auth/signin`, () =>
    HttpResponse.json<HelpersApiError>({ code }, { status }),
  );
