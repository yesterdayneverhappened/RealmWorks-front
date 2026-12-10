import { PageBackdrop } from "@/shared/ui/PageBackdrop";
import BuildDetailsSkeleton from "@/widgets/build-details/ui/BuildDetailsSkeleton/BuildDetailsSkeleton";

const Loading = () => {
  return (
    <PageBackdrop>
      <BuildDetailsSkeleton />
    </PageBackdrop>
  );
};

export default Loading;
