import type { Metadata } from "next";
import { SignUp } from "@/widgets/auth";

export const metadata: Metadata = {
  title: "Create account | RealmWorks",
  description: "Create a RealmWorks account and share your first build.",
};

const RegisterPage = () => {
  return <SignUp />;
};

export default RegisterPage;
