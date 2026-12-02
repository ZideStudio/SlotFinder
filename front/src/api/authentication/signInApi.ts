import { type SigninSigninDto } from "@Front/api/generated/slotFinderAPI.schemas";
import type { SignInRequestBodyType } from "@Front/types/Authentication/signIn/signIn.types";
import { postV1AuthSignin } from "../generated";

export const signInApi = async ({
  identifier,
  password,
}: SignInRequestBodyType): Promise<void> => {
  const dto: SigninSigninDto = {
    identifier,
    password,
  };

  await postV1AuthSignin(dto);
};
