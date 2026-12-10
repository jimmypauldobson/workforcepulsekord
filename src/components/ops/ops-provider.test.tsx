import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OpsProvider } from "./ops-provider";
import { useOps } from "./ops-context";

vi.mock("@tanstack/react-router", () => ({
  useRouter: () => router,
}));
const router = { invalidate: vi.fn() };
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
    },
  },
}));

function WorkspaceConsumer() {
  const { snapshot, loading } = useOps();
  return <p>{loading ? "Loading" : snapshot.profile.full_name}</p>;
}

afterEach(cleanup);

describe("Workspace provider regression", () => {
  it("keeps the workspace available to consumers when the provider rerenders", async () => {
    const client = new QueryClient();
    const tree = () => (
      <QueryClientProvider client={client}>
        <OpsProvider><WorkspaceConsumer /></OpsProvider>
      </QueryClientProvider>
    );
    const view = render(tree());
    await waitFor(() => expect(screen.getByText("Kevin Ord")).toBeInTheDocument());
    view.rerender(tree());
    expect(screen.getByText("Kevin Ord")).toBeInTheDocument();
  });
});