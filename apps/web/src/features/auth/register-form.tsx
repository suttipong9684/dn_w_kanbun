"use client";

import { register, type RouteRequest } from "@kanbun/contracts";
import { api } from "@/shared/api/client";
import { AccountForm, Field, UsernameField } from "./account-form";
import { useSignIn } from "./use-sign-in";

type NewAccount = RouteRequest<typeof register>["body"];

export function RegisterForm() {
  const createAccount = useSignIn((body: NewAccount) => api(register, { body }));

  return (
    <AccountForm
      action="Create account"
      pendingAction="Creating account"
      isPending={createAccount.isPending}
      error={createAccount.error}
      onSubmit={(fields) =>
        createAccount.mutate({
          username: String(fields.get("username")),
          password: String(fields.get("password")),
          inviteCode: String(fields.get("inviteCode")),
        })
      }
    >
      <UsernameField hint="3 to 30 letters a-z, digits, _ or -" minLength={3} maxLength={30} />
      <Field
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        hint="At least 10 characters"
        minLength={10}
        maxLength={200}
      />
      <Field name="inviteCode" label="Invite code" autoComplete="off" />
    </AccountForm>
  );
}
