import {
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { User } from "@supabase/supabase-js";
import type { Json } from "@/integrations/supabase/types";
import type { Snapshot } from "@/lib/ops/types";
import { demoSnapshot } from "@/lib/ops/demo";
import { Modal } from "./shared";
import { Button } from "@/components/ui/button";
import { londonDay, monday, shiftDay } from "@/lib/ops/utils";
import { OpsContext } from "./ops-context";
export function OpsProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<Snapshot>(demoSnapshot);
  const [day, setDay] = useState("2026-11-27");
  const [range, setRange] = useState<[string, string]>(["2026-11-23", "2026-11-29"]);
  const router = useRouter();
  const queryClient = useQueryClient();
  const userRef = useRef<User | null>(null);
  const roleRef = useRef(snapshot.role);
  const clockBase = useRef({ server: 0, mono: 0 });
  const refresh = useCallback(async () => {
    if (!userRef.current) return;
    const { data, error: err } = await supabase.rpc("ops_snapshot", {
      from_date: range[0],
      to_date: range[1],
    });
    if (err) {
      setError(err.message);
      return;
    }
    const next = data as unknown as Snapshot;
    if (["ganger", "admin"].includes(next.role)) {
      const directory = await supabase.rpc("ops_gang_people");
      if (directory.data) {
        const available = directory.data as unknown as { id: string; clocked_in: boolean }[];
        next.people = next.people.map((person) => ({
          ...person,
          clocked_in: available.find((p) => p.id === person.id)?.clocked_in ?? false,
        }));
      }
    }
    clockBase.current = { server: Date.parse(next.server_now), mono: performance.now() };
    setSnapshot(next);
    roleRef.current = next.role;
    setError(null);
  }, [range]);
  useEffect(() => {
    let alive = true;
    supabase.auth.getUser().then(({ data }) => {
      if (alive) {
        userRef.current = data.user;
        setUser(data.user);
        setLoading(false);
        if (data.user) {
          const today = londonDay(new Date());
          setDay(today);
          setRange([monday(today), shiftDay(monday(today), 6)]);
        }
      }
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) return;
      userRef.current = session?.user ?? null;
      setUser(session?.user ?? null);
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
      else {
        setSnapshot(demoSnapshot());
        setError(null);
      }
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, [router, queryClient]);
  useEffect(() => {
    if (user) void refresh();
  }, [user, refresh]);
  useEffect(() => {
    if (!user) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const invalidate = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        void refresh();
      }, 150);
    };
    const channel = supabase.channel(`ops-${user.id}-${Math.random().toString(36).slice(2)}`);
    for (const table of ["time_entries", "requests", "yard_activities", "profiles"]) {
      for (const event of ["INSERT", "UPDATE"] as const) {
        channel.on("postgres_changes", { event, schema: "public", table }, (payload) => {
          invalidate();
          if (
            table === "requests" &&
            event === "INSERT" &&
            ["yard", "admin"].includes(roleRef.current)
          ) {
            toast.info("New site request received");
            try {
              const audio = new AudioContext();
              const osc = audio.createOscillator();
              const gain = audio.createGain();
              osc.connect(gain);
              gain.connect(audio.destination);
              gain.gain.value = 0.06;
              osc.frequency.value = 660;
              osc.start();
              osc.stop(audio.currentTime + 0.15);
              osc.onended = () => {
                void audio.close();
              };
            } catch {
              /* Sound is subject to browser interaction permissions. */
            }
          }
        });
      }
    }
    channel.subscribe((status) => {
      if (status === "SUBSCRIBED") invalidate();
    });
    return () => {
      if (timer) clearTimeout(timer);
      void supabase.removeChannel(channel);
    };
  }, [user, refresh]);
  useEffect(() => {
    if (!user) return;
    const timer = setInterval(() => {
      if (clockBase.current.server)
        setSnapshot((current) => ({
          ...current,
          server_now: new Date(
            clockBase.current.server + performance.now() - clockBase.current.mono,
          ).toISOString(),
        }));
    }, 30000);
    return () => clearInterval(timer);
  }, [user]);
  const act = useCallback(
    async (p: Record<string, unknown>) => {
      if (!userRef.current) {
        toast.info("Sign in to make changes to your workspace");
        return false;
      }
      const { error: err } = await supabase.rpc("ops_action", { p: p as Json });
      if (err) {
        toast.error(err.message);
        return false;
      }
      await refresh();
      return true;
    },
    [refresh],
  );
  return (
    <OpsContext.Provider
      value={{
        snapshot,
        user,
        loading,
        error,
        demo: !user,
        day,
        setDay,
        range,
        setRange,
        refresh,
        act,
      }}
    >
      {children}
      {user &&
        snapshot.profile.id === user.id &&
        !snapshot.profile.acknowledged_location_notice_at && (
          <Modal
            open
            onClose={() => {}}
            title="Location privacy"
            description="Kord Ops records your location only at the moment you clock in or out, to confirm which site you're at. It does not track you at any other time."
          >
            <Button size="touch" className="w-full" onClick={() => void act({ action: "notice" })}>
              OK
            </Button>
          </Modal>
        )}
    </OpsContext.Provider>
  );
}
