import { useState, type FormEvent, lazy, Suspense } from "react";
import { MapPin, ShieldAlert, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOps } from "./ops-context";
import { Modal, Field, Submit, Pill } from "./shared";
import { clockTime, londonInput, fromLondonInput, prettyDate, londonDay } from "@/lib/ops/utils";
import type { Entry } from "@/lib/ops/types";
const SiteMap = lazy(() => import("./site-map"));
export function EntryDetails({ entry, onClose }: { entry: Entry | null; onClose: () => void }) {
  const { snapshot, act, demo } = useOps();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!entry) return null;
  const loc = snapshot.locations.find((l) => l.id === entry.location_id);
  const history = snapshot.corrections.filter((c) => c.time_entry_id === entry.id);
  async function correct(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!entry) return;
    setBusy(true);
    const form = new FormData(e.currentTarget);
    const changes: Record<string, string | null> = {};
    const cin = String(form.get("clock_in_at"));
    const cout = String(form.get("clock_out_at"));
    const location = String(form.get("location_id"));
    if (cin !== londonInput(entry.clock_in_at)) changes["clock_in_at"] = fromLondonInput(cin);
    if (cout !== (entry.clock_out_at ? londonInput(entry.clock_out_at) : ""))
      changes["clock_out_at"] = cout ? fromLondonInput(cout) : null;
    if (location !== entry.location_id) changes["location_id"] = location;
    const ok = await act({
      action: "correct",
      id: entry.id,
      changes,
      reason: String(form.get("reason")),
    });
    setBusy(false);
    if (ok) {
      setEditing(false);
      onClose();
    }
  }
  return (
    <Modal
      open
      onClose={onClose}
      title={entry.full_name}
      description={`${prettyDate(londonDay(entry.clock_in_at))} · ${entry.location_name}`}
    >
      <div className="flex flex-wrap gap-2">
        <Pill tone="success">In {clockTime(entry.clock_in_at)}</Pill>
        <Pill>Out {clockTime(entry.clock_out_at)}</Pill>
        {history.length > 0 && <Pill tone="info">Edited</Pill>}
        {entry.voided && <Pill tone="danger">Voided</Pill>}
      </div>
      {entry.in_flag !== "none" && (
        <div className="rounded-md bg-warning-soft p-4 text-sm text-warning">
          <p className="flex items-center gap-2 font-semibold">
            <ShieldAlert className="size-4" />
            {entry.in_flag === "no_location" ? "Location unavailable" : "Clocked in away from site"}
          </p>
          <p className="mt-2">
            {entry.in_flag === "no_location"
              ? "Location was denied or could not be found. Clock-in was allowed."
              : `${Math.round(entry.in_distance_m ?? 0)}m from the site · GPS accuracy ±${Math.round(entry.in_accuracy_m ?? 0)}m`}
          </p>
        </div>
      )}
      {loc?.lat !== null && loc?.lng !== null && loc && (
        <Suspense fallback={<div className="map-surface bg-muted" />}>
          <SiteMap
            lat={loc.lat}
            lng={loc.lng}
            radius={loc.radius_m}
            captured={
              entry.in_lat !== null && entry.in_lng !== null
                ? { lat: entry.in_lat, lng: entry.in_lng }
                : undefined
            }
          />
        </Suspense>
      )}
      {editing ? (
        <form onSubmit={(e) => void correct(e)} className="space-y-4">
          <Field label="Clock in (London time)">
            <input
              name="clock_in_at"
              type="datetime-local"
              defaultValue={londonInput(entry.clock_in_at)}
              required
            />
          </Field>
          <Field label="Clock out (London time)">
            <input
              name="clock_out_at"
              type="datetime-local"
              defaultValue={entry.clock_out_at ? londonInput(entry.clock_out_at) : ""}
            />
          </Field>
          <Field label="Site">
            <select name="location_id" defaultValue={entry.location_id}>
              {snapshot.locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Reason for correction">
            <textarea name="reason" required placeholder="Why is this entry being corrected?" />
          </Field>
          <Submit busy={busy} label="Save correction" />
        </form>
      ) : (
        snapshot.role === "admin" && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setEditing(true)} className="flex-1">
              Correct entry
            </Button>
            {!entry.voided && (
              <Button
                variant="outline"
                onClick={() => {
                  const reason = window.prompt("Reason for voiding this entry (required)");
                  if (reason)
                    void act({ action: "void", id: entry.id, reason }).then((ok) => {
                      if (ok) onClose();
                    });
                }}
              >
                Void entry
              </Button>
            )}
          </div>
        )
      )}
      {entry.void_reason && (
        <p className="text-sm text-muted-foreground">Void reason: {entry.void_reason}</p>
      )}
      {history.length > 0 && (
        <div className="space-y-3 border-t border-border pt-4">
          <h3 className="text-sm font-semibold">Correction history</h3>
          {history.map((c) => (
            <div key={c.id} className="text-xs">
              <p className="font-medium">
                {c.field.replaceAll("_", " ")} · {clockTime(c.corrected_at)}
              </p>
              <p className="mt-1 text-muted-foreground">
                {c.old_value ?? "—"} → {c.new_value ?? "—"}
              </p>
              <p className="mt-1">{c.reason}</p>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
