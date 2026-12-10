import { useState, useEffect, type FormEvent } from "react";
import {
  Clock3,
  MapPin,
  LogIn,
  LogOut,
  ArrowLeftRight,
  Users,
  LoaderCircle,
  Check,
  Warehouse,
  Package,
  Truck,
  Wrench,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOps } from "./ops-context";
import { OpsShell } from "./ops-shell";
import { PageHeading, Modal, Field, Submit, Pill } from "./shared";
import {
  clockTime,
  prettyDate,
  londonDay,
  minutesBetween,
  duration,
  distance,
  initials,
  dayHours,
} from "@/lib/ops/utils";
import { EntryDetails } from "./entry-details";
import type { Entry } from "@/lib/ops/types";
interface Capture {
  lat?: number;
  lng?: number;
  accuracy?: number;
}
export async function captureLocation(): Promise<Capture> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({});
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        }),
      () => resolve({}),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  });
}
const activities = [
  { name: "Moving stock", icon: Package },
  { name: "Yard clean", icon: Sparkles },
  { name: "Loading / unloading", icon: Truck },
  { name: "Plant maintenance", icon: Wrench },
  { name: "Other", icon: Warehouse },
];
export function WorkerHome() {
  const { snapshot, act, user, demo } = useOps();
  const [picker, setPicker] = useState(false);
  const [busy, setBusy] = useState(false);
  const [capture, setCapture] = useState<Capture>({});
  const [location, setLocation] = useState("");
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState("clock_in");
  const [selected, setSelected] = useState<string[]>([]);
  const [tick, setTick] = useState(0);
  const current = snapshot.entries.find(
    (e) => e.user_id === snapshot.profile.id && !e.clock_out_at && !e.voided,
  );
  useEffect(() => {
    const timer = setInterval(() => setTick((v) => v + 1), 60000);
    return () => clearInterval(timer);
  }, []);
  const ordered = snapshot.locations
    .filter((l) => l.active && l.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) =>
      capture.lat !== undefined && capture.lng !== undefined
        ? distance(capture.lat, capture.lng, a) - distance(capture.lat, capture.lng, b)
        : a.name.localeCompare(b.name),
    );
  async function start(next: string) {
    setBusy(true);
    setMode(next);
    const position = await captureLocation();
    setCapture(position);
    if (next === "clock_out") {
      await act({ action: "clock_out", ...position });
      setBusy(false);
      return;
    }
    const sorted = snapshot.locations
      .filter((l) => l.active)
      .sort((a, b) =>
        position.lat !== undefined && position.lng !== undefined
          ? distance(position.lat, position.lng, a) - distance(position.lat, position.lng, b)
          : a.name.localeCompare(b.name),
      );
    setLocation(
      snapshot.role === "yard"
        ? (snapshot.locations.find((l) => l.type === "yard")?.id ?? "")
        : (sorted[0]?.id ?? ""),
    );
    setSelected([]);
    setPicker(true);
    setBusy(false);
  }
  const gang = snapshot.people.filter(
    (p) =>
      p.active &&
      ["site", "ganger"].includes(p.role) &&
      (mode === "gang_out"
        ? snapshot.entries.some(
            (e) =>
              e.user_id === p.id &&
              e.created_by === snapshot.profile.id &&
              !e.clock_out_at &&
              londonDay(e.clock_in_at) === londonDay(snapshot.server_now),
          )
        : !p.clocked_in &&
          !snapshot.entries.some((e) => e.user_id === p.id && !e.clock_out_at && !e.voided)),
  );
  async function confirm(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const ok = await act({
      action: mode,
      location_id: location,
      ...capture,
      ...(mode.startsWith("gang") ? { user_ids: selected } : {}),
    });
    setBusy(false);
    if (ok) setPicker(false);
  }
  const running = snapshot.activities.find((a) => a.user_id === snapshot.profile.id && !a.ended_at);
  const delivering = snapshot.requests.some(
    (r) => r.accepted_by === snapshot.profile.id && r.status === "on_the_way",
  );
  return (
    <OpsShell title="Home">
      <div className="mx-auto max-w-2xl">
        <PageHeading
          title={`Morning, ${snapshot.profile.full_name.split(" ")[0] ?? "team"}`}
          subtitle={prettyDate(londonDay(snapshot.server_now))}
        />
        {current ? (
          <>
            <div className="mb-5 border-b border-border pb-7 text-center">
              <Pill tone="success">
                <span className="size-1.5 rounded-full bg-success" />
                CLOCKED IN
              </Pill>
              <h2 className="mt-5 text-2xl font-semibold">{current.location_name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Clocked in since {clockTime(current.clock_in_at)}
              </p>
              <p className="mt-5 text-4xl font-semibold tabular-nums">
                {duration(minutesBetween(current.clock_in_at, snapshot.server_now) + tick)}
              </p>
            </div>
            <Button
              variant="default"
              className="clock-button"
              disabled={busy}
              onClick={() => void start("clock_out")}
            >
              {busy ? <LoaderCircle className="animate-spin" /> : <LogOut />}CLOCK OUT
            </Button>
            <Button
              variant="outline"
              size="touch"
              className="mt-3 w-full"
              disabled={busy}
              onClick={() => void start("switch")}
            >
              <ArrowLeftRight />
              Switch site
            </Button>
          </>
        ) : (
          <>
            <div className="mb-7 flex items-center gap-3 rounded-md border border-border bg-card p-5">
              <span className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Clock3 />
              </span>
              <div>
                <p className="text-sm font-semibold">Not clocked in</p>
                <p className="mt-1 text-xs text-muted-foreground">Ready when you are.</p>
              </div>
            </div>
            <Button className="clock-button" disabled={busy} onClick={() => void start("clock_in")}>
              {busy ? <LoaderCircle className="animate-spin" /> : <LogIn />}
              {busy ? "FINDING LOCATION…" : "CLOCK IN"}
            </Button>
          </>
        )}
        {["ganger", "admin"].includes(snapshot.role) && (
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              size="touch"
              disabled={busy}
              className="whitespace-normal"
              onClick={() => void start("gang_in")}
            >
              <Users />
              Clock in my gang
            </Button>
            <Button
              variant="outline"
              size="touch"
              disabled={busy}
              className="whitespace-normal"
              onClick={() => void start("gang_out")}
            >
              <Users />
              Clock out my gang
            </Button>
          </div>
        )}
        {snapshot.role === "yard" &&
          current &&
          snapshot.locations.find((l) => l.id === current.location_id)?.type === "yard" &&
          !delivering && (
            <section className="mt-8">
              <h2 className="mb-4 text-lg font-semibold">What are you doing now?</h2>
              <div className="grid grid-cols-2 gap-3">
                {activities.map((a) => (
                  <Button
                    key={a.name}
                    size="touch"
                    className="min-h-20 whitespace-normal"
                    variant={running?.activity === a.name ? "default" : "outline"}
                    onClick={() => void act({ action: "activity", activity: a.name })}
                  >
                    <a.icon />
                    {a.name}
                  </Button>
                ))}
              </div>
            </section>
          )}
        <WeekEntries />
      </div>
      <Modal
        open={picker}
        onClose={() => setPicker(false)}
        title={
          mode.startsWith("gang")
            ? "Clock my gang"
            : mode === "switch"
              ? "Switch site"
              : "Choose your location"
        }
        description={
          capture.lat !== undefined
            ? "Locations sorted by distance"
            : "Location unavailable. You can still clock in."
        }
      >
        <form onSubmit={(e) => void confirm(e)} className="space-y-4">
          {mode !== "gang_out" && (
            <>
              <Field label="Search locations">
                <input
                  placeholder="Site name"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </Field>
              <div className="max-h-64 space-y-2 overflow-y-auto">
                {ordered.map((l) => (
                  <Button
                    key={l.id}
                    type="button"
                    variant={location === l.id ? "default" : "outline"}
                    size="touch"
                    className="w-full justify-start whitespace-normal"
                    onClick={() => setLocation(l.id)}
                  >
                    <MapPin />
                    <span className="flex-1 text-left">{l.name}</span>
                    {capture.lat !== undefined &&
                      capture.lng !== undefined &&
                      Number.isFinite(distance(capture.lat, capture.lng, l)) && (
                        <span className="text-xs">
                          {Math.round(distance(capture.lat, capture.lng, l))}m
                        </span>
                      )}
                    {location === l.id && <Check />}
                  </Button>
                ))}
              </div>
            </>
          )}
          {mode.startsWith("gang") && (
            <div>
              <h3 className="mb-3 text-sm font-semibold">Choose people</h3>
              {gang.map((p) => (
                <label
                  key={p.id}
                  className="mb-2 flex min-h-14 items-center gap-3 rounded-md border border-border p-3 text-sm"
                >
                  <input
                    type="checkbox"
                    className="size-6 accent-primary"
                    checked={selected.includes(p.id)}
                    onChange={(e) =>
                      setSelected((prev) =>
                        e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id),
                      )
                    }
                  />
                  {p.full_name}
                </label>
              ))}
              {gang.length === 0 && (
                <p className="text-sm text-muted-foreground">No eligible gang members.</p>
              )}
            </div>
          )}
          <Button
            type="submit"
            size="touch"
            disabled={
              busy ||
              (!location && mode !== "gang_out") ||
              (mode.startsWith("gang") && selected.length === 0)
            }
            className="w-full"
          >
            {busy ? "Saving…" : "Confirm"}
          </Button>
        </form>
      </Modal>
    </OpsShell>
  );
}
export function WeekEntries() {
  const { snapshot } = useOps();
  const [detail, setDetail] = useState<Entry | null>(null);
  const entries = snapshot.entries.filter((e) => e.user_id === snapshot.profile.id);
  const days = Array.from(new Set(entries.map((e) => londonDay(e.clock_in_at))))
    .sort()
    .reverse();
  return (
    <section className="mt-8">
      <h2 className="mb-4 text-lg font-semibold">My week</h2>
      {days.length === 0 ? (
        <p className="rounded-md border border-border bg-card p-6 text-sm text-muted-foreground">
          No time entries this week.
        </p>
      ) : (
        days.map((d) => {
          const daily = entries.filter((e) => londonDay(e.clock_in_at) === d);
          const totals = dayHours(daily, snapshot.settings, snapshot.server_now);
          return (
            <div key={d} className="mb-4 border-b border-border pb-4">
              <div className="mb-3 flex items-center justify-between text-sm">
                <h3 className="font-semibold">
                  {prettyDate(d, { weekday: "long", day: "numeric", month: "short" })}
                </h3>
                <span>{duration(totals.net)} net</span>
              </div>
              {daily.map((e) => (
                <Button
                  key={e.id}
                  variant="outline"
                  size="touch"
                  className="mb-2 w-full justify-between whitespace-normal text-left"
                  onClick={() => setDetail(e)}
                >
                  <div>
                    <p>{e.location_name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {clockTime(e.clock_in_at)} – {clockTime(e.clock_out_at)}
                    </p>
                  </div>
                  {e.voided ? (
                    <Pill tone="danger">Voided</Pill>
                  ) : e.in_flag !== "none" ? (
                    <Pill tone="warning">Flag</Pill>
                  ) : null}
                </Button>
              ))}
              <p className="mt-2 text-xs text-muted-foreground">
                Gross {duration(totals.gross)} · Break {totals.deducted} min
              </p>
            </div>
          );
        })
      )}
      <EntryDetails entry={detail} onClose={() => setDetail(null)} />
    </section>
  );
}
export function MyWeekPage() {
  return (
    <OpsShell title="My week">
      <div className="mx-auto max-w-2xl">
        <PageHeading title="My week" subtitle="Your hours, locations and clocking records." />
        <WeekEntries />
      </div>
    </OpsShell>
  );
}
