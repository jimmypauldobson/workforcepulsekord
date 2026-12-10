import { useState, useEffect, type FormEvent } from "react";
import {
  Download,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Clock3,
  Truck,
  Timer,
  Flag,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOps } from "./ops-context";
import { OpsShell } from "./ops-shell";
import { PageHeading, Modal, Field, Submit, Pill } from "./shared";
import { EntryDetails } from "./entry-details";
import {
  londonDay,
  monday,
  shiftDay,
  prettyDate,
  clockTime,
  dayHours,
  minutesBetween,
  duration,
  csvDownload,
  fromLondonInput,
} from "@/lib/ops/utils";
import type { Entry } from "@/lib/ops/types";
export function HoursPage() {
  const { snapshot, range, setRange, demo, act } = useOps();
  const [week, setWeek] = useState(monday(snapshot.server_now));
  const [selected, setSelected] = useState<Entry[] | null>(null);
  const [detail, setDetail] = useState<Entry | null>(null);
  const [exportMode, setExportMode] = useState("daily");
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!demo) setRange([week, shiftDay(week, 6)]);
  }, [week, demo, setRange]);
  const days = Array.from({ length: 7 }, (_, i) => shiftDay(week, i));
  const people = snapshot.people.filter(
    (p) => p.role !== "admin" || snapshot.entries.some((e) => e.user_id === p.id),
  );
  const get = (id: string, day: string) =>
    snapshot.entries.filter((e) => e.user_id === id && londonDay(e.clock_in_at) === day);
  const weekly = (id: string) =>
    days.reduce((s, d) => s + dayHours(get(id, d), snapshot.settings, snapshot.server_now).net, 0);
  function download() {
    if (exportMode === "entries") {
      csvDownload(`kord-time-entries-${week}.csv`, [
        [
          "Username",
          "Full name",
          "Date",
          "Clock in",
          "Clock out",
          "Location",
          "Flag",
          "Source",
          "Voided",
        ],
        ...snapshot.entries
          .filter((e) => days.includes(londonDay(e.clock_in_at)))
          .map((e) => [
            snapshot.people.find((p) => p.id === e.user_id)?.username ?? "",
            e.full_name,
            londonDay(e.clock_in_at),
            clockTime(e.clock_in_at),
            clockTime(e.clock_out_at),
            e.location_name,
            e.in_flag + "/" + e.out_flag,
            e.source,
            e.voided ? "Yes" : "No",
          ]),
      ]);
      return;
    }
    const rows: (string | number)[][] = [
      [
        "Username",
        "Full name",
        "Date",
        "First in",
        "Last out",
        "Gross hours",
        "Break deducted (minutes)",
        "Net hours",
        "Locations",
        "Flags",
      ],
    ];
    for (const p of people)
      for (const d of days) {
        const daily = get(p.id, d)
          .filter((e) => !e.voided)
          .sort((a, b) => a.clock_in_at.localeCompare(b.clock_in_at));
        const h = dayHours(daily, snapshot.settings, snapshot.server_now);
        rows.push([
          p.username,
          p.full_name,
          d,
          clockTime(daily[0]?.clock_in_at ?? null),
          clockTime(daily.at(-1)?.clock_out_at ?? null),
          (h.gross / 60).toFixed(2),
          h.deducted,
          (h.net / 60).toFixed(2),
          Array.from(new Set(daily.map((e) => e.location_name))).join("; "),
          Array.from(
            new Set(daily.flatMap((e) => [e.in_flag, e.out_flag]).filter((f) => f !== "none")),
          ).join("; "),
        ]);
      }
    csvDownload(`kord-hours-${week}.csv`, rows);
  }
  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const out = String(f.get("out"));
    const ok = await act({
      action: "add_entry",
      user_id: String(f.get("person")),
      location_id: String(f.get("site")),
      clock_in_at: fromLondonInput(String(f.get("in"))),
      clock_out_at: out ? fromLondonInput(out) : null,
      reason: String(f.get("reason")),
    });
    setBusy(false);
    if (ok) setAdding(false);
  }
  return (
    <OpsShell title="Hours">
      {snapshot.role !== "admin" ? (
        <p role="alert">Hours reports are only available to an admin.</p>
      ) : (
        <>
          <PageHeading
            title="Weekly hours"
            subtitle="Monday to Sunday. Gross hours, breaks and the full picture."
          >
            <Button variant="outline" onClick={() => setAdding(true)}>
              <Plus />
              Add missing entry
            </Button>
            <select
              aria-label="CSV export format"
              className="ops-input w-auto"
              value={exportMode}
              onChange={(e) => setExportMode(e.target.value)}
            >
              <option value="daily">One row per day</option>
              <option value="entries">One row per entry</option>
            </select>
            <Button onClick={download}>
              <Download />
              Export CSV
            </Button>
          </PageHeading>
          <div className="mb-6 flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              title="Previous week"
              onClick={() => setWeek(shiftDay(week, -7))}
            >
              <ChevronLeft />
            </Button>
            <label className="relative flex items-center gap-2 text-sm font-medium">
              <CalendarDays className="size-4" />
              {prettyDate(week, { day: "numeric", month: "short" })} –{" "}
              {prettyDate(shiftDay(week, 6), { day: "numeric", month: "short", year: "numeric" })}
              <input
                type="date"
                aria-label="Week starting"
                value={week}
                onChange={(e) => setWeek(monday(e.target.value))}
                className="absolute inset-0 opacity-0"
              />
            </label>
            <Button
              variant="outline"
              size="icon"
              title="Next week"
              onClick={() => setWeek(shiftDay(week, 7))}
            >
              <ChevronRight />
            </Button>
          </div>
          <div className="overflow-x-auto rounded-md border border-border bg-card">
            <table className="ops-table">
              <thead>
                <tr>
                  <th>Team member</th>
                  {days.map((d) => (
                    <th key={d}>{prettyDate(d, { weekday: "short", day: "numeric" })}</th>
                  ))}
                  <th>Net total</th>
                </tr>
              </thead>
              <tbody>
                {people.map((p) => (
                  <tr key={p.id}>
                    <td className="min-w-40 font-semibold">{p.full_name}</td>
                    {days.map((d) => {
                      const daily = get(p.id, d);
                      const h = dayHours(daily, snapshot.settings, snapshot.server_now);
                      return (
                        <td key={d}>
                          <Button variant="ghost" size="sm" onClick={() => setSelected(daily)}>
                            {h.gross ? (h.net / 60).toFixed(2) : "—"}
                            {daily.some((e) => e.in_flag !== "none") && (
                              <Flag className="size-3 text-warning" />
                            )}
                          </Button>
                        </td>
                      );
                    })}
                    <td className="font-semibold">{(weekly(p.id) / 60).toFixed(2)} h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Unpaid break: {snapshot.settings.break_minutes} minutes deducted from days over{" "}
            {snapshot.settings.break_after_hours} worked hours. Open entries include time so far.
          </p>
          <Modal
            open={selected !== null}
            onClose={() => setSelected(null)}
            title="Daily entries"
            description="Clocking records and correction history"
          >
            <div className="space-y-3">
              {selected?.map((e) => (
                <Button
                  key={e.id}
                  size="touch"
                  variant="outline"
                  className="w-full justify-between whitespace-normal"
                  onClick={() => {
                    setSelected(null);
                    setDetail(e);
                  }}
                >
                  <div className="text-left">
                    <p>{e.location_name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {clockTime(e.clock_in_at)} – {clockTime(e.clock_out_at)}
                    </p>
                  </div>
                  {e.voided ? (
                    <Pill tone="danger">Voided</Pill>
                  ) : snapshot.corrections.some((c) => c.time_entry_id === e.id) ? (
                    <Pill tone="info">Edited</Pill>
                  ) : (
                    <Clock3 />
                  )}
                </Button>
              ))}
              {selected?.length === 0 && (
                <p className="text-sm text-muted-foreground">No entries on this day.</p>
              )}
            </div>
          </Modal>
          <EntryDetails entry={detail} onClose={() => setDetail(null)} />
          <Modal
            open={adding}
            onClose={() => setAdding(false)}
            title="Add missing entry"
            description="This creates a permanent correction record."
          >
            <form className="space-y-4" onSubmit={(e) => void add(e)}>
              <Field label="Person">
                <select name="person" required>
                  {snapshot.people.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.full_name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Location">
                <select name="site" required>
                  {snapshot.locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Clock in (London time)">
                <input name="in" type="datetime-local" required />
              </Field>
              <Field label="Clock out (optional)">
                <input name="out" type="datetime-local" />
              </Field>
              <Field label="Reason">
                <textarea name="reason" required />
              </Field>
              <Submit busy={busy} label="Add entry" />
            </form>
          </Modal>
        </>
      )}
    </OpsShell>
  );
}
export function ReportsPage() {
  const { snapshot, setRange, demo } = useOps();
  const [from, setFrom] = useState(monday(snapshot.server_now));
  const [to, setTo] = useState(londonDay(snapshot.server_now));
  useEffect(() => {
    if (!demo && from && to && to >= from) setRange([from, to]);
  }, [from, to, demo, setRange]);
  const requests = snapshot.requests.filter(
    (r) => londonDay(r.requested_at) >= from && londonDay(r.requested_at) <= to,
  );
  const completed = requests.filter((r) => r.delivered_at);
  const accepted = requests.filter((r) => r.accepted_at);
  const avgAccept = accepted.length
    ? accepted.reduce(
        (s, r) => s + minutesBetween(r.requested_at, r.accepted_at ?? r.requested_at),
        0,
      ) / accepted.length
    : 0;
  const avgDelivery = completed.length
    ? completed.reduce(
        (s, r) => s + minutesBetween(r.requested_at, r.delivered_at ?? r.requested_at),
        0,
      ) / completed.length
    : 0;
  const overdue = requests.filter(
    (r) =>
      r.needed_by &&
      (r.delivered_at
        ? r.delivered_at > r.needed_by
        : !["cancelled", "delivered"].includes(r.status) && r.needed_by < snapshot.server_now),
  );
  const breakdown = (key: "location_name" | "yard_name") =>
    Array.from(new Set(requests.map((r) => r[key]).filter(Boolean))).map((name) => {
      const list = requests.filter((r) => r[key] === name);
      const delivered = list.filter((r) => r.delivered_at);
      return {
        name,
        count: list.length,
        completed: delivered.length,
        avg: delivered.length
          ? delivered.reduce(
              (s, r) => s + minutesBetween(r.requested_at, r.delivered_at ?? r.requested_at),
              0,
            ) / delivered.length
          : 0,
      };
    });
  return (
    <OpsShell title="Reports">
      {snapshot.role !== "admin" ? (
        <p role="alert">Reports are only available to an admin.</p>
      ) : (
        <>
          <PageHeading
            title="Requests report"
            subtitle="From the first request to the final delivery."
          >
            <Button
              variant="outline"
              onClick={() =>
                csvDownload(`kord-requests-${from}.csv`, [
                  [
                    "Site",
                    "Item",
                    "Requested by",
                    "Requested at",
                    "Status",
                    "Yard user",
                    "Time to accept (min)",
                    "Time to delivery (min)",
                  ],
                  ...requests.map((r) => [
                    r.location_name,
                    r.item_name,
                    r.full_name,
                    r.requested_at,
                    r.status,
                    r.yard_name ?? "",
                    r.accepted_at ? Math.round(minutesBetween(r.requested_at, r.accepted_at)) : "",
                    r.delivered_at
                      ? Math.round(minutesBetween(r.requested_at, r.delivered_at))
                      : "",
                  ]),
                ])
              }
            >
              <Download />
              Export CSV
            </Button>
          </PageHeading>
          <div className="mb-7 flex max-w-lg flex-wrap gap-4">
            <Field label="From">
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} max={to} />
            </Field>
            <Field label="To">
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} min={from} />
            </Field>
          </div>
          <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "Requests raised", value: requests.length, icon: Truck },
              {
                label: "Average time to accept",
                value: accepted.length ? duration(avgAccept) : "—",
                icon: Clock3,
              },
              {
                label: "Average delivery time",
                value: completed.length ? duration(avgDelivery) : "—",
                icon: Timer,
              },
              { label: "Overdue deliveries", value: overdue.length, icon: Flag },
            ].map((s) => (
              <article key={s.label} className="stat-card">
                <s.icon className="mb-4 size-5 text-primary" />
                <p className="stat-value">{s.value}</p>
                <p className="mt-3 text-xs text-muted-foreground">{s.label}</p>
              </article>
            ))}
          </div>
          <div className="grid gap-8 lg:grid-cols-2">
            {[
              { key: "location_name" as const, title: "By site" },
              { key: "yard_name" as const, title: "By yard user" },
            ].map((section) => (
              <section key={section.key}>
                <h2 className="mb-4 text-lg font-semibold">{section.title}</h2>
                <div className="overflow-x-auto rounded-md border border-border bg-card">
                  <table className="ops-table">
                    <thead>
                      <tr>
                        <th>{section.title.slice(3)}</th>
                        <th>Requests</th>
                        <th>Delivered</th>
                        <th>Avg. turnaround</th>
                      </tr>
                    </thead>
                    <tbody>
                      {breakdown(section.key).map((row) => (
                        <tr key={row.name}>
                          <td className="font-medium">{row.name}</td>
                          <td>{row.count}</td>
                          <td>{row.completed}</td>
                          <td>{row.completed ? duration(row.avg) : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
          </div>
          <section className="mt-8">
            <h2 className="mb-4 text-lg font-semibold">Overdue deliveries</h2>
            <div className="overflow-x-auto rounded-md border border-border bg-card">
              <table className="ops-table">
                <thead>
                  <tr>
                    <th>Site</th>
                    <th>Item</th>
                    <th>Needed by</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {overdue.map((r) => (
                    <tr key={r.id}>
                      <td>{r.location_name}</td>
                      <td>{r.item_name}</td>
                      <td className="text-destructive">
                        {prettyDate(londonDay(r.needed_by ?? r.requested_at), {
                          day: "numeric",
                          month: "short",
                        })}{" "}
                        {clockTime(r.needed_by)}
                      </td>
                      <td>
                        <Pill tone="warning">{r.status.replaceAll("_", " ")}</Pill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {overdue.length === 0 && (
                <div className="empty-state">No overdue deliveries in this date range</div>
              )}
            </div>
          </section>
        </>
      )}
    </OpsShell>
  );
}
