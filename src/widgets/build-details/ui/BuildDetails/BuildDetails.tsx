import { formatBuildDate } from "@/entities/builds/lib/format-build-date";
import type { BuildCardData } from "@/entities/builds/types/build-card";
import BuildMiniCard from "@/entities/builds/ui/BuildMiniCard/BuildMiniCard";
import type { UserAvatarTone } from "@/entities/users/types/user";
import UserInline from "@/entities/users/ui/UserInline/UserInline";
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

const CubeIcon = () => (
  <svg
    width="40"
    height="40"
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M7.5 16.5v-6m0 0L1.75 6.667M7.5 10.5l8.787-5.272M16.5 10.5a1.5 1.5 0 0 1-.728 1.286l-7.5 4.5a1.5 1.5 0 0 1-1.604-.037l-4.5-3a1.5 1.5 0 0 1-.668-1.249V7.5a1.5 1.5 0 0 1 .728-1.286l7.5-4.5a1.5 1.5 0 0 1 1.604.037l4.5 3A1.5 1.5 0 0 1 16.5 6v4.5Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export function BuildDetailsMissing({
  reason,
}: {
  reason: "missing" | "error";
}) {
  const message =
    reason === "missing"
      ? buildDetailsLabels.missing
      : buildDetailsLabels.loadError;

  return (
    <main className={styles.page}>
      <p className={styles.missing} role="alert">
        {message}
      </p>
    </main>
  );
}

const BuildDetails = ({
  build,
  comments,
  commentsTotal,
  hasMoreComments,
  commentsLoadFailed,
  related,
}: BuildDetailsProps) => {
  const publishedLabel = `${buildDetailsLabels.publishedPrefix} ${formatBuildDate(build.publishedAt)}`;

  return (
    <main className={styles.page}>
      <BuildGallery
        key={build.id}
        title={build.title}
        photos={build.photos}
      />

      <section className={styles.schematicCard}>
        <span className={styles.schematicIcon}>
          <CubeIcon />
        </span>
        <h2 className={styles.schematicTitle}>
          {buildDetailsLabels.schematic.title}
        </h2>
        <span className={styles.schematicStatus}>
          {buildDetailsLabels.schematic.status}
        </span>
        <p className={styles.schematicDescription}>
          {buildDetailsLabels.schematic.description}
        </p>
      </section>

      <div className={styles.twoColumn}>
        <div className={styles.mainColumn}>
          <section className={`${styles.card} ${styles.authorCard}`}>
            {build.category || build.version ? (
              <div className={styles.badges}>
                {build.category ? (
                  <span className={styles.category}>{build.category}</span>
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
                {buildDetailsLabels.followCreator}
              </button>
            </div>
          </section>

          <section className={`${styles.card} ${styles.aboutCard}`}>
            <h2 className={styles.sectionTitle}>
              {buildDetailsLabels.aboutTitle}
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
            {buildDetailsLabels.relatedTitle}
          </h2>
          <div className={styles.relatedGrid}>
            {related.map((item) => (
              <BuildMiniCard
                key={item.id}
                build={item}
                authorPrefix={buildDetailsLabels.relatedAuthorPrefix}
              />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
};

export default BuildDetails;
