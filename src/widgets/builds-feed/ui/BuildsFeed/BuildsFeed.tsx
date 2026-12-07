import { getBuildsOnServer } from "@/entities/builds/api/get-builds.server";
import { BUILDS_PAGE_SIZE } from "@/entities/builds/constants/pagination";
import { mapBuildToCard } from "@/entities/builds/lib/map-build-to-card";
import { resolveBuildCovers } from "@/entities/builds/lib/resolve-build-covers";
import BuildCard from "@/entities/builds/ui/BuildCard/BuildCard";
import { getFileUrlOnServer } from "@/entities/files/api/get-file-url.server";
import { buildsFeedLabels } from "../../constants/buildsFeedLabels";
import BuildsFeedMore from "../BuildsFeedMore/BuildsFeedMore";
import styles from "./BuildsFeed.module.scss";

const FIRST_PAGE = 1;

const BuildsFeed = async () => {
  const firstPage = await getBuildsOnServer({
    page: FIRST_PAGE,
    limit: BUILDS_PAGE_SIZE,
  }).catch((error: unknown) => {
    console.error("Failed to load builds feed", error);
    return null;
  });

  if (!firstPage) {
    return (
      <p className={styles.state} role="alert">
        {buildsFeedLabels.loadError}
      </p>
    );
  }

  if (firstPage.data.length === 0) {
    return <p className={styles.state}>{buildsFeedLabels.empty}</p>;
  }

  const builds = await resolveBuildCovers(
    firstPage.data,
    getFileUrlOnServer,
  );

  return (
    <section className={styles.grid} aria-label={buildsFeedLabels.ariaLabel}>
      {builds.map((build) => (
        <BuildCard key={build.id} build={mapBuildToCard(build)} />
      ))}

      <BuildsFeedMore
        startPage={FIRST_PAGE + 1}
        hasNextPage={firstPage.meta.hasNextPage}
        renderedIds={firstPage.data.map((build) => build.id)}
      />
    </section>
  );
};

export default BuildsFeed;
