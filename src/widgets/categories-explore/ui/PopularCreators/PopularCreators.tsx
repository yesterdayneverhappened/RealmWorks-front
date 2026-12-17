import Link from "next/link";
import { getFileUrlOnServer } from "@/entities/files/api/get-file-url.server";
import { getPopularUsersOnServer } from "@/entities/users/api/get-popular-users.server";
import { avatarToneFor } from "@/entities/users/lib/avatar-tone";
import UserAvatar from "@/entities/users/ui/UserAvatar/UserAvatar";
import { formatCount } from "@/shared/lib/format-count";
import { categoriesExploreLabels } from "../../constants/categoriesExploreLabels";
import styles from "./PopularCreators.module.scss";

const labels = categoriesExploreLabels.creators;

async function resolveAvatar(key: string | null): Promise<string | null> {
  if (!key) {
    return null;
  }

  if (/^https?:\/\//.test(key)) {
    return key;
  }

  return getFileUrlOnServer(key).catch(() => null);
}

const PopularCreators = async () => {
  const creators = await getPopularUsersOnServer(4).catch((error: unknown) => {
    console.error("Failed to load popular creators", error);
    return [];
  });

  if (creators.length === 0) {
    return null;
  }

  const avatars = await Promise.all(
    creators.map((creator) => resolveAvatar(creator.avatarUrl)),
  );

  return (
    <section className={styles.section} aria-label={labels.ariaLabel}>
      <div className={styles.heading}>
        <h2 className={styles.title}>{labels.title}</h2>
        <p className={styles.description}>{labels.description}</p>
      </div>

      <ol className={styles.list}>
        {creators.map((creator, index) => {
          const stats = [
            { id: "builds", label: labels.stats.builds, value: creator.buildsCount },
            { id: "likes", label: labels.stats.likes, value: creator.likesCount },
            {
              id: "downloads",
              label: labels.stats.downloads,
              value: creator.downloadsCount,
            },
          ];

          return (
            <li key={creator.id} className={styles.card}>
              <span className={styles.rank}>#{index + 1}</span>

              <div className={styles.identity}>
                <UserAvatar
                  name={creator.name}
                  avatarUrl={avatars[index]}
                  tone={avatarToneFor(creator.id)}
                  size="lg"
                  border="soft"
                />
                <div className={styles.info}>
                  <span className={styles.name}>{creator.name}</span>
                  {creator.topCategory ? (
                    <Link
                      href={`/categories/${creator.topCategory.slug}`}
                      className={styles.category}
                    >
                      {labels.topCategory(creator.topCategory.name)}
                    </Link>
                  ) : (
                    <span className={styles.categoryMuted}>{labels.noCategory}</span>
                  )}
                </div>
              </div>

              <dl className={styles.stats}>
                {stats.map((stat) => (
                  <div key={stat.id} className={styles.stat}>
                    <dt className={styles.statLabel}>{stat.label}</dt>
                    <dd className={styles.statValue}>{formatCount(stat.value)}</dd>
                  </div>
                ))}
              </dl>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default PopularCreators;
