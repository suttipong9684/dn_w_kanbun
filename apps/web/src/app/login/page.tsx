import { AccountPage } from "@/features/auth/account-page";
import { LoginForm } from "@/features/auth/login-form";

export default function LoginPage() {
  return (
    <AccountPage otherPage="/register" otherLabel="Create an account">
      <LoginForm />
    </AccountPage>
  );
}
