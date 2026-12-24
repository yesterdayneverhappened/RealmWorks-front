import type { Metadata } from "next";
import { getLabels } from "@/shared/i18n/get-locale.server";
import { authLabels, VerifyEmail } from "@/widgets/auth";

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = await getLabels(authLabels);
  return { ...meta.verify, robots: { index: false } };
}

interface VerifyEmailPageProps {
  searchParams: Promise<{ id?: string | string[] }>;
}

const VerifyEmailPage = async ({ searchParams }: VerifyEmailPageProps) => {
  const { id } = await searchParams;

  return <VerifyEmail verificationId={typeof id === "string" ? id : ""} />;
};

export default VerifyEmailPage;
