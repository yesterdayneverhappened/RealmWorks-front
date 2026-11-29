import { PageBackdrop } from "@/shared/ui/PageBackdrop";
import { Header } from "@/widgets/headers";
import { UploadBuild } from "@/widgets/upload-build";

const UploadPage = () => {
  return (
    <PageBackdrop>
      <Header />
      <UploadBuild />
    </PageBackdrop>
  );
};

export default UploadPage;
