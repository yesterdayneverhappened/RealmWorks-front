import Link from "next/link";
import { authLabels } from "../../constants/authLabels";
import AuthLayout from "../AuthLayout/AuthLayout";
import RegisterForm from "../RegisterForm/RegisterForm";

const SignUp = () => {
  return (
    <AuthLayout
      eyebrow={authLabels.register.eyebrow}
      title={authLabels.register.title}
      subtitle={authLabels.register.subtitle}
      footer={
        <>
          {authLabels.register.footerText}{" "}
          <Link href="/login">{authLabels.register.footerLink}</Link>
        </>
      }
    >
      <RegisterForm />
    </AuthLayout>
  );
};

export default SignUp;
