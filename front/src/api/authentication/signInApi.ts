import type { SignInRequestBodyType } from "@Front/types/Authentication/signIn/signIn.types";
import { postV1AuthSignin } from "../generated";

export const signInApi = async (
  request: SignInRequestBodyType,
): Promise<void> => {
  await postV1AuthSignin(request);
};
