import { appRoutes } from "@Front/routing/appRoutes";
import { Link } from "@Front/ui/atoms/Link/Link";
import { useTranslation } from "react-i18next";
import { Link as RouterLink, useLocation } from "react-router";

import "./ExistingAccount.scss";

type ExistingAccountProps = Record<string, never>;

export const ExistingAccount = (_props: ExistingAccountProps = {}) => {
  const { pathname } = useLocation();
  const { t: translateSignUp } = useTranslation("signUp");
  const { t: translateSignIn } = useTranslation("signIn");
  const isSignUpPage = pathname === appRoutes.signUp();
  const isSignInPage = pathname === appRoutes.signIn();

  if (!isSignUpPage && !isSignInPage) {
    return null;
  }

  const prompt = isSignUpPage
    ? translateSignUp("existingAccount")
    : translateSignIn("noAccount");
  const linkLabel = isSignUpPage
    ? translateSignUp("login")
    : translateSignIn("signUp");
  const href = isSignUpPage ? appRoutes.signIn() : appRoutes.signUp();

  return (
    <p className="authentication-account-prompt">
      {prompt}
      <Link
        as={RouterLink}
        className="authentication-account-prompt__link"
        to={href}
      >
        {linkLabel}
      </Link>
    </p>
  );
};
