import type { Snapshot, Role, RequestStatus } from "./types";
export function demoSnapshot(): Snapshot {
  const day = "2026-11-27";
  const time = (v: string) => `${day}T${v}:00Z`;
  const locations = [
    {
      id: "l1",
      name: "Oakfield Road",
      client: "Persimmon Homes",
      address: "Oakfield Road, Maidstone",
      lat: 51.27,
      lng: 0.51,
      type: "site" as const,
    },
    {
      id: "l2",
      name: "The Grange",
      client: "Bellway Homes",
      address: "The Grange, Ashford",
      lat: 51.15,
      lng: 0.88,
      type: "site" as const,
    },
    {
      id: "l3",
      name: "Riverside Development",
      client: "Redrow",
      address: "Riverside, Canterbury",
      lat: 51.28,
      lng: 1.08,
      type: "site" as const,
    },
    {
      id: "l4",
      name: "Kord Yard",
      client: null,
      address: "Maidstone, Kent",
      lat: 51.25,
      lng: 0.52,
      type: "yard" as const,
    },
  ].map((l) => ({ ...l, radius_m: 200, start_time: "07:30", active: true }));
  const names = [
    "James Mitchell",
    "Daniel Wilson",
    "Mark Thompson",
    "Ryan Cooper",
    "Tom Harris",
    "Luke Anderson",
    "Sam Roberts",
    "Ben Taylor",
    "Jack Williams",
    "Adam Clark",
    "Chris Evans",
    "Michael Brown",
    "David Walker",
    "Paul Turner",
    "Steve Martin",
    "Lee Johnson",
    "Matthew Scott",
    "Rob Lewis",
    "Joe Parker",
    "Charlie White",
    "Alex Wright",
    "Nathan Hall",
  ];
  const people = names.map((full_name, i) => ({
    id: `p${i}`,
    full_name,
    username: full_name.toLowerCase().replace(" ", "."),
    active: true,
    role: (i === 0 || i === 5 || i === 10 ? "ganger" : i >= 14 && i < 18 ? "yard" : "site") as Role,
  }));
  const entries = people.slice(0, 18).map((p, i) => {
    const l = locations[i < 5 ? 0 : i < 10 ? 1 : i < 14 ? 2 : 3];
    return {
      id: `e${i}`,
      user_id: p.id,
      full_name: p.full_name,
      location_id: l?.id ?? "l1",
      location_name: l?.name ?? "Oakfield Road",
      clock_in_at: time(
        i === 3
          ? "07:48"
          : i === 7
            ? "07:44"
            : i === 12
              ? "07:46"
              : `07:${String(22 + (i % 12)).padStart(2, "0")}`,
      ),
      clock_out_at: null,
      in_lat: l?.lat ?? null,
      in_lng: l?.lng ?? null,
      in_accuracy_m: 12,
      in_distance_m: i === 3 ? 385 : 28,
      in_flag: i === 3 ? "away_from_site" : i === 12 ? "no_location" : "none",
      out_lat: null,
      out_lng: null,
      out_accuracy_m: null,
      out_distance_m: null,
      out_flag: "none",
      created_by: p.id,
      source: "self",
      voided: false,
      void_reason: null,
      note: null,
    };
  });
  const items = [
    "Breaker",
    "Whacker plate",
    "Disc cutter / cut-off saw",
    "Mini digger",
    "Dumper",
    "Roller",
    "Generator",
    "Fuel",
    "Sand",
    "Cement",
    "MOT Type 1",
    "Kerbs",
    "Drainage pipes",
    "Manhole covers",
    "Other",
  ].map((name, i) => ({
    id: `i${i}`,
    name,
    category:
      i < 3 ? "Tools" : i < 7 ? "Plant" : i === 7 ? "Fuel" : i === 14 ? "Other" : "Materials",
    active: true,
  }));
  const requests = [
    { site: 0, item: 0, qty: "1", when: "10:24", status: "requested", urgent: true, by: 0 },
    {
      site: 1,
      item: 10,
      qty: "8 tonnes",
      when: "10:38",
      status: "requested",
      urgent: false,
      by: 5,
    },
    { site: 2, item: 1, qty: "1", when: "09:55", status: "on_the_way", urgent: false, by: 10 },
    { site: 0, item: 7, qty: "40 litres", when: "10:05", status: "accepted", urgent: false, by: 0 },
    { site: 1, item: 2, qty: "1", when: "10:46", status: "requested", urgent: false, by: 5 },
    { site: 2, item: 11, qty: "24", when: "08:12", status: "delivered", urgent: false, by: 10 },
  ].map((q, i) => ({
    id: `r${i}`,
    type: "delivery" as const,
    location_id: locations[q.site]?.id ?? "l1",
    location_name: locations[q.site]?.name ?? "",
    item_id: items[q.item]?.id ?? null,
    item_name: items[q.item]?.name ?? "",
    item_text: null,
    quantity: q.qty,
    priority: (q.urgent ? "urgent" : "normal") as "urgent" | "normal",
    notes: q.urgent ? "Needed for the drainage run." : "",
    status: q.status as RequestStatus,
    requested_by: `p${q.by}`,
    full_name: people[q.by]?.full_name ?? "",
    requested_at: time(q.when),
    accepted_at: q.status === "requested" ? null : time(i === 5 ? "08:20" : "10:02"),
    accepted_by: q.status === "requested" ? null : "p14",
    yard_name: q.status === "requested" ? null : "Steve Martin",
    on_the_way_at:
      q.status === "on_the_way" || q.status === "delivered"
        ? time(i === 5 ? "08:35" : "10:15")
        : null,
    delivered_at: q.status === "delivered" ? time("08:54") : null,
    needed_by: time(q.urgent ? "10:45" : "12:00"),
    cancel_reason: null,
  }));
  return {
    server_now: time("11:18"),
    role: "admin",
    profile: {
      id: "admin",
      full_name: "Kevin Ord",
      username: "kevin",
      active: true,
      acknowledged_location_notice_at: time("07:00"),
    },
    people,
    locations,
    entries,
    items,
    requests,
    activities: [
      {
        id: "a1",
        user_id: "p15",
        activity: "Loading / unloading",
        note: null,
        started_at: time("10:30"),
        ended_at: null,
      },
      {
        id: "a2",
        user_id: "p16",
        activity: "Plant maintenance",
        note: null,
        started_at: time("09:00"),
        ended_at: null,
      },
      {
        id: "a3",
        user_id: "p17",
        activity: "Moving stock",
        note: null,
        started_at: time("10:00"),
        ended_at: null,
      },
    ],
    corrections: [],
    settings: {
      grace_minutes: 10,
      break_minutes: 30,
      break_after_hours: 6,
      default_radius: 200,
      default_start: "07:30",
    },
  };
}
