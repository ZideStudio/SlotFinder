import { use } from "i18next";
import { initReactI18next } from "react-i18next";
import enAuthentication from "./locales/en/authentication.json";
import enDashboard from "./locales/en/dashboard.json";
import enDuration from "./locales/en/duration.json";
import enError from "./locales/en/error.json";
import enForgotPassword from "./locales/en/forgotPassword.json";
import enLoader from "./locales/en/loader.json";
import enSignIn from "./locales/en/signIn.json";
import enSignUp from "./locales/en/signUp.json";
import enUserValidation from "./locales/en/userValidation.json";
import enWelcome from "./locales/en/welcome.json";
import enWhoAreYou from "./locales/en/whoAreYou.json";
import enUserValidation from "./locales/en/userValidation.json";
import enResetPassword from "./locales/en/resetPassword.json";

use(initReactI18next).init({
  resources: {
    en: {
      authentication: enAuthentication,
      dashboard: enDashboard,
      error: enError,
      forgotPassword: enForgotPassword,
      signUp: enSignUp,
      welcome: enWelcome,
      duration: enDuration,
      whoAreYou: enWhoAreYou,
      resetPassword: enResetPassword,
      loader: enLoader,
      signIn: enSignIn,
      userValidation: enUserValidation,
    },
  },
  lng: "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});
