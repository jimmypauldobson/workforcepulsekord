// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { asUser, createUser, testDb } from "./db";
let db: PGlite;
let admin: string;
let siteId: string;
async function person(name: string, role: string) {
  const { rows } = await db.query<{ id: string }>(
    "insert into auth.users(email,raw_app_meta_data) values($1,'{\"ops_managed\":true}') returning id",
    [`${name}@users.kordops.internal`],
  );
  const id = rows[0]?.id;
  if (!id) throw new Error("Missing test person");
  await db.query("update public.user_roles set role=$2 where user_id=$1", [id, role]);
  return id;
}
const action = (id: string, p: object) =>
  asUser(db, id, (tx) =>
    tx.query("select public.ops_action($1::jsonb) as result", [JSON.stringify(p)]),
  );
beforeAll(async () => {
  db = await testDb();
  admin = await createUser(db, "kevin@users.kordops.internal");
  const { rows } = await db.query<{ id: string }>(
    "insert into public.locations(name,type,lat,lng,radius_m) values('Oakfield Road','site',51.27,.51,200) returning id",
  );
  siteId = rows[0]?.id ?? "";
});
describe("Only the first account can register publicly", () => {
  it("The first account becomes an admin", async () => {
    const { rows } = await db.query("select role from public.user_roles where user_id=$1", [admin]);
    expect(rows[0]).toEqual({ role: "admin" });
  });
  it("A second public sign-up is refused", async () => {
    await expect(createUser(db, "visitor@users.kordops.internal")).rejects.toThrow(
      "Public registration is closed",
    );
  });
});
describe("Clocking times come from the database and are never device times", () => {
  it("A device-supplied clock-in time is ignored", async () => {
    const worker = await person("worker", "site");
    await action(worker, {
      action: "clock_in",
      location_id: siteId,
      clock_in_at: "2001-01-01T07:00:00Z",
      lat: 51.27,
      lng: 0.51,
      accuracy: 5,
    });
    const { rows } = await db.query<{ year: number }>(
      "select extract(year from clock_in_at)::int as year from public.time_entries where user_id=$1",
      [worker],
    );
    expect(rows[0]?.year).not.toBe(2001);
  });
  it("A worker cannot have two open clock-ins", async () => {
    const worker = await person("double", "site");
    await action(worker, { action: "clock_in", location_id: siteId });
    await expect(action(worker, { action: "clock_in", location_id: siteId })).rejects.toThrow();
  });
});
describe("Clock-ins are never blocked by location checks", () => {
  it("A clock-in without location is allowed and marked no location", async () => {
    const worker = await person("nolocation", "site");
    await action(worker, { action: "clock_in", location_id: siteId });
    const { rows } = await db.query("select in_flag from public.time_entries where user_id=$1", [
      worker,
    ]);
    expect(rows[0]).toEqual({ in_flag: "no_location" });
  });
  it("A clock-in more than radius plus accuracy away is marked away from site", async () => {
    const worker = await person("away", "site");
    await action(worker, {
      action: "clock_in",
      location_id: siteId,
      lat: 51.28,
      lng: 0.51,
      accuracy: 10,
    });
    const { rows } = await db.query("select in_flag from public.time_entries where user_id=$1", [
      worker,
    ]);
    expect(rows[0]).toEqual({ in_flag: "away_from_site" });
  });
});
describe("Who can raise and move requests", () => {
  it("A site operative cannot raise a request", async () => {
    const worker = await person("requester", "site");
    await expect(
      action(worker, {
        action: "request",
        type: "delivery",
        location_id: siteId,
        item_text: "Sand",
        quantity: "1",
      }),
    ).rejects.toThrow("Only gangers and admins can raise requests");
  });
  it("A yard user can move a request only one step forward", async () => {
    const ganger = await person("ganger", "ganger");
    const yard = await person("yard", "yard");
    await action(ganger, {
      action: "request",
      type: "delivery",
      location_id: siteId,
      item_text: "Sand",
      quantity: "1",
    });
    const { rows } = await db.query<{ id: string }>(
      "select id from public.requests where requested_by=$1",
      [ganger],
    );
    await expect(
      action(yard, { action: "request_status", id: rows[0]?.id, status: "delivered" }),
    ).rejects.toThrow("Move the request forward one step");
  });
  it("The requester cannot cancel an on-the-way request", async () => {
    const ganger = await person("cancelgang", "ganger");
    const yard = await person("cancelyard", "yard");
    await action(ganger, {
      action: "request",
      type: "delivery",
      location_id: siteId,
      item_text: "Fuel",
      quantity: "40 litres",
    });
    const { rows } = await db.query<{ id: string }>(
      "select id from public.requests where requested_by=$1",
      [ganger],
    );
    const id = rows[0]?.id;
    await action(yard, { action: "request_status", id, status: "accepted" });
    await action(yard, { action: "request_status", id, status: "on_the_way" });
    await expect(
      action(ganger, { action: "cancel", id, reason: "No longer needed" }),
    ).rejects.toThrow("Cancellation needs a reason");
  });
  it("The yard progresses a request through each state with database timestamps", async () => {
    const ganger = await person("deliverygang", "ganger");
    const yard = await person("deliveryyard", "yard");
    await action(ganger, {
      action: "request",
      type: "delivery",
      location_id: siteId,
      item_text: "Cement",
      quantity: "4 bags",
      needed: "hour",
    });
    const { rows } = await db.query<{ id: string }>(
      "select id from public.requests where requested_by=$1",
      [ganger],
    );
    const id = rows[0]?.id;
    for (const status of ["accepted", "on_the_way", "delivered"])
      await action(yard, {
        action: "request_status",
        id,
        status,
        delivered_at: "2000-01-01T00:00:00Z",
      });
    const result = await db.query<{ status: string; valid: boolean; hour: boolean }>(
      "select status, accepted_at is not null and on_the_way_at is not null and delivered_at is not null as valid,needed_by=requested_at+interval '1 hour' as hour from public.requests where id=$1",
      [id],
    );
    expect(result.rows[0]).toEqual({ status: "delivered", valid: true, hour: true });
  });
});
describe("Time corrections are audited and records cannot be deleted", () => {
  it("A correction without a reason is refused", async () => {
    const worker = await person("corrected", "site");
    await action(worker, { action: "clock_in", location_id: siteId });
    const { rows } = await db.query<{ id: string }>(
      "select id from public.time_entries where user_id=$1",
      [worker],
    );
    await expect(
      action(admin, {
        action: "correct",
        id: rows[0]?.id,
        changes: { clock_in_at: "2026-11-27T07:30:00Z" },
        reason: "",
      }),
    ).rejects.toThrow("A reason is required");
  });
  it("A signed-in worker cannot delete a time entry", async () => {
    const worker = await person("deleter", "site");
    await action(worker, { action: "clock_in", location_id: siteId });
    await asUser(db, worker, (tx) =>
      tx.query("delete from public.time_entries where user_id=$1", [worker]),
    );
    const { rows } = await db.query(
      "select count(*)::int as count from public.time_entries where user_id=$1",
      [worker],
    );
    expect(rows[0]).toEqual({ count: 1 });
  });
  it("An admin correction keeps the old value and required reason", async () => {
    const worker = await person("audit", "site");
    await action(worker, { action: "clock_in", location_id: siteId });
    const { rows } = await db.query<{ id: string }>(
      "select id from public.time_entries where user_id=$1",
      [worker],
    );
    await action(admin, {
      action: "correct",
      id: rows[0]?.id,
      changes: { location_id: siteId },
      reason: "Correct site confirmed",
    });
    const result = await db.query<{ reason: string; old_value: string; new_value: string }>(
      "select reason,old_value,new_value from public.time_entry_corrections where time_entry_id=$1",
      [rows[0]?.id],
    );
    expect(result.rows[0]).toEqual({
      reason: "Correct site confirmed",
      old_value: siteId,
      new_value: siteId,
    });
  });
});
describe("Deactivated users lose access", () => {
  it("A deactivated worker cannot clock in", async () => {
    const worker = await person("inactive", "site");
    await db.query("update public.profiles set active=false where id=$1", [worker]);
    await expect(action(worker, { action: "clock_in", location_id: siteId })).rejects.toThrow(
      "Sign in with an active account",
    );
  });
});
describe("A site switch closes one entry and opens the next together", () => {
  it("A worker switching site keeps exactly one open entry", async () => {
    const worker = await person("switcher", "site");
    await action(worker, { action: "clock_in", location_id: siteId });
    await action(worker, { action: "switch", location_id: siteId });
    const { rows } = await db.query(
      "select count(*)::int as total,count(*) filter(where clock_out_at is null)::int as open from public.time_entries where user_id=$1",
      [worker],
    );
    expect(rows[0]).toEqual({ total: 2, open: 1 });
  });
});
describe("Location privacy is acknowledged only once", () => {
  it("A second acknowledgement keeps the first database timestamp", async () => {
    const worker = await person("notice", "site");
    await action(worker, { action: "notice" });
    const first = await db.query(
      "select acknowledged_location_notice_at from public.profiles where id=$1",
      [worker],
    );
    await action(worker, { action: "notice" });
    const second = await db.query(
      "select acknowledged_location_notice_at from public.profiles where id=$1",
      [worker],
    );
    expect(second.rows).toEqual(first.rows);
  });
});

describe("Gangers can clock in only active site workers and gangers", () => {
  it("A ganger cannot clock in a yard worker", async () => {
    const ganger = await person("gangboss", "ganger");
    const yard = await person("gangyard", "yard");
    await expect(
      action(ganger, { action: "gang_in", location_id: siteId, user_ids: [yard] }),
    ).rejects.toThrow("Choose site workers or gangers");
  });
});
