import type { Metadata } from "next";
import { getLabels } from "@/shared/i18n/get-locale.server";
import { authLabels, SignUp } from "@/widgets/auth";

export async function generateMetadata(): Promise<Metadata> {
  return (await getLabels(authLabels)).meta.register;
}

const RegisterPage = () => {
  return <SignUp />;
};

export default RegisterPage;
