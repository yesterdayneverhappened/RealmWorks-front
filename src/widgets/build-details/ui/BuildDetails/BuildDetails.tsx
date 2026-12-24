import { formatBuildDate } from "@/entities/builds/lib/format-build-date";
import type { BuildCardData } from "@/entities/builds/types/build-card";
import BuildMiniCard from "@/entities/builds/ui/BuildMiniCard/BuildMiniCard";
import { categoryName } from "@/entities/categories/constants/categoryLabels";
import type { UserAvatarTone } from "@/entities/users/types/user";
import UserInline from "@/entities/users/ui/UserInline/UserInline";
import { getLabels, getLocale } from "@/shared/i18n/get-locale.server";
import { SchematicPreview } from "@/widgets/schematic-viewer";
import { buildDetailsLabels } from "../../constants/buildDetailsLabels";
import type { CommentView } from "../../lib/map-comment";
import BuildActions from "../BuildActions/BuildActions";
import BuildComments from "../BuildComments/BuildComments";
import BuildGallery from "../BuildGallery/BuildGallery";
import styles from "./BuildDetails.module.scss";

export interface BuildDetailsData {
  id: string;
  title: string;
  description: string;
  category: string | null;
  version: string | null;
  tags: string[];
  author: {
    name: string;
    avatarUrl: string | null;
    avatarTone: UserAvatarTone;
  };
  publishedAt: string;
  photos: string[];
  schematicKey: string | null;
  likes: number;
  downloads: number;
}

interface BuildDetailsProps {
  build: BuildDetailsData;
  comments: CommentView[];
  commentsTotal: number;
  hasMoreComments: boolean;
  commentsLoadFailed: boolean;
  related: BuildCardData[];
}

export async function BuildDetailsMissing({
  reason,
}: {
  reason: "missing" | "error";
}) {
  const labels = await getLabels(buildDetailsLabels);
  const message =
    reason === "missing"
      ? labels.missing
      : labels.loadError;

  return (
    <main className={styles.page}>
      <p className={styles.missing} role="alert">
        {message}
      </p>
    </main>
  );
}

const BuildDetails = async ({
  build,
  comments,
  commentsTotal,
  hasMoreComments,
  commentsLoadFailed,
  related,
}: BuildDetailsProps) => {
  const locale = await getLocale();
  const labels = buildDetailsLabels[locale];
  const publishedLabel = `${labels.publishedPrefix} ${formatBuildDate(build.publishedAt, locale)}`;

  return (
    <main className={styles.page}>
      <BuildGallery
        key={build.id}
        title={build.title}
        photos={build.photos}
      />

      <SchematicPreview
        key={`schematic-${build.id}`}
        buildId={build.id}
        hasSchematic={Boolean(build.schematicKey)}
      />

      <div className={styles.twoColumn}>
        <div className={styles.mainColumn}>
          <section className={`${styles.card} ${styles.authorCard}`}>
            {build.category || build.version ? (
              <div className={styles.badges}>
                {build.category ? (
                  <span className={styles.category}>
                    {categoryName(undefined, build.category, locale)}
                  </span>
                ) : null}
                {build.version ? (
                  <span className={styles.version}>{build.version}</span>
                ) : null}
              </div>
            ) : null}
            <h1 className={styles.title}>{build.title}</h1>

            <div className={styles.authorRow}>
              <UserInline
                name={build.author.name}
                avatarUrl={build.author.avatarUrl}
                tone={build.author.avatarTone}
                meta={publishedLabel}
                size="md"
              />

              <button className={styles.followButton} type="button">
                {labels.followCreator}
              </button>
            </div>
          </section>

          <section className={`${styles.card} ${styles.aboutCard}`}>
            <h2 className={styles.sectionTitle}>
              {labels.aboutTitle}
            </h2>
            <p className={styles.description}>{build.description}</p>
            {build.tags.length > 0 ? (
              <div className={styles.tags}>
                {build.tags.map((tag) => (
                  <span key={tag} className={styles.tag}>
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}
          </section>

          <BuildComments
            key={build.id}
            buildId={build.id}
            comments={comments}
            commentsTotal={commentsTotal}
            hasMoreComments={hasMoreComments}
            loadFailed={commentsLoadFailed}
          />
        </div>

        <BuildActions
          key={build.id}
          buildId={build.id}
          likes={build.likes}
          downloads={build.downloads}
          schematicKey={build.schematicKey}
        />
      </div>

      {related.length > 0 ? (
        <section className={styles.relatedSection}>
          <h2 className={styles.relatedTitle}>
            {labels.relatedTitle}
          </h2>
          <div className={styles.relatedGrid}>
            {related.map((item) => (
              <BuildMiniCard
                key={item.id}
                build={item}
                authorPrefix={labels.relatedAuthorPrefix}
              />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
};

export default BuildDetails;
