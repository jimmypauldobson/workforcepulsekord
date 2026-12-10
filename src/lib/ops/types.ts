export type Role = "admin" | "site" | "ganger" | "yard";
export type RequestStatus = "requested" | "accepted" | "on_the_way" | "delivered" | "cancelled";
export interface Person {
  id: string;
  full_name: string;
  username: string;
  active: boolean;
  role: Role;
  phone?: string | null;
  clocked_in?: boolean;
}
export interface Profile {
  id: string;
  full_name: string;
  username: string;
  active: boolean;
  acknowledged_location_notice_at: string | null;
}
export interface Location {
  id: string;
  name: string;
  type: "site" | "yard";
  client: string | null;
  address: string;
  lat: number | null;
  lng: number | null;
  radius_m: number;
  start_time: string;
  active: boolean;
}
export interface Entry {
  id: string;
  user_id: string;
  full_name: string;
  location_id: string;
  location_name: string;
  clock_in_at: string;
  clock_out_at: string | null;
  in_lat: number | null;
  in_lng: number | null;
  in_accuracy_m: number | null;
  in_distance_m: number | null;
  in_flag: string;
  out_lat: number | null;
  out_lng: number | null;
  out_accuracy_m: number | null;
  out_distance_m: number | null;
  out_flag: string;
  created_by: string;
  source: string;
  voided: boolean;
  void_reason: string | null;
  note: string | null;
}
export interface RequestItem {
  id: string;
  name: string;
  category: string;
  active: boolean;
}
export interface OpsRequest {
  id: string;
  type: "delivery" | "collection";
  location_id: string;
  location_name: string;
  item_id: string | null;
  item_name: string;
  item_text: string | null;
  quantity: string;
  priority: "normal" | "urgent";
  notes: string | null;
  status: RequestStatus;
  requested_by: string;
  full_name: string;
  requested_at: string;
  accepted_at: string | null;
  accepted_by: string | null;
  yard_name: string | null;
  on_the_way_at: string | null;
  delivered_at: string | null;
  needed_by: string | null;
  cancel_reason: string | null;
}
export interface Correction {
  id: string;
  time_entry_id: string;
  field: string;
  old_value: string | null;
  new_value: string | null;
  reason: string;
  corrected_by: string;
  corrected_at: string;
}
export interface Activity {
  id: string;
  user_id: string;
  activity: string;
  note: string | null;
  started_at: string;
  ended_at: string | null;
}
export interface Settings {
  grace_minutes: number;
  break_minutes: number;
  break_after_hours: number;
  default_radius: number;
  default_start: string;
}
export interface Snapshot {
  server_now: string;
  role: Role;
  profile: Profile;
  people: Person[];
  locations: Location[];
  items: RequestItem[];
  entries: Entry[];
  requests: OpsRequest[];
  activities: Activity[];
  corrections: Correction[];
  settings: Settings;
}
