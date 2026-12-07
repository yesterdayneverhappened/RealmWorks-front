export type ProfileTabId = "my" | "liked" | "collections";

export const profileLabels = {
  editProfile: "Edit Profile",
  shareProfile: "Share Profile",
  logout: "Log out",
  tabsAriaLabel: "Profile builds",
  emptyLiked: "No liked builds yet",
  emptyMine: "You have not published a build yet.",
  emptyCollections: "No saved collections yet",
  tabs: [
    { id: "my" as const, label: "My Builds" },
    { id: "liked" as const, label: "Liked Builds" },
    { id: "collections" as const, label: "Saved Collections" },
  ],
};
