import { createFileRoute } from "@tanstack/react-router";
import { MyWeekPage } from "@/components/ops/worker-home";
export const Route = createFileRoute("/my-week")({
  head: () => ({
    meta: [
      { title: "My week | Kord Ops" },
      { name: "description", content: "Your weekly clocking records and working hours." },
      { property: "og:title", content: "My week | Kord Ops" },
      { property: "og:description", content: "Your weekly clocking records and working hours." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MyWeekPage,
});
