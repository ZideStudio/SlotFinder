import { signInApi } from "@Front/api/authentication/signInApi";
import {
  type SignInErrorCodeType,
  type SignInRequestBodyType,
} from "@Front/types/Authentication/signIn/signIn.types";
import { useAuthenticationContext } from "@Front/hooks/useAuthenticationContext";
import { type ErrorResponse } from "@Front/types/ErrorResponse";
import { useMutation } from "@tanstack/react-query";
import { type SignInFormType } from "./validation";
import { useMemo } from "react";

type UseSignInApiReturn = {
  signIn: (userData: SignInFormType) => void;
  isLoading: boolean;
  errorCode?: SignInErrorCodeType;
};

export const useSignIn = (): UseSignInApiReturn => {
  const { checkAuthentication } = useAuthenticationContext();

  const mutation = useMutation<
    void,
    ErrorResponse<SignInErrorCodeType>,
    SignInFormType
  >({
    mutationKey: ["signIn"],
    mutationFn: (userData: SignInRequestBodyType) => signInApi(userData),
    onSuccess: () => {
      checkAuthentication();
    },
  });

  const errorCode = useMemo(
    () => mutation.error?.getErrorCode(),
    [mutation.error],
  );

  return {
    signIn: mutation.mutate,
    isLoading: mutation.isPending,
    errorCode,
  };
};
