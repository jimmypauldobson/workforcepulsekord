import { createFileRoute } from "@tanstack/react-router";
import { SitesPage } from "@/components/ops/management-pages";
export const Route = createFileRoute("/sites")({
  head: () => ({
    meta: [
      { title: "Sites & yard | Kord Ops" },
      {
        name: "description",
        content: "Manage K Ord site locations, clocking radii and start times.",
      },
      { property: "og:title", content: "Sites & yard | Kord Ops" },
      {
        property: "og:description",
        content: "Manage K Ord site locations, clocking radii and start times.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SitesPage,
});
