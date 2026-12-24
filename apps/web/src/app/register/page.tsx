import { AccountPage } from "@/features/auth/account-page";
import { RegisterForm } from "@/features/auth/register-form";

export default function RegisterPage() {
  return (
    <AccountPage otherPage="/login" otherLabel="Log in instead">
      <RegisterForm />
    </AccountPage>
  );
}
