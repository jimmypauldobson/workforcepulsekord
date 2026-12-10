import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
const credentials = z.object({
  full_name: z.string().trim().min(2).max(100),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9._-]{2,40}$/),
  pin: z.string().regex(/^\d{6}$/),
});
export const bootstrapStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { count, error } = await supabaseAdmin
    .from("profiles")
    .select("id", { head: true, count: "exact" });
  if (error) throw new Error("Unable to check workspace setup");
  return { needsSetup: count === 0 };
});
export const createFirstAdmin = createServerFn({ method: "POST" })
  .inputValidator(credentials)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { count, error } = await supabaseAdmin
      .from("profiles")
      .select("id", { count: "exact", head: true });
    if (error || count !== 0)
      throw new Error("Workspace setup is closed. Ask your admin to create an account.");
    const result = await supabaseAdmin.auth.admin.createUser({
      email: `${data.username}@users.kordops.internal`,
      password: data.pin,
      email_confirm: true,
      user_metadata: { full_name: data.full_name },
    });
    if (result.error)
      throw new Error("Unable to create the first admin. The username may already exist.");
    return { ok: true };
  });
const personInput = z.object({
  action: z.enum(["create", "update", "reset_pin"]),
  id: z.string().uuid().optional(),
  full_name: z.string().trim().min(2).max(100),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9._-]{2,40}$/),
  pin: z
    .string()
    .regex(/^\d{6}$/)
    .optional(),
  role: z.enum(["site", "ganger", "yard", "admin"]),
  active: z.boolean(),
  phone: z.string().max(40).optional(),
});
export const managePerson = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(personInput)
  .handler(async ({ data, context }) => {
    const check = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (check.error || !check.data) throw new Error("Only active admins can manage people");
    if (data.id === context.userId && (!data.active || data.role !== "admin"))
      throw new Error("You cannot deactivate or demote your own account");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let id = data.id;
    if (data.action === "create") {
      if (!data.pin) throw new Error("Enter a six-digit PIN");
      const result = await supabaseAdmin.auth.admin.createUser({
        email: `${data.username}@users.kordops.internal`,
        password: data.pin,
        email_confirm: true,
        app_metadata: { ops_managed: true },
        user_metadata: { full_name: data.full_name },
      });
      if (result.error || !result.data.user)
        throw new Error("Could not create user. Check the username is unique.");
      id = result.data.user.id;
    }
    if (!id) throw new Error("Choose a person");
    if (data.action === "reset_pin" && !data.pin) throw new Error("Enter a six-digit PIN");
    if (data.action !== "create" || !data.active) {
      const result = await supabaseAdmin.auth.admin.updateUserById(id, {
        ...(data.pin ? { password: data.pin } : {}),
        ban_duration: data.active ? "none" : "876000h",
      });
      if (result.error) throw new Error(result.error.message);
    }
    const profile = await supabaseAdmin
      .from("profiles")
      .update({ full_name: data.full_name, active: data.active })
      .eq("id", id);
    if (profile.error) throw new Error(profile.error.message);
    const role = await supabaseAdmin.from("user_roles").upsert({ user_id: id, role: data.role });
    if (role.error) throw new Error(role.error.message);
    const phone = await supabaseAdmin
      .from("profile_private")
      .upsert({ user_id: id, phone: data.phone ?? null });
    if (phone.error) throw new Error(phone.error.message);
    return { ok: true };
  });
