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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## GhostAi architecture
- Use TanStack Start authenticated server functions and Lovable Cloud RLS for all private operations; the platform uses managed Lovable Auth identities, not auth.users.
- Keep deterministic commercial rules in src/lib/ghost-rules.ts and sender rules in src/lib/sending-rules.ts, and atomic campaign/template writes in database RPCs to avoid partially saved data.
- Never call generative AI APIs or simulate provider sends. The sender address belongs to each campaign (campaigns.sender); there is no global sender, SMTP settings screen or OAuth. A sender counts as authorized only after the provider accepts a real login; the backend then encrypts the app password with SMTP_CREDENTIALS_KEY into the service-role-only smtp_credentials table, one row per user and sender. Never return or log credentials.
- Sending claims are atomic and confirmation recording is service-only; inconclusive provider results remain in sending state to prevent duplicate delivery.
- Theme is a `dark` class on <html>, set before paint from localStorage and mirrored to app_settings.theme; dark-surface components use the --ink and --on-dark tokens so they stay dark in both themes.
