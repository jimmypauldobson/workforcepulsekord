import { createFileRoute } from "@tanstack/react-router";
import { PeoplePage } from "@/components/ops/management-pages";
export const Route = createFileRoute("/people")({
  head: () => ({
    meta: [
      { title: "People | Kord Ops" },
      { name: "description", content: "Manage the K Ord team, access and workforce accounts." },
      { property: "og:title", content: "People | Kord Ops" },
      {
        property: "og:description",
        content: "Manage the K Ord team, access and workforce accounts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PeoplePage,
});
