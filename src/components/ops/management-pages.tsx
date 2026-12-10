import { useState, lazy, Suspense, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  Plus,
  Search,
  MapPin,
  Users,
  Package,
  Settings,
  ArrowUpRight,
  LoaderCircle,
  LocateFixed,
  LockKeyhole,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { managePerson } from "@/lib/ops/admin.functions";
import { useOps } from "./ops-context";
import { OpsShell } from "./ops-shell";
import { Field, Modal, PageHeading, Pill, Submit } from "./shared";
import { initials, roleLabel } from "@/lib/ops/utils";
import type { Person, Location, RequestItem } from "@/lib/ops/types";
import { toast } from "sonner";
const SiteMap = lazy(() => import("./site-map"));
function Allowed({ children }: { children: React.ReactNode }) {
  const { snapshot } = useOps();
  return snapshot.role === "admin" ? (
    children
  ) : (
    <p role="alert" className="text-sm text-muted-foreground">
      This page is only available to an admin.
    </p>
  );
}
export function PeoplePage() {
  const { snapshot, refresh, demo } = useOps();
  const [edit, setEdit] = useState<Person | null>(null);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("active");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [reset, setReset] = useState(false);
  const manage = useServerFn(managePerson);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (demo) {
      toast.info("Sign in to manage your workforce");
      return;
    }
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const pin = String(f.get("pin") ?? "");
    try {
      await manage({
        data: {
          action: reset ? "reset_pin" : edit ? "update" : "create",
          ...(edit ? { id: edit.id } : {}),
          full_name: String(f.get("full_name")),
          username: edit?.username ?? String(f.get("username")),
          role: String(f.get("role")) as Person["role"],
          active: f.get("active") === "on",
          phone: String(f.get("phone") ?? ""),
          ...(pin ? { pin } : {}),
        },
      });
      await refresh();
      setOpen(false);
      toast.success(edit ? "Person updated" : "Person added");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save person");
    } finally {
      setBusy(false);
    }
  }
  const people = snapshot.people.filter(
    (p) =>
      (filter === "all" || p.active === (filter === "active")) &&
      (p.full_name + " " + p.username).toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <OpsShell title="People">
      <Allowed>
        <PageHeading title="People" subtitle="The team behind every working day.">
          <Button
            onClick={() => {
              setEdit(null);
              setReset(false);
              setOpen(true);
            }}
          >
            <Plus />
            Add person
          </Button>
        </PageHeading>
        <div className="mb-5 flex flex-wrap justify-between gap-4">
          <div className="flex gap-1 rounded-md border border-border bg-card p-1">
            {["active", "inactive", "all"].map((v) => (
              <Button
                key={v}
                variant={filter === v ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setFilter(v)}
                className="capitalize"
              >
                {v}
              </Button>
            ))}
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
            <input
              aria-label="Search people"
              className="ops-input pl-10"
              placeholder="Search people…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto rounded-md border border-border bg-card">
          <table className="ops-table">
            <thead>
              <tr>
                <th>Team member</th>
                <th>Username</th>
                <th>Role</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {people.map((p) => (
                <tr key={p.id}>
                  <td>
                    <span className="flex items-center gap-3">
                      <span className="avatar">{initials(p.full_name)}</span>
                      <span className="font-semibold">{p.full_name}</span>
                    </span>
                  </td>
                  <td className="text-muted-foreground">{p.username}</td>
                  <td>{roleLabel(p.role)}</td>
                  <td>
                    <Pill tone={p.active ? "success" : "neutral"}>
                      {p.active ? "Active" : "Inactive"}
                    </Pill>
                  </td>
                  <td>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEdit(p);
                        setOpen(true);
                        setReset(false);
                      }}
                    >
                      Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {people.length === 0 && (
            <div className="empty-state">
              <Users />
              No matching people
            </div>
          )}
        </div>
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title={edit ? "Edit person" : "Add person"}
          description="PINs are six digits. No email address is needed."
        >
          <form className="space-y-4" onSubmit={(e) => void save(e)}>
            <Field label="Full name">
              <input name="full_name" defaultValue={edit?.full_name} required />
            </Field>
            <Field label="Username">
              <input
                name="username"
                disabled={Boolean(edit)}
                defaultValue={edit?.username}
                pattern="[a-z0-9._\-]{2,40}"
                required
                autoCapitalize="none"
              />
            </Field>
            <Field label="Role">
              <select name="role" defaultValue={edit?.role ?? "site"}>
                {["site", "ganger", "yard", "admin"].map((r) => (
                  <option key={r} value={r}>
                    {roleLabel(r)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Phone (optional)">
              <input name="phone" defaultValue={edit?.phone ?? ""} type="tel" />
            </Field>
            {(!edit || reset) && (
              <Field label={edit ? "New 6-digit PIN" : "6-digit PIN"}>
                <input
                  name="pin"
                  inputMode="numeric"
                  type="password"
                  pattern="[0-9]{6}"
                  minLength={6}
                  maxLength={6}
                  required
                  autoComplete="new-password"
                />
              </Field>
            )}
            {edit && !reset && (
              <Button type="button" variant="outline" onClick={() => setReset(true)}>
                <LockKeyhole />
                Reset PIN
              </Button>
            )}
            <label className="flex min-h-12 items-center gap-3 text-sm">
              <input
                name="active"
                type="checkbox"
                defaultChecked={edit?.active ?? true}
                className="size-5 accent-primary"
              />
              Active team member
            </label>
            <Submit busy={busy} label={edit ? "Save person" : "Create person"} />
          </form>
        </Modal>
      </Allowed>
    </OpsShell>
  );
}
export function SitesPage() {
  const { snapshot, demo, refresh } = useOps();
  const [edit, setEdit] = useState<Location | null>(null);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("active");
  const [busy, setBusy] = useState(false);
  const [geoBusy, setGeoBusy] = useState(false);
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [radius, setRadius] = useState(200);
  const [address, setAddress] = useState("");
  const [results, setResults] = useState<{ display_name: string; lat: string; lon: string }[]>([]);
  function start(l: Location | null) {
    setEdit(l);
    setLat(l?.lat ?? null);
    setLng(l?.lng ?? null);
    setRadius(l?.radius_m ?? snapshot.settings.default_radius);
    setAddress(l?.address ?? "");
    setResults([]);
    setOpen(true);
  }
  async function searchAddress() {
    if (address.trim().length < 4) return;
    setGeoBusy(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&countrycodes=gb&limit=4&q=${encodeURIComponent(address)}`,
      );
      if (!response.ok) throw new Error();
      const rows = (await response.json()) as typeof results;
      setResults(rows);
      if (rows.length === 0) toast.info("No addresses found. Try a postcode or drag the map pin.");
    } catch {
      toast.error("Address search is unavailable. You can drag the map pin instead.");
    } finally {
      setGeoBusy(false);
    }
  }
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (demo) {
      toast.info("Sign in to save a site");
      return;
    }
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const values = {
      name: String(f.get("name")),
      client: String(f.get("client")) || null,
      address,
      lat,
      lng,
      radius_m: radius,
      start_time: String(f.get("start_time")),
      active: f.get("active") === "on",
      type: edit?.type ?? "site",
    };
    const result = edit
      ? await supabase.from("locations").update(values).eq("id", edit.id)
      : await supabase.from("locations").insert(values);
    setBusy(false);
    if (result.error) toast.error(result.error.message);
    else {
      await refresh();
      setOpen(false);
      toast.success("Site saved");
    }
  }
  return (
    <OpsShell title="Sites">
      <Allowed>
        <PageHeading title="Sites & yard" subtitle="The right place for every team.">
          <Button onClick={() => start(null)}>
            <Plus />
            Add site
          </Button>
        </PageHeading>
        <div className="mb-6 flex w-fit gap-1 rounded-md border border-border bg-card p-1">
          {["active", "inactive", "all"].map((v) => (
            <Button
              key={v}
              size="sm"
              className="capitalize"
              variant={filter === v ? "secondary" : "ghost"}
              onClick={() => setFilter(v)}
            >
              {v}
            </Button>
          ))}
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {snapshot.locations
            .filter((l) => filter === "all" || l.active === (filter === "active"))
            .map((l) => (
              <article className="location-card p-5" key={l.id}>
                <div className="mb-5 flex items-start justify-between">
                  <span className="flex size-10 items-center justify-center rounded-md bg-info-soft text-primary">
                    <MapPin className="size-5" />
                  </span>
                  <Pill tone={l.active ? "success" : "neutral"}>
                    {l.active ? "Active" : "Inactive"}
                  </Pill>
                </div>
                <h2 className="text-lg font-semibold">{l.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {l.client ?? "Yard operations"}
                </p>
                <p className="mt-4 min-h-10 text-xs text-muted-foreground">
                  {l.address || "Address not yet set"}
                </p>
                <div className="my-4 flex justify-between border-t border-border pt-4 text-xs">
                  <span>Starts {l.start_time.slice(0, 5)}</span>
                  <span>{l.radius_m}m radius</span>
                </div>
                {l.lat === null && <p className="mb-3 text-xs text-warning">Pin needs to be set</p>}
                <Button variant="outline" className="w-full" onClick={() => start(l)}>
                  Edit {l.type === "yard" ? "yard" : "site"}
                  <ArrowUpRight />
                </Button>
              </article>
            ))}
        </div>
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title={edit ? `Edit ${edit.name}` : "Add site"}
          description="Set the site location, start time and clocking radius."
        >
          <form className="space-y-4" onSubmit={(e) => void save(e)}>
            <Field label="Site name">
              <input name="name" defaultValue={edit?.name} required />
            </Field>
            <Field label="Client (optional)">
              <input name="client" defaultValue={edit?.client ?? ""} />
            </Field>
            <Field label="Address">
              <input value={address} onChange={(e) => setAddress(e.target.value)} required />
            </Field>
            <Button
              variant="outline"
              type="button"
              disabled={geoBusy}
              onClick={() => void searchAddress()}
            >
              {geoBusy ? <LoaderCircle className="animate-spin" /> : <Search />}Find address
            </Button>
            {results.map((r, i) => (
              <Button
                key={i}
                type="button"
                variant="outline"
                size="touch"
                className="w-full whitespace-normal text-left text-xs"
                onClick={() => {
                  setLat(Number(r.lat));
                  setLng(Number(r.lon));
                  setAddress(r.display_name);
                  setResults([]);
                }}
              >
                {r.display_name}
              </Button>
            ))}
            <Suspense fallback={<div className="map-surface bg-muted" />}>
              <SiteMap
                lat={lat}
                lng={lng}
                radius={radius}
                onMove={(a, b) => {
                  setLat(a);
                  setLng(b);
                }}
              />
            </Suspense>
            <div className="form-grid">
              <Field label="Radius (metres)">
                <input
                  type="number"
                  min={1}
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  required
                />
              </Field>
              <Field label="Normal start time">
                <input
                  name="start_time"
                  type="time"
                  defaultValue={(edit?.start_time ?? snapshot.settings.default_start).slice(0, 5)}
                  required
                />
              </Field>
            </div>
            <label className="flex min-h-12 items-center gap-3 text-sm">
              <input
                name="active"
                type="checkbox"
                defaultChecked={edit?.active ?? true}
                className="size-5 accent-primary"
              />
              Active site
            </label>
            <Submit busy={busy} label="Save site" />
          </form>
        </Modal>
      </Allowed>
    </OpsShell>
  );
}
export function ItemsPage() {
  const { snapshot, demo, refresh } = useOps();
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<RequestItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("All");
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (demo) {
      toast.info("Sign in to edit the catalogue");
      return;
    }
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const values = {
      name: String(f.get("name")),
      category: String(f.get("category")),
      active: f.get("active") === "on",
    };
    const result = edit
      ? await supabase.from("request_items").update(values).eq("id", edit.id)
      : await supabase.from("request_items").insert(values);
    setBusy(false);
    if (result.error) toast.error(result.error.message);
    else {
      await refresh();
      setOpen(false);
      toast.success("Catalogue updated");
    }
  }
  return (
    <OpsShell title="Request items">
      <Allowed>
        <PageHeading
          title="Request items"
          subtitle="The tools, plant and materials your sites need."
        >
          <Button
            onClick={() => {
              setEdit(null);
              setOpen(true);
            }}
          >
            <Plus />
            Add item
          </Button>
        </PageHeading>
        <div className="mb-6 flex flex-wrap gap-2">
          {["All", "Plant", "Tools", "Materials", "Fuel", "Other"].map((c) => (
            <Button
              variant={filter === c ? "default" : "outline"}
              key={c}
              onClick={() => setFilter(c)}
            >
              {c}
            </Button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {snapshot.items
            .filter((i) => filter === "All" || i.category === filter)
            .map((i) => (
              <article key={i.id} className="request-card">
                <div className="mb-4 flex justify-between">
                  <Package className="size-5 text-primary" />
                  <Pill tone={i.active ? "success" : "neutral"}>
                    {i.active ? "Active" : "Inactive"}
                  </Pill>
                </div>
                <h2 className="text-sm font-semibold">{i.name}</h2>
                <p className="mt-2 text-xs text-muted-foreground">{i.category}</p>
                <Button
                  variant="outline"
                  className="mt-5 w-full"
                  onClick={() => {
                    setEdit(i);
                    setOpen(true);
                  }}
                >
                  Edit item
                </Button>
              </article>
            ))}
        </div>
        <Modal open={open} onClose={() => setOpen(false)} title={edit ? "Edit item" : "Add item"}>
          <form onSubmit={(e) => void save(e)} className="space-y-4">
            <Field label="Item name">
              <input name="name" defaultValue={edit?.name} required />
            </Field>
            <Field label="Category">
              <select name="category" defaultValue={edit?.category ?? "Tools"}>
                {["Plant", "Tools", "Materials", "Fuel", "Other"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <label className="flex min-h-12 items-center gap-3 text-sm">
              <input
                name="active"
                defaultChecked={edit?.active ?? true}
                type="checkbox"
                className="size-5 accent-primary"
              />
              Active item
            </label>
            <Submit busy={busy} />
          </form>
        </Modal>
      </Allowed>
    </OpsShell>
  );
}
export function SettingsPage() {
  const { snapshot, demo, refresh } = useOps();
  const [busy, setBusy] = useState(false);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (demo) {
      toast.info("Sign in to change settings");
      return;
    }
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const result = await supabase
      .from("settings")
      .update({
        grace_minutes: Number(f.get("grace")),
        break_minutes: Number(f.get("break")),
        break_after_hours: Number(f.get("after")),
        default_radius: Number(f.get("radius")),
        default_start: String(f.get("start")),
      })
      .eq("id", true);
    setBusy(false);
    if (result.error) toast.error(result.error.message);
    else {
      await refresh();
      toast.success("Settings saved");
    }
  }
  return (
    <OpsShell title="Settings">
      <Allowed>
        <PageHeading title="Workspace settings" subtitle="The working-day rules for your team." />
        <form onSubmit={(e) => void save(e)} className="max-w-2xl space-y-8">
          <section className="border-b border-border pb-8">
            <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold">
              <Settings className="size-5" />
              Clocking rules
            </h2>
            <div className="form-grid">
              <Field label="Late arrival grace (minutes)">
                <input
                  name="grace"
                  type="number"
                  min={0}
                  defaultValue={snapshot.settings.grace_minutes}
                  required
                />
              </Field>
              <Field label="Default start time">
                <input
                  name="start"
                  type="time"
                  defaultValue={snapshot.settings.default_start.slice(0, 5)}
                  required
                />
              </Field>
              <Field label="Default site radius (metres)">
                <input
                  name="radius"
                  type="number"
                  min={1}
                  defaultValue={snapshot.settings.default_radius}
                  required
                />
              </Field>
            </div>
          </section>
          <section className="border-b border-border pb-8">
            <h2 className="mb-5 text-lg font-semibold">Unpaid breaks</h2>
            <div className="form-grid">
              <Field label="Deducted break (minutes)">
                <input
                  name="break"
                  type="number"
                  min={0}
                  defaultValue={snapshot.settings.break_minutes}
                  required
                />
              </Field>
              <Field label="Deduct only over (worked hours)">
                <input
                  name="after"
                  type="number"
                  min={0}
                  step="0.25"
                  defaultValue={snapshot.settings.break_after_hours}
                  required
                />
              </Field>
            </div>
          </section>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <LockKeyhole className="size-4" />
            Dates and times use Europe/London.
          </div>
          <Submit busy={busy} />
        </form>
      </Allowed>
    </OpsShell>
  );
}
