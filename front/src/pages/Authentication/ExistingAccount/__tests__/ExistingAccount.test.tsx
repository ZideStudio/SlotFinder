import { renderRoute } from "@Front/utils/testsUtils/customRender/customRender";
import { appRoutes } from "@Front/routing/appRoutes";
import { screen } from "@testing-library/react";
import type { RouteObject } from "react-router";
import { ExistingAccount } from "../ExistingAccount";

const routes: RouteObject[] = [
  { path: appRoutes.signUp(), element: <ExistingAccount /> },
  { path: appRoutes.signIn(), element: <ExistingAccount /> },
  { path: "/other", element: <ExistingAccount /> },
];

describe("ExistingAccount", () => {
  it("should show a login link on the sign-up page", () => {
    renderRoute({ routes, initialEntry: appRoutes.signUp() });

    expect(screen.getByRole("link", { name: "signUp.login" })).toHaveAttribute(
      "href",
      appRoutes.signIn(),
    );
  });

  it("should show a sign-up link on the sign-in page", () => {
    renderRoute({ routes, initialEntry: appRoutes.signIn() });

    expect(screen.getByRole("link", { name: "signIn.signUp" })).toHaveAttribute(
      "href",
      appRoutes.signUp(),
    );
  });

  it("should not render outside authentication pages", () => {
    renderRoute({ routes, initialEntry: "/other" });

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
