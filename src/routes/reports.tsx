import { createFileRoute } from "@tanstack/react-router";
import { ReportsPage } from "@/components/ops/report-pages";
export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Requests report | Kord Ops" },
      {
        name: "description",
        content: "Site and yard delivery performance and turnaround reports.",
      },
      { property: "og:title", content: "Requests report | Kord Ops" },
      {
        property: "og:description",
        content: "Site and yard delivery performance and turnaround reports.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReportsPage,
});
