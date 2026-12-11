import { getBuildOnServer } from "@/entities/builds/api/get-build.server";
import { PageBackdrop } from "@/shared/ui/PageBackdrop";
import { BuildDetailsMissing } from "@/widgets/build-details";
import { SchematicWorkbench } from "@/widgets/schematic-viewer";

interface PageProps {
  params: Promise<{ id: string }>;
}

const BuildViewerPage = async ({ params }: PageProps) => {
  const { id } = await params;
  const build = await getBuildOnServer(id).catch(() => undefined);

  if (!build) {
    return (
      <PageBackdrop>
        <BuildDetailsMissing reason={build === null ? "missing" : "error"} />
      </PageBackdrop>
    );
  }

  return (
    <SchematicWorkbench
      buildId={build.id}
      title={build.title}
      version={build.version ?? null}
      hasSchematic={Boolean(build.schematicUrl)}
    />
  );
};

export default BuildViewerPage;
