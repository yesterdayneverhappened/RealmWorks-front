import { getBuildOnServer } from "@/entities/builds/api/get-build.server";
import { getBuildsOnServer } from "@/entities/builds/api/get-builds.server";
import { getCommentsOnServer } from "@/entities/builds/api/get-comments.server";
import { mapBuildToCard } from "@/entities/builds/lib/map-build-to-card";
import { resolveBuildCovers } from "@/entities/builds/lib/resolve-build-covers";
import {
  displayUrl,
  resolveStorageUrls,
} from "@/entities/builds/lib/resolve-storage-urls";
import type { BuildCardData } from "@/entities/builds/types/build-card";
import { getFileUrlOnServer } from "@/entities/files/api/get-file-url.server";
import { avatarToneFor } from "@/entities/users/lib/avatar-tone";
import { PageBackdrop } from "@/shared/ui/PageBackdrop";
import {
  BuildDetails,
  BuildDetailsMissing,
} from "@/widgets/build-details";
import {
  type CommentView,
  mapCommentToView,
} from "@/widgets/build-details/lib/map-comment";

interface PageProps {
  params: Promise<{ id: string }>;
}

function avatarUrl(value: string | null | undefined): string | null {
  if (!value || !/^https?:\/\//.test(value)) {
    return null;
  }

  return value;
}

async function loadRelated(
  buildId: string,
  categoryId: string | null,
): Promise<{ related: BuildCardData[] }> {
  if (!categoryId) {
    return { related: [] };
  }

  try {
    const feed = await getBuildsOnServer({ categoryId, limit: 8 });
    const others = feed.data.filter((item) => item.id !== buildId).slice(0, 4);
    const withCovers = await resolveBuildCovers(others, getFileUrlOnServer);

    return { related: withCovers.map(mapBuildToCard) };
  } catch {
    return { related: [] };
  }
}

async function loadComments(buildId: string, fallbackTotal: number) {
  try {
    const page = await getCommentsOnServer(buildId);

    return {
      comments: page.data.map(mapCommentToView),
      commentsTotal: page.meta.total,
      hasMoreComments: page.meta.hasNextPage,
      commentsLoadFailed: false,
    };
  } catch {
    return {
      comments: [] as CommentView[],
      commentsTotal: fallbackTotal,
      hasMoreComments: false,
      commentsLoadFailed: true,
    };
  }
}

const BuildPage = async ({ params }: PageProps) => {
  const { id } = await params;

  let build: Awaited<ReturnType<typeof getBuildOnServer>>;

  try {
    build = await getBuildOnServer(id);
  } catch {
    return (
      <PageBackdrop>
        <BuildDetailsMissing reason="error" />
      </PageBackdrop>
    );
  }

  if (!build) {
    return (
      <PageBackdrop>
        <BuildDetailsMissing reason="missing" />
      </PageBackdrop>
    );
  }

  const [photoUrls, relatedResult, commentsResult] = await Promise.all([
    resolveStorageUrls(build.photos, getFileUrlOnServer),
    loadRelated(build.id, build.categoryId),
    loadComments(build.id, build._count.comments),
  ]);
  const photos = build.photos.flatMap((photo) => {
    const url = displayUrl(photo, photoUrls);

    return url ? [url] : [];
  });
  const { related } = relatedResult;
  const { comments, commentsTotal, hasMoreComments, commentsLoadFailed } =
    commentsResult;

  return (
    <PageBackdrop>
      <BuildDetails
        build={{
          id: build.id,
          title: build.title,
          description: build.description,
          category: build.category?.name ?? null,
          version: build.version ?? null,
          tags: build.tags.map(({ tag }) => tag.name),
          author: {
            name: build.user.name,
            avatarUrl: avatarUrl(build.user.avatarUrl),
            avatarTone: avatarToneFor(build.user.id),
          },
          publishedAt: build.publishedAt ?? build.createdAt,
          photos,
          schematicKey: build.schematicUrl,
          likes: build._count.likes,
          downloads: build.downloads,
        }}
        comments={comments}
        commentsTotal={commentsTotal}
        hasMoreComments={hasMoreComments}
        commentsLoadFailed={commentsLoadFailed}
        related={related}
      />
    </PageBackdrop>
  );
};

export default BuildPage;
