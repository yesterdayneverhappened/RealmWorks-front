import type { Metadata } from "next";
import { getLabels } from "@/shared/i18n/get-locale.server";
import { PageBackdrop } from "@/shared/ui/PageBackdrop";
import { UploadBuild, uploadBuildLabels } from "@/widgets/upload-build";

export async function generateMetadata(): Promise<Metadata> {
  const labels = await getLabels(uploadBuildLabels);

  return { title: labels.metaTitle };
}

const UploadPage = () => {
  return (
    <PageBackdrop>
      <UploadBuild />
    </PageBackdrop>
  );
};

export default UploadPage;
