import { createFileRoute } from "@tanstack/react-router";
import { WorkerHome } from "@/components/ops/worker-home";
export const Route = createFileRoute("/home")({
  head: () => ({
    meta: [
      { title: "Clock in & out | Kord Ops" },
      { name: "description", content: "Clock in, switch sites and manage your working day." },
      { property: "og:title", content: "Clock in & out | Kord Ops" },
      {
        property: "og:description",
        content: "Clock in, switch sites and manage your working day.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WorkerHome,
});
