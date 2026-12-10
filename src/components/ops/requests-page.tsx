import { useState, type FormEvent } from "react";
import {
  Truck,
  Plus,
  ArrowRight,
  MapPin,
  Clock3,
  Search,
  Package,
  CheckCheck,
  ArrowDownToLine,
  ArrowUpFromLine,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOps } from "./ops-context";
import { OpsShell } from "./ops-shell";
import { Field, Modal, PageHeading, Pill, Submit } from "./shared";
import {
  clockTime,
  age,
  londonDay,
  minutesBetween,
  duration,
  fromLondonInput,
} from "@/lib/ops/utils";
import type { OpsRequest, RequestStatus } from "@/lib/ops/types";
const statuses = [
  { key: "requested", name: "Requested", tone: "neutral" },
  { key: "accepted", name: "Accepted", tone: "warning" },
  { key: "on_the_way", name: "On the way", tone: "info" },
  { key: "delivered", name: "Delivered", tone: "success" },
] as const;
export function RequestsPage() {
  const { snapshot, act, demo } = useOps();
  const [newRequest, setNewRequest] = useState(false);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState("all");
  const [item, setItem] = useState("");
  const [itemSearch, setItemSearch] = useState("");
  const [needed, setNeeded] = useState("asap");
  const [type, setType] = useState("delivery");
  const [busy, setBusy] = useState(false);
  const [cancel, setCancel] = useState<OpsRequest | null>(null);
  const canRaise = ["admin", "ganger"].includes(snapshot.role);
  const canMove = ["admin", "yard"].includes(snapshot.role);
  const current = snapshot.entries.find(
    (e) => e.user_id === snapshot.profile.id && !e.clock_out_at && !e.voided,
  );
  const shown = snapshot.requests.filter(
    (r) =>
      (scope === "all" || r.requested_by === snapshot.profile.id) &&
      (r.item_name + " " + r.location_name).toLowerCase().includes(query.toLowerCase()),
  );
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const ok = await act({
      action: "request",
      type,
      location_id: String(f.get("location_id")),
      item_id: item || null,
      item_text: String(f.get("item_text") ?? ""),
      quantity: String(f.get("quantity")),
      needed,
      ...(needed === "custom" ? { needed_by: fromLondonInput(String(f.get("needed_by"))) } : {}),
      priority: f.get("urgent") ? "urgent" : "normal",
      notes: String(f.get("notes")),
    });
    setBusy(false);
    if (ok) {
      setNewRequest(false);
      setItem("");
    }
  }
  async function advance(r: OpsRequest) {
    const next: RequestStatus | undefined =
      r.status === "requested"
        ? "accepted"
        : r.status === "accepted"
          ? "on_the_way"
          : r.status === "on_the_way"
            ? "delivered"
            : undefined;
    if (!next) return;
    setBusy(true);
    const ok = await act({ action: "request_status", id: r.id, status: next });
    setBusy(false);
    if (ok && next === "delivered" && snapshot.role === "yard") window.location.href = "/home";
  }
  const card = (r: OpsRequest) => (
    <article key={r.id} className={`request-card ${r.priority === "urgent" ? "urgent" : ""}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <MapPin className="size-3" />
          {r.location_name}
        </span>
        {r.priority === "urgent" && <Pill tone="danger">URGENT</Pill>}
      </div>
      <h3 className="text-sm font-semibold">{r.item_name}</h3>
      <p className="mt-1 text-sm text-muted-foreground">Quantity: {r.quantity}</p>
      <p className="mt-3 text-[11px] text-muted-foreground">
        {r.full_name} · {age(r.requested_at, snapshot.server_now)}
      </p>
      <p className="mt-2 flex items-center gap-1.5 text-[11px]">
        <span
          className={
            r.needed_by &&
            r.needed_by < snapshot.server_now &&
            !["delivered", "cancelled"].includes(r.status)
              ? "text-destructive"
              : "text-muted-foreground"
          }
        >
          <Clock3 className="mr-1 inline size-3" />
          Needed{" "}
          {r.needed_by
            ? `${londonDay(r.needed_by) === londonDay(snapshot.server_now) ? "today" : londonDay(r.needed_by)} at ${clockTime(r.needed_by)}`
            : "ASAP"}
        </span>
      </p>
      {r.notes && <p className="mt-3 text-xs text-muted-foreground">{r.notes}</p>}
      {r.type === "collection" && (
        <div className="mt-3">
          <Pill tone="info">Collection</Pill>
        </div>
      )}
      {r.status === "delivered" && (
        <div className="mt-4 border-t border-border pt-3 text-xs text-success">
          <p>
            Accepted in {duration(minutesBetween(r.requested_at, r.accepted_at ?? r.requested_at))}
          </p>
          <p className="mt-1">
            Delivered in{" "}
            {duration(minutesBetween(r.requested_at, r.delivered_at ?? r.requested_at))}
          </p>
        </div>
      )}
      {canMove && ["requested", "accepted", "on_the_way"].includes(r.status) && (
        <Button
          size="lg"
          disabled={busy}
          variant={r.status === "on_the_way" ? "success" : "outline"}
          className="mt-4 w-full"
          onClick={() => void advance(r)}
        >
          {r.status === "requested"
            ? "Accept"
            : r.status === "accepted"
              ? "On my way"
              : "Delivered"}
          <ArrowRight />
        </Button>
      )}
      {(r.requested_by === snapshot.profile.id || snapshot.role === "admin") &&
        ["requested", "accepted"].includes(r.status) && (
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 w-full text-muted-foreground"
            onClick={() => setCancel(r)}
          >
            Cancel request
          </Button>
        )}
    </article>
  );
  return (
    <OpsShell title="Requests board">
      <PageHeading
        title="Requests board"
        subtitle="From the yard to the site. Every request accounted for."
      >
        {canRaise && (
          <Button onClick={() => setNewRequest(true)}>
            <Plus />
            New request
          </Button>
        )}
      </PageHeading>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1 rounded-md border border-border bg-card p-1">
          <Button
            variant={filter === "all" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setFilter("all")}
          >
            All requests
          </Button>
          {statuses.map((s) => (
            <Button
              key={s.key}
              variant={filter === s.key ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setFilter(s.key)}
            >
              {s.name}
            </Button>
          ))}
          <Button
            variant={filter === "cancelled" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setFilter("cancelled")}
          >
            Cancelled
          </Button>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
          <input
            aria-label="Search requests"
            className="ops-input pl-10"
            placeholder="Search requests…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>
      {snapshot.role === "ganger" && (
        <div className="mb-5 flex gap-2">
          <Button
            variant={scope === "mine" ? "default" : "outline"}
            onClick={() => setScope("mine")}
          >
            My requests
          </Button>
          <Button variant={scope === "all" ? "default" : "outline"} onClick={() => setScope("all")}>
            All site requests
          </Button>
        </div>
      )}
      {filter === "all" && (
        <div className="mb-6 space-y-4 md:hidden">
          {shown
            .filter(
              (r) =>
                !["delivered", "cancelled"].includes(r.status) ||
                (r.delivered_at && londonDay(r.delivered_at) === londonDay(snapshot.server_now)),
            )
            .map((r) => (
              <div key={r.id}>
                <div className="mb-2">
                  <Pill tone={statuses.find((s) => s.key === r.status)?.tone ?? "neutral"}>
                    {statuses.find((s) => s.key === r.status)?.name ?? r.status}
                  </Pill>
                </div>
                {card(r)}
              </div>
            ))}
        </div>
      )}
      <div
        className={
          filter === "all"
            ? "kanban-grid hidden md:grid"
            : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        {filter === "all"
          ? statuses.map((s) => {
              const requests = shown.filter(
                (r) =>
                  r.status === s.key &&
                  (s.key !== "delivered" ||
                    (r.delivered_at &&
                      londonDay(r.delivered_at) === londonDay(snapshot.server_now))),
              );
              return (
                <section key={s.key}>
                  <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                    <span className="flex items-center gap-2 text-sm font-semibold">
                      <span className={`status-pill ${s.tone}`}>
                        <span className="size-1.5 rounded-full bg-current" />
                      </span>
                      {s.name}
                    </span>
                    <span className="text-xs text-muted-foreground">{requests.length}</span>
                  </div>
                  <div className="space-y-4">
                    {requests.map(card)}
                    {requests.length === 0 && (
                      <div className="empty-state border border-dashed border-border rounded-md">
                        <Package />
                        No {s.name.toLowerCase()} requests
                      </div>
                    )}
                  </div>
                </section>
              );
            })
          : shown.filter((r) => r.status === filter).map(card)}
      </div>
      <Modal
        open={newRequest}
        onClose={() => setNewRequest(false)}
        title="New request"
        description="Deliver to site or collect from site"
      >
        <form className="space-y-5" onSubmit={(e) => void submit(e)}>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              size="touch"
              variant={type === "delivery" ? "default" : "outline"}
              onClick={() => setType("delivery")}
            >
              <ArrowDownToLine />
              Deliver to site
            </Button>
            <Button
              type="button"
              size="touch"
              variant={type === "collection" ? "default" : "outline"}
              onClick={() => setType("collection")}
            >
              <ArrowUpFromLine />
              Collect from site
            </Button>
          </div>
          <Field label="Site">
            <select name="location_id" defaultValue={current?.location_id} required>
              <option value="">Choose a site</option>
              {snapshot.locations
                .filter((l) => l.type === "site" && l.active)
                .map((l) => (
                  <option value={l.id} key={l.id}>
                    {l.name}
                  </option>
                ))}
            </select>
          </Field>
          <Field label="Item">
            <input
              value={itemSearch}
              placeholder="Search tools, plant or materials…"
              onChange={(e) => setItemSearch(e.target.value)}
            />
          </Field>
          <div className="grid max-h-52 grid-cols-2 gap-2 overflow-y-auto">
            {snapshot.items
              .filter((i) => i.active && i.name.toLowerCase().includes(itemSearch.toLowerCase()))
              .map((i) => (
                <Button
                  type="button"
                  key={i.id}
                  variant={item === i.id ? "default" : "outline"}
                  size="touch"
                  className="whitespace-normal text-left text-xs"
                  onClick={() => setItem(i.id)}
                >
                  {i.name}
                </Button>
              ))}
          </div>
          {(!item || snapshot.items.find((i) => i.id === item)?.name === "Other") && (
            <Field label="Item details">
              <input name="item_text" required placeholder="What do you need?" />
            </Field>
          )}
          <Field label="Quantity">
            <input name="quantity" required placeholder="e.g. 1 or 8 tonnes" />
          </Field>
          <div>
            <p className="mb-2 text-sm font-medium">Needed by</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "asap", label: "ASAP" },
                { id: "hour", label: "Within 1 hour" },
                { id: "afternoon", label: "This afternoon" },
                { id: "tomorrow", label: "Tomorrow morning" },
                { id: "custom", label: "Pick a time" },
              ].map((v) => (
                <Button
                  key={v.id}
                  type="button"
                  variant={needed === v.id ? "secondary" : "outline"}
                  size="lg"
                  onClick={() => setNeeded(v.id)}
                >
                  {v.label}
                </Button>
              ))}
            </div>
          </div>
          {needed === "custom" && (
            <Field label="Needed by (London time)">
              <input name="needed_by" type="datetime-local" required />
            </Field>
          )}
          <label className="flex min-h-12 items-center gap-3 rounded-md border border-border p-3 text-sm">
            <input type="checkbox" name="urgent" className="size-5 accent-primary" />
            Mark as urgent
          </label>
          <Field label="Notes (optional)">
            <textarea name="notes" placeholder="Anything the yard team needs to know" />
          </Field>
          <Submit busy={busy} label="Send request" />
        </form>
      </Modal>
      <Modal
        open={Boolean(cancel)}
        onClose={() => setCancel(null)}
        title="Cancel request"
        description={cancel?.item_name}
      >
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            void act({ action: "cancel", id: cancel?.id, reason: String(f.get("reason")) }).then(
              (ok) => {
                if (ok) setCancel(null);
              },
            );
          }}
        >
          <Field label="Cancellation reason">
            <textarea name="reason" required />
          </Field>
          <Submit busy={false} label="Confirm cancellation" />
        </form>
      </Modal>
    </OpsShell>
  );
}
