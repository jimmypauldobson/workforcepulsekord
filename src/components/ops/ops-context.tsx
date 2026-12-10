import { createContext, useContext } from "react";
import type { User } from "@supabase/supabase-js";
import type { Snapshot } from "@/lib/ops/types";

interface OpsContextValue {
  snapshot: Snapshot;
  user: User | null;
  loading: boolean;
  error: string | null;
  demo: boolean;
  day: string;
  setDay: (d: string) => void;
  range: [string, string];
  setRange: (r: [string, string]) => void;
  refresh: () => Promise<void>;
  act: (p: Record<string, unknown>) => Promise<boolean>;
}
export const OpsContext = createContext<OpsContextValue | null>(null);
export function useOps() {
  const context = useContext(OpsContext);
  if (!context) throw new Error("OpsProvider is required");
  return context;
}
