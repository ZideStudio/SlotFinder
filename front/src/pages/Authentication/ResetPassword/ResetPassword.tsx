import { signUpRoutes } from "@Front/pages/Authentication/SignUp";
import { Button } from "@Front/ui/molecules/Button/Button";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router";
import { useResetPasswordSchema } from "./useResetPasswordSchema";
import { TextField } from "@Front/components/fields/TextField/TextField";
import { InputErrorMessage } from "@Front/ui/atoms/Inputs/InputErrorMessage/InputErrorMessage";
import { ResetPasswordFormType, useResetPassword } from "./useResetPassword";

export const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const { resetPassword, isLoading, errorCode } = useResetPassword();
  const { t } = useTranslation("resetPassword");
  const getResetPasswordSchema = useResetPasswordSchema();
  const methods = useForm<ResetPasswordFormType>({
    resolver: yupResolver(getResetPasswordSchema),
  });

  const onSubmit = (data: ResetPasswordFormType) => {
    resetPassword({
      password: data.password,
      token,
    });
  };

  return (
    <section className="reset-password">
      <FormProvider {...methods}>
        <form
          noValidate
          onSubmit={methods.handleSubmit(onSubmit)}
          className="reset-password__form"
        >
          <TextField
            name="password"
            label={t("password")}
            type="password"
            required
          />
          <TextField
            name="confirmPassword"
            label={t("confirmPassword")}
            type="password"
            required
          />
          <Button type="submit" isLoading={isLoading}>
            {t("submit")}
          </Button>
        </form>
        {errorCode && (
          <InputErrorMessage>{t(`error.${errorCode}`)}</InputErrorMessage>
        )}
        <p className="reset-password__signup">
          {t("noAccount")}{" "}
          <Link to={`/${signUpRoutes.path}`}>{t("createAccount")}</Link>
        </p>
      </FormProvider>
    </section>
  );
};
