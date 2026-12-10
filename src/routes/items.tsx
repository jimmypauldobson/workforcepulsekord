import { createFileRoute } from "@tanstack/react-router";
import { ItemsPage } from "@/components/ops/management-pages";
export const Route = createFileRoute("/items")({
  head: () => ({
    meta: [
      { title: "Request items | Kord Ops" },
      { name: "description", content: "The K Ord tools, plant and materials catalogue." },
      { property: "og:title", content: "Request items | Kord Ops" },
      { property: "og:description", content: "The K Ord tools, plant and materials catalogue." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ItemsPage,
});
