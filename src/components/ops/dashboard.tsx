import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Users,
  UserRoundX,
  Clock3,
  Flag,
  Truck,
  Timer,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Search,
  MapPin,
  ArrowUpRight,
  HardHat,
  Warehouse,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOps } from "./ops-context";
import { OpsShell } from "./ops-shell";
import { PageHeading, Pill } from "./shared";
import { EntryDetails } from "./entry-details";
import {
  clockTime,
  initials,
  prettyDate,
  shiftDay,
  londonDay,
  late,
  minutesBetween,
  duration,
  age,
  roleLabel,
} from "@/lib/ops/utils";
import type { Entry } from "@/lib/ops/types";
import { WorkerHome } from "./worker-home";
export function Dashboard() {
  const { snapshot, day, setDay, setRange, demo, user } = useOps();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [detail, setDetail] = useState<Entry | null>(null);
  if (user && snapshot.role !== "admin") return <WorkerHome />;
  const today = snapshot.entries.filter(
    (e) =>
      !e.voided &&
      londonDay(e.clock_in_at) === day &&
      snapshot.people.some((p) => p.id === e.user_id && p.active),
  );
  const open = today.filter((e) => !e.clock_out_at || londonDay(e.clock_out_at) > day);
  const lateEntries = today.filter((e) =>
    late(
      e,
      snapshot.locations.find((l) => l.id === e.location_id),
      snapshot.settings.grace_minutes,
    ),
  );
  const flagged = today.filter((e) => e.in_flag !== "none" || e.out_flag !== "none");
  const notIn = snapshot.people.filter(
    (p) => p.active && p.role !== "admin" && !today.some((e) => e.user_id === p.id),
  );
  const requests = snapshot.requests.filter((r) => !["delivered", "cancelled"].includes(r.status));
  const delivered = snapshot.requests.filter(
    (r) => r.delivered_at && londonDay(r.delivered_at) === day,
  );
  const avg = delivered.length
    ? delivered.reduce(
        (s, r) => s + minutesBetween(r.requested_at, r.delivered_at ?? r.requested_at),
        0,
      ) / delivered.length
    : 0;
  const stats = [
    {
      label: "Clocked in now",
      value: open.length,
      caption: `Across ${snapshot.locations.filter((l) => open.some((e) => e.location_id === l.id)).length} locations`,
      icon: Users,
      tone: "success",
    },
    {
      label: "Not clocked in",
      value: notIn.length,
      caption: "Still to arrive today",
      icon: UserRoundX,
      tone: "neutral",
    },
    {
      label: "Late today",
      value: lateEntries.length,
      caption: `After ${snapshot.settings.grace_minutes}-minute grace`,
      icon: Clock3,
      tone: "warning",
    },
    {
      label: "Flags to review",
      value: flagged.length,
      caption: "Location checks",
      icon: Flag,
      tone: "danger",
    },
    {
      label: "Open requests",
      value: requests.length,
      caption: `${requests.filter((r) => r.priority === "urgent").length} urgent request`,
      icon: Truck,
      tone: "info",
    },
    {
      label: "Avg. delivery time",
      value: avg ? `${Math.round(avg)} min` : "—",
      caption: `${delivered.length} delivered today`,
      icon: Timer,
      tone: "info",
    },
  ];
  const locations = snapshot.locations.filter(
    (l) =>
      l.active &&
      (filter === "all" || l.type === filter) &&
      (l.name.toLowerCase().includes(search.toLowerCase()) ||
        open.some(
          (e) => e.location_id === l.id && e.full_name.toLowerCase().includes(search.toLowerCase()),
        )),
  );
  const missed = snapshot.entries.filter(
    (e) =>
      !e.clock_out_at &&
      !e.voided &&
      (londonDay(e.clock_in_at) < day || minutesBetween(e.clock_in_at, snapshot.server_now) > 840),
  );
  const selectDay = (d: string) => {
    setDay(d);
    if (!demo) setRange([shiftDay(d, -7), d]);
  };
  return (
    <OpsShell title="Overview">
      <PageHeading
        title="Today at a glance"
        subtitle="Your people and sites, ready for the working day."
      >
        <div className="flex h-10 items-center rounded-md border border-border bg-card">
          <Button
            variant="ghost"
            size="icon"
            title="Previous day"
            onClick={() => selectDay(shiftDay(day, -1))}
          >
            <ChevronLeft />
          </Button>
          <label className="relative flex items-center gap-2 px-2 text-xs font-medium">
            <CalendarDays className="size-4 text-muted-foreground" />
            <span>{prettyDate(day, { day: "numeric", month: "short", year: "numeric" })}</span>
            <input
              aria-label="Dashboard date"
              type="date"
              value={day}
              onChange={(e) => selectDay(e.target.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </label>
          <Button
            variant="ghost"
            size="icon"
            title="Next day"
            onClick={() => selectDay(shiftDay(day, 1))}
          >
            <ChevronRight />
          </Button>
        </div>
        <Button asChild className="h-10">
          <Link to="/requests">
            <Truck />
            New request
          </Link>
        </Button>
      </PageHeading>
      <div className="stat-grid mb-8">
        {stats.map((s) => (
          <div key={s.label} className="stat-card">
            <div className="mb-4 flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-muted-foreground">{s.label}</span>
              <span className={`status-pill ${s.tone} p-1.5`}>
                <s.icon className="size-4" />
              </span>
            </div>
            <div className="stat-value">{s.value}</div>
            <p className="mt-2 text-[10px] text-muted-foreground">{s.caption}</p>
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-semibold">On site</h2>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-muted-foreground">
                {open.length} people
              </span>
            </div>
            <div className="flex gap-1 rounded-md border border-border bg-card p-1">
              {[
                { value: "all", label: "All locations" },
                { value: "site", label: "Sites" },
                { value: "yard", label: "Yard" },
              ].map((f) => (
                <Button
                  key={f.value}
                  variant={filter === f.value ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setFilter(f.value)}
                >
                  {f.label}
                </Button>
              ))}
            </div>
          </div>
          <div className="relative mb-5">
            <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
            <input
              className="ops-input pl-10"
              aria-label="Search people or sites"
              placeholder="Search people or sites…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="location-grid">
            {locations.map((l, i) => {
              const crew = open.filter(
                (e) =>
                  e.location_id === l.id &&
                  (search === "" ||
                    l.name.toLowerCase().includes(search.toLowerCase()) ||
                    e.full_name.toLowerCase().includes(search.toLowerCase())),
              );
              return (
                <article key={l.id} className="location-card">
                  <div className="flex items-center gap-3 border-b border-border px-4 py-4">
                    <span
                      className={`flex size-9 shrink-0 items-center justify-center rounded-md ${l.type === "yard" ? "bg-info-soft text-info" : "bg-secondary text-primary"}`}
                    >
                      {l.type === "yard" ? (
                        <Warehouse className="size-18px" />
                      ) : (
                        <HardHat className="size-5" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold">{l.name}</h3>
                      <p className="mt-1 truncate text-[11px] text-muted-foreground">
                        {l.client ?? "Yard operations"}
                      </p>
                    </div>
                    <span className="status-pill success">
                      <span className="size-1 rounded-full bg-success" />
                      {crew.length} in
                    </span>
                  </div>
                  <div>
                    {crew.length === 0 ? (
                      <div className="empty-state">
                        <HardHat />
                        No one clocked in
                      </div>
                    ) : (
                      crew.map((e) => {
                        const person = snapshot.people.find((p) => p.id === e.user_id);
                        const activity = snapshot.activities.find(
                          (a) => a.user_id === e.user_id && !a.ended_at,
                        );
                        const delivering = snapshot.requests.find(
                          (r) => r.accepted_by === e.user_id && r.status === "on_the_way",
                        );
                        return (
                          <div className="crew-row" key={e.id}>
                            <span
                              className={`avatar ${i === 1 ? "info" : i === 2 ? "success" : ""}`}
                            >
                              {initials(e.full_name)}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[12px] font-semibold">{e.full_name}</p>
                              <p className="mt-1 truncate text-[10px] text-muted-foreground">
                                {l.type === "yard"
                                  ? delivering
                                    ? `Delivering · ${delivering.location_name}`
                                    : (activity?.activity ?? "Idle")
                                  : roleLabel(person?.role ?? "site")}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {e.in_flag !== "none" && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  title="Review location flag"
                                  className="size-7 text-warning"
                                  onClick={() => setDetail(e)}
                                >
                                  <Flag className="size-3.5" />
                                </Button>
                              )}
                              <div className="text-right">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="px-1 text-xs font-medium tabular-nums"
                                  onClick={() => setDetail(e)}
                                >
                                  {clockTime(e.clock_in_at)}
                                </Button>
                                {late(e, l, snapshot.settings.grace_minutes) && (
                                  <div className="mt-1">
                                    <Pill tone="warning">LATE</Pill>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                  <div className="flex items-center justify-between border-t border-border bg-background px-4 py-2.5 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3" />
                      {l.type === "yard" ? "Yard" : "Active site"}
                    </span>
                    <span>Starts {l.start_time.slice(0, 5)}</span>
                  </div>
                </article>
              );
            })}
          </div>
          {locations.length === 0 && (
            <div className="empty-state">
              <Search />
              No matching people or sites
            </div>
          )}
          <div className="mb-4 mt-7 flex items-center gap-2">
            <h2 className="text-base font-semibold">Not clocked in</h2>
            <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] text-muted-foreground">
              {notIn.length}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {notIn.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-3 rounded-md border border-border bg-card p-3"
              >
                <span className="avatar">{initials(p.full_name)}</span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold">{p.full_name}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground">{roleLabel(p.role)}</p>
                </div>
              </div>
            ))}
          </div>
          {missed.length > 0 && (
            <div className="mt-6 rounded-md border border-warning/20 bg-warning-soft p-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-warning">
                <ShieldAlert className="size-4" />
                Missed clock-outs
              </h3>
              {missed.map((e) => (
                <div key={e.id} className="mt-3 flex items-center justify-between gap-3 text-xs">
                  <span>
                    {e.full_name} · {e.location_name}
                  </span>
                  <Button variant="outline" size="sm" onClick={() => setDetail(e)}>
                    Correct
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold">Open requests</h2>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-muted-foreground">
                {requests.length}
              </span>
            </div>
            <Link
              to="/requests"
              className="flex items-center gap-1 text-[11px] font-medium text-primary"
            >
              View board <ArrowUpRight className="size-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {requests.slice(0, 5).map((r) => (
              <Link
                to="/requests"
                key={r.id}
                className={`request-card block transition-colors hover:border-primary/30 ${r.priority === "urgent" ? "urgent" : ""}`}
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <MapPin className="size-3.5" />
                    {r.location_name}
                  </span>
                  {r.priority === "urgent" ? (
                    <Pill tone="danger">URGENT</Pill>
                  ) : (
                    <Pill
                      tone={
                        r.status === "on_the_way"
                          ? "info"
                          : r.status === "accepted"
                            ? "success"
                            : "neutral"
                      }
                    >
                      {r.status === "on_the_way"
                        ? "On the way"
                        : r.status === "accepted"
                          ? "Accepted"
                          : "Requested"}
                    </Pill>
                  )}
                </div>
                <h3 className="text-sm font-semibold">
                  {r.item_name}
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    × {r.quantity}
                  </span>
                </h3>
                <p className="mt-2 text-[11px] text-muted-foreground">
                  {r.full_name} <span className="mx-1">·</span>
                  {age(r.requested_at, snapshot.server_now)}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[10px]">
                  <span
                    className={`flex items-center gap-1.5 ${r.needed_by && r.needed_by < snapshot.server_now ? "text-destructive" : "text-muted-foreground"}`}
                  >
                    <Clock3 className="size-3" />
                    {r.needed_by ? `Needed by ${clockTime(r.needed_by)}` : "ASAP"}
                  </span>
                  <ArrowRight className="size-3 text-muted-foreground" />
                </div>
              </Link>
            ))}
          </div>
          {requests.length === 0 && (
            <div className="empty-state rounded-md border border-border bg-card">
              <CheckCircle2 />
              All requests up to date
            </div>
          )}
          <div className="mt-5 flex items-start gap-3 rounded-md border border-success/15 bg-success-soft p-4">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
            <div>
              <h3 className="text-xs font-semibold text-success">
                {delivered.length} {delivered.length === 1 ? "delivery" : "deliveries"} completed
                today
              </h3>
              <p className="mt-1.5 text-[11px] text-success">
                {avg ? `${duration(avg)} average turnaround` : "No completed deliveries yet"}
              </p>
            </div>
          </div>
          <div className="mt-7 border-t border-border pt-5">
            <h3 className="mb-3 text-xs font-semibold">Quick actions</h3>
            <div className="grid grid-cols-2 gap-2">
              <Button asChild variant="outline" className="text-[11px]">
                <Link to="/hours">
                  <Clock3 />
                  View hours
                </Link>
              </Button>
              <Button asChild variant="outline" className="text-[11px]">
                <Link to="/people">
                  <Users />
                  Manage people
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
      <EntryDetails entry={detail} onClose={() => setDetail(null)} />
    </OpsShell>
  );
}
