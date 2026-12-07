"use client";

import { useRouter } from "next/navigation";
import { type KeyboardEvent, useEffect, useState } from "react";
import { getMyBuilds } from "@/entities/builds/api/get-my-builds";
import { mockBuilds } from "@/entities/builds/constants/mockBuilds";
import { mapBuildToCard } from "@/entities/builds/lib/map-build-to-card";
import { resolveBuildCovers } from "@/entities/builds/lib/resolve-build-covers";
import type { BuildCardData } from "@/entities/builds/types/build-card";
import BuildCard from "@/entities/builds/ui/BuildCard/BuildCard";
import { getFileUrl } from "@/entities/files/api/get-file-url";
import { useAuth } from "@/entities/users/model/AuthProvider";
import type { UserProfile } from "@/entities/users/types/user";
import UserProfileHeader from "@/entities/users/ui/UserProfileHeader/UserProfileHeader";
import {
  type ProfileTabId,
  profileLabels,
} from "../../constants/profileLabels";
import styles from "./Profile.module.scss";

const likedBuilds = mockBuilds.filter((build) => build.isLiked);

const emptyByTab: Record<ProfileTabId, string | null> = {
  my: profileLabels.emptyMine,
  liked: profileLabels.emptyLiked,
  collections: profileLabels.emptyCollections,
};

const tabIds = profileLabels.tabs.map((tab) => tab.id);

function profileFromUser(user: {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
}): UserProfile {
  const avatarUrl =
    user.avatarUrl && /^https?:\/\//.test(user.avatarUrl) ? user.avatarUrl : null;

  return {
    id: user.id,
    name: user.name,
    avatarUrl,
    handle: user.email,
    bio: "",
    stats: [],
  };
}

const Profile = () => {
  const router = useRouter();
  const { user, status, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<ProfileTabId>("my");
  const [myBuilds, setMyBuilds] = useState<BuildCardData[]>([]);

  useEffect(() => {
    if (status === "anonymous") {
      router.replace("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (!user) {
      return;
    }

    let active = true;

    getMyBuilds()
      .then((page) => resolveBuildCovers(page.data, getFileUrl))
      .then((builds) => {
        if (!active) {
          return;
        }

        setMyBuilds(
          builds.map((build) =>
            mapBuildToCard({
              ...build,
              user: build.user ?? {
                id: user.id,
                name: user.name,
                avatarUrl: user.avatarUrl,
              },
            }),
          ),
        );
      })
      .catch(() => {
        if (active) {
          setMyBuilds([]);
        }
      });

    return () => {
      active = false;
    };
  }, [user]);

  const buildsByTab: Record<ProfileTabId, BuildCardData[]> = {
    my: myBuilds,
    liked: likedBuilds,
    collections: [],
  };
  const builds = buildsByTab[activeTab];
  const emptyMessage = emptyByTab[activeTab];

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const handleTabsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = tabIds.indexOf(activeTab);
    const lastIndex = tabIds.length - 1;
    let nextIndex = currentIndex;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = currentIndex === lastIndex ? 0 : currentIndex + 1;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = currentIndex === 0 ? lastIndex : currentIndex - 1;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = lastIndex;
    } else {
      return;
    }

    event.preventDefault();
    const nextTab = tabIds[nextIndex];

    if (!nextTab) {
      return;
    }

    setActiveTab(nextTab);
    document.getElementById(`profile-tab-${nextTab}`)?.focus();
  };

  if (!user) {
    return null;
  }

  return (
    <main className={styles.page}>
      <UserProfileHeader
        user={profileFromUser(user)}
        actions={
          <>
            <button className={styles.editButton} type="button">
              {profileLabels.editProfile}
            </button>
            <button
              className={styles.editButton}
              type="button"
              onClick={() => void handleLogout()}
            >
              {profileLabels.logout}
            </button>
          </>
        }
      />

      <div
        className={styles.tabs}
        role="tablist"
        aria-label={profileLabels.tabsAriaLabel}
        onKeyDown={handleTabsKeyDown}
      >
        {profileLabels.tabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`profile-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`profile-panel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              className={`${styles.tab} ${isActive ? styles.tabActive : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <section
        className={styles.panel}
        role="tabpanel"
        id={`profile-panel-${activeTab}`}
        aria-labelledby={`profile-tab-${activeTab}`}
      >
        {builds.length > 0 ? (
          <div className={styles.buildsGrid}>
            {builds.map((build) => (
              <BuildCard key={build.id} build={build} />
            ))}
          </div>
        ) : (
          <p className={styles.empty}>{emptyMessage}</p>
        )}
      </section>
    </main>
  );
};

export default Profile;
