import type { Metadata } from "next";
import { SignIn } from "@/widgets/auth";

export const metadata: Metadata = {
  title: "Sign in | RealmWorks",
  description: "Sign in to publish builds and download schematics.",
};

const LoginPage = () => {
  return <SignIn />;
};

export default LoginPage;
