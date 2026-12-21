import Link from "next/link";
import { authLabels } from "../../constants/authLabels";
import AuthLayout from "../AuthLayout/AuthLayout";
import LoginForm from "../LoginForm/LoginForm";

const SignIn = () => {
  return (
    <AuthLayout
      eyebrow={authLabels.login.eyebrow}
      title={authLabels.login.title}
      subtitle={authLabels.login.subtitle}
      footer={
        <>
          {authLabels.login.footerText}{" "}
          <Link href="/register">{authLabels.login.footerLink}</Link>
        </>
      }
    >
      <LoginForm />
    </AuthLayout>
  );
};

export default SignIn;
