import type { RouteObject } from "react-router";
import { Authentication } from "./Authentication";
import { forgotPasswordRoutes } from "./ForgotPassword/routes";
import { signUpRoutes } from "./SignUp";
import { signInRoutes } from "./SignIn/routes";
import { resetPasswordRoutes } from "./ResetPassword/routes";

export const authenticationRoutes: RouteObject = {
  element: <Authentication />,
  children: [
    signUpRoutes,
    forgotPasswordRoutes,
    signInRoutes,
    resetPasswordRoutes,
  ],
  handle: {
    hideHeader: true,
  },
};
