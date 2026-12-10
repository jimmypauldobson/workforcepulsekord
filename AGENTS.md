<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep operations views in focused `components/ops` modules and give every content screen a distinct TanStack route, so navigation and metadata remain explicit.
- Use database RPCs for operational writes and role-filtered snapshots; database transactions own clocking, audit history and status timestamps, so client clocks cannot alter records.
- Store access roles separately from profiles and keep phone numbers in an owner/admin-only table, so safe gang name lists cannot disclose private details.
- Public routes may show clearly labelled read-only example records; signed-in records and all mutations require an active database-validated role, so previews never stand in for live data.
- Privileged user provisioning uses authenticated TanStack server functions and lazy admin-client imports; the first-account function is restricted by an atomic signup trigger, so subsequent public account creation is blocked.
- Import Leaflet only in a lazy client-mounted map module, so browser-only map code cannot execute during server rendering.
- Keep workspace context and its hook separate from the provider component, so React Fast Refresh cannot recreate the context while an older provider remains mounted.
