import type { Metadata } from "next";
import { VerifyEmail } from "@/widgets/auth";

export const metadata: Metadata = {
  title: "Confirm your email | RealmWorks",
  description: "Arrange the blocks from your email to confirm your address.",
  robots: { index: false },
};

interface VerifyEmailPageProps {
  searchParams: Promise<{ id?: string | string[] }>;
}

const VerifyEmailPage = async ({ searchParams }: VerifyEmailPageProps) => {
  const { id } = await searchParams;

  return <VerifyEmail verificationId={typeof id === "string" ? id : ""} />;
};

export default VerifyEmailPage;
