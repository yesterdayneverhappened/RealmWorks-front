import Link from "next/link";
import { getLabels } from "@/shared/i18n/get-locale.server";
import { authLabels } from "../../constants/authLabels";
import AuthLayout from "../AuthLayout/AuthLayout";
import RegisterForm from "../RegisterForm/RegisterForm";

const SignUp = async () => {
  const { register } = await getLabels(authLabels);

  return (
    <AuthLayout
      eyebrow={register.eyebrow}
      title={register.title}
      subtitle={register.subtitle}
      footer={
        <>
          {register.footerText} <Link href="/login">{register.footerLink}</Link>
        </>
      }
    >
      <RegisterForm />
    </AuthLayout>
  );
};

export default SignUp;
