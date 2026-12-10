import { createFileRoute } from "@tanstack/react-router";
import { HoursPage } from "@/components/ops/report-pages";
export const Route = createFileRoute("/hours")({
  head: () => ({
    meta: [
      { title: "Weekly hours | Kord Ops" },
      { name: "description", content: "Weekly workforce hours, corrections and CSV exports." },
      { property: "og:title", content: "Weekly hours | Kord Ops" },
      {
        property: "og:description",
        content: "Weekly workforce hours, corrections and CSV exports.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HoursPage,
});
