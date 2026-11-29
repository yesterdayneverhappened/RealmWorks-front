import { PageBackdrop } from "@/shared/ui/PageBackdrop";
import { BuildDetails } from "@/widgets/build-details";
import { Header } from "@/widgets/headers";

const BuildPage = () => {
  return (
    <PageBackdrop>
      <Header activeItem="explore" />
      <BuildDetails />
    </PageBackdrop>
  );
};

export default BuildPage;
