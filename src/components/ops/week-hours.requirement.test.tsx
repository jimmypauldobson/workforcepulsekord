import { describe, it, expect, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { WeekEntries } from "./worker-home";
import { demoSnapshot } from "@/lib/ops/demo";
let snapshot = demoSnapshot();
vi.mock("./ops-context", () => ({ useOps: () => ({ snapshot }) }));
function setup(hours: number) {
  cleanup();
  snapshot = demoSnapshot();
  snapshot.profile.id = "p0";
  const entry = snapshot.entries[0];
  if (!entry) throw new Error("Missing entry");
  snapshot.entries = [
    {
      ...entry,
      clock_in_at: "2026-11-27T07:30:00Z",
      clock_out_at: new Date(Date.parse("2026-11-27T07:30:00Z") + hours * 3600000).toISOString(),
    },
  ];
  render(<WeekEntries />);
}
describe("A 30-minute unpaid break is deducted only over six worked hours", () => {
  it("A worker with exactly six hours has no unpaid break deducted", () => {
    setup(6);
    expect(screen.getByText("6h 0m net")).toBeInTheDocument();
    expect(screen.getByText("Gross 6h 0m · Break 0 min")).toBeInTheDocument();
  });
  it("A worker with seven hours has 30 minutes deducted", () => {
    setup(7);
    expect(screen.getByText("6h 30m net")).toBeInTheDocument();
    expect(screen.getByText("Gross 7h 0m · Break 30 min")).toBeInTheDocument();
  });
});
