import { TextField } from "@Front/components/fields/TextField/TextField";
import { appRoutes } from "@Front/routing/appRoutes";
import { InputErrorMessage } from "@Front/ui/atoms/Inputs/InputErrorMessage/InputErrorMessage";
import { Link } from "@Front/ui/atoms/Link/Link";
import { Button } from "@Front/ui/molecules/Button/Button";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { useSignIn } from "./useSignIn";
import { getSchema, type SignInFormType } from "./validation";

import "./SignIn.scss";

export const SignIn = () => {
  const { t } = useTranslation("signIn");
  const { signIn, errorCode } = useSignIn();
  const methods = useForm<SignInFormType>({
    resolver: yupResolver(getSchema(t)),
  });

  return (
    <FormProvider {...methods}>
      <form
        className="sign-in-form"
        onSubmit={methods.handleSubmit(signIn)}
        noValidate
      >
        <TextField
          name="identifier"
          label={t("identifierLabel")}
          autoComplete="username"
          required
        />
        <TextField
          name="password"
          label={t("passwordLabel")}
          type="password"
          autoComplete="current-password"
          required
        />
        {errorCode && (
          <InputErrorMessage>{t(`error.${errorCode}`)}</InputErrorMessage>
        )}

        <div className="sign-in-form__actions">
          <Button type="submit">{t("submitButton")}</Button>
          <Link as={RouterLink} to={appRoutes.forgotPassword()}>
            {t("forgotPassword")}
          </Link>
        </div>
      </form>
    </FormProvider>
  );
};
