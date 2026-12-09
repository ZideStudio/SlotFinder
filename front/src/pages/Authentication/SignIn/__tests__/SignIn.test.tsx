import { appRoutes } from "@Front/routing/appRoutes";
import {
  renderRoute,
  type RenderRouteOptions,
} from "@Front/utils/testsUtils/customRender/customRender";
import { getAuthStatus401 } from "@Mocks/handlers/authStatusHandlers";
import { postSignInError } from "@Mocks/handlers/authenticationHandlers";
import { server } from "@Mocks/server";
import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { authenticationRoutes } from "../../routes";

const renderRouteOptions: RenderRouteOptions = {
  routes: [authenticationRoutes],
  routesOptions: { initialEntries: [appRoutes.signIn()] },
};

describe("SignIn", () => {
  beforeEach(() => {
    server.use(getAuthStatus401);
  });

  afterEach(() => {
    server.resetHandlers();
  });

  it("should show validation errors when submitted empty", async () => {
    renderRoute(renderRouteOptions);

    await userEvent.click(
      screen.getByRole("button", { name: "signIn.submitButton" }),
    );

    await expect(
      screen.findByText("signIn.requiredIdentifier"),
    ).resolves.toBeVisible();
    await expect(
      screen.findByText("signIn.requiredPassword"),
    ).resolves.toBeVisible();
  });

  it("should show an error for invalid credentials", async () => {
    server.use(postSignInError("ERR_INVALID_IDENTIFIER_OR_PASSWORD", 401));
    renderRoute(renderRouteOptions);

    await userEvent.type(
      screen.getByRole("textbox", { name: /signIn.identifierLabel/u }),
      "person@example.com",
    );
    await userEvent.type(
      screen.getByLabelText(/signIn.passwordLabel/u),
      "incorrect-password",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "signIn.submitButton" }),
    );

    await expect(screen.findByRole("alert")).resolves.toHaveTextContent(
      "signIn.error.ERR_INVALID_IDENTIFIER_OR_PASSWORD",
    );
  });

  it("should show the server error message when sign-in fails unexpectedly", async () => {
    server.use(postSignInError("SERVER_ERROR", 500));
    renderRoute(renderRouteOptions);

    await userEvent.type(
      screen.getByRole("textbox", { name: /signIn.identifierLabel/u }),
      "person@example.com",
    );
    await userEvent.type(
      screen.getByLabelText(/signIn.passwordLabel/u),
      "correct-password",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "signIn.submitButton" }),
    );

    await expect(screen.findByRole("alert")).resolves.toHaveTextContent(
      "signIn.error.SERVER_ERROR",
    );
  });

  it("should link to the forgot-password route", () => {
    renderRoute(renderRouteOptions);

    expect(
      screen.getByRole("link", { name: "signIn.forgotPassword" }),
    ).toHaveAttribute("href", appRoutes.forgotPassword());
  });
});
