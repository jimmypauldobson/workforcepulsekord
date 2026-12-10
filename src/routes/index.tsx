import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/ops/dashboard";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Today | Kord Ops" },
      {
        name: "description",
        content:
          "Today’s workforce, active sites and yard requests for K Ord Paving & Groundworks.",
      },
      { property: "og:title", content: "Today | Kord Ops" },
      { property: "og:description", content: "Your workforce, sites and deliveries at a glance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});
