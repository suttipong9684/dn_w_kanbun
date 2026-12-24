"use client";

import { login, type RouteRequest } from "@kanbun/contracts";
import { api } from "@/shared/api/client";
import { AccountForm, Field, UsernameField } from "./account-form";
import { useSignIn } from "./use-sign-in";

type Credentials = RouteRequest<typeof login>["body"];

export function LoginForm() {
  const logIn = useSignIn((body: Credentials) => api(login, { body }));

  return (
    <AccountForm
      action="Log in"
      pendingAction="Logging in"
      isPending={logIn.isPending}
      error={logIn.error}
      onSubmit={(fields) =>
        logIn.mutate({
          username: String(fields.get("username")),
          password: String(fields.get("password")),
        })
      }
    >
      <UsernameField />
      <Field name="password" label="Password" type="password" autoComplete="current-password" />
    </AccountForm>
  );
}
