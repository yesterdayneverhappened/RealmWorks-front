import type { Metadata } from "next";
import { getLabels } from "@/shared/i18n/get-locale.server";
import { authLabels, SignIn } from "@/widgets/auth";

export async function generateMetadata(): Promise<Metadata> {
  return (await getLabels(authLabels)).meta.login;
}

const LoginPage = () => {
  return <SignIn />;
};

export default LoginPage;
