import Link from "next/link";
import { getLabels } from "@/shared/i18n/get-locale.server";
import { authLabels } from "../../constants/authLabels";
import AuthLayout from "../AuthLayout/AuthLayout";
import LoginForm from "../LoginForm/LoginForm";

const SignIn = async () => {
  const { login } = await getLabels(authLabels);

  return (
    <AuthLayout
      eyebrow={login.eyebrow}
      title={login.title}
      subtitle={login.subtitle}
      footer={
        <>
          {login.footerText} <Link href="/register">{login.footerLink}</Link>
        </>
      }
    >
      <LoginForm />
    </AuthLayout>
  );
};

export default SignIn;
