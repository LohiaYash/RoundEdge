import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 })
  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? ""
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  const authHeader = request.headers.get("Authorization") ?? ""
  if (!supabaseUrl || !anonKey || !serviceKey) return Response.json({ error: "Portal invitation service is not configured." }, { status: 503 })
  const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } })
  const { data: { user } } = await userClient.auth.getUser()
  if (!user) return Response.json({ error: "Authentication required." }, { status: 401 })
  const adminClient = createClient(supabaseUrl, serviceKey)
  const { data: owner } = await adminClient.from("admin_profiles").select("is_admin").eq("id", user.id).maybeSingle()
  if (!owner?.is_admin) return Response.json({ error: "Owner access required." }, { status: 403 })
  const body = await request.json() as { email?: string; type?: "client" | "vendor"; recordId?: string }
  if (!body.email || !body.type || !body.recordId) return Response.json({ error: "Email, portal type and linked record are required." }, { status: 400 })
  // Keep the invite callback on the deployed app even when PUBLIC_SITE_URL is not configured.
  const redirectTo = `${Deno.env.get("PUBLIC_SITE_URL") ?? "https://roundedge-homepage.vercel.app"}/portal`
  const invited = await adminClient.auth.admin.inviteUserByEmail(body.email, { redirectTo })
  if (invited.error || !invited.data.user) return Response.json({ error: invited.error?.message ?? "Invitation failed." }, { status: 400 })
  const table = body.type === "client" ? "client_user_links" : "vendor_user_links"
  const column = body.type === "client" ? "client_id" : "vendor_id"
  const link = await adminClient.from(table).upsert({ user_id: invited.data.user.id, [column]: body.recordId })
  if (link.error) return Response.json({ error: link.error.message }, { status: 400 })
  return Response.json({ ok: true })
})
