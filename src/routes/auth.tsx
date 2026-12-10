import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/ops/auth-page";
export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in | Kord Ops" },
      { name: "description", content: "Secure username and PIN sign-in for K Ord workforce." },
      { property: "og:title", content: "Sign in | Kord Ops" },
      {
        property: "og:description",
        content: "Secure username and PIN sign-in for K Ord workforce.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});
