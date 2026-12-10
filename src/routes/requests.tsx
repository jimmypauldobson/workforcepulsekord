import { createFileRoute } from "@tanstack/react-router";
import { RequestsPage } from "@/components/ops/requests-page";
export const Route = createFileRoute("/requests")({
  head: () => ({
    meta: [
      { title: "Requests board | Kord Ops" },
      { name: "description", content: "Manage site deliveries, collections and yard requests." },
      { property: "og:title", content: "Requests board | Kord Ops" },
      {
        property: "og:description",
        content: "Manage site deliveries, collections and yard requests.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RequestsPage,
});
