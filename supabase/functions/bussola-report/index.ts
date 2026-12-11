import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.112.4";

const projectUrl = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(projectUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const origins = new Set([
  "https://spaziodocentimeuccimattei.github.io",
  "https://spazio-docenti-matteucci.github.io",
]);

function validDay(value: unknown): value is string {
  return typeof value === "string" && (value === "" || (
    /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(`${value}T00:00:00Z`).toJSON()?.slice(0, 10) === value
  ));
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin") ?? "";
  const headers = {
    "Access-Control-Allow-Origin": origins.has(origin) ? origin : "null",
    "Access-Control-Allow-Headers": "content-type, x-orientamento-session",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  };
  const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), {status, headers});
  if (!origins.has(origin)) return reply({error: "Origine non autorizzata."}, 403);
  if (request.method === "OPTIONS") return new Response(null, {status: 204, headers});
  if (request.method !== "POST") return reply({error: "Metodo non consentito."}, 405);

  const token = request.headers.get("x-orientamento-session") ?? "";
  if (!/^[\w-]{32,128}$/.test(token)) return reply({error: "Sessione scaduta. Accedi di nuovo."}, 401);
  try {
    const verifica = await fetch(`${projectUrl}/functions/v1/orientamento`, {
      method: "POST",
      headers: {origin, "Content-Type": "application/json", "x-orientamento-session": token},
      body: JSON.stringify({action: "session"}),
      redirect: "error",
      signal: AbortSignal.timeout(6000),
    });
    if (verifica.status === 401) return reply({error: "Sessione scaduta. Accedi di nuovo."}, 401);
    if (!verifica.ok) return reply({error: "Verifica dell’accesso non disponibile. Riprova."}, 503);
    const sessione = await verifica.json();
    if (sessione.access_level !== "funzione_strumentale") {
      return reply({error: "Accesso riservato alla Funzione Strumentale."}, 403);
    }
  } catch {
    return reply({error: "Verifica dell’accesso non disponibile. Riprova."}, 503);
  }

  let payload;
  try {
    const body = await request.text();
    if (body.length > 500) return reply({error: "Richiesta troppo grande."}, 413);
    payload = JSON.parse(body);
    if (!payload || payload.action !== "report_bussola") throw new Error();
  } catch {
    return reply({error: "Richiesta non valida."}, 400);
  }
  const {dal = "", al = ""} = payload;
  if (!validDay(dal) || !validDay(al) || (dal && al && dal > al)) {
    return reply({error: "Controlla le date."}, 400);
  }

  const {data, error} = await admin.rpc("bussola_report", {p_dal: dal, p_al: al});
  if (error || !data) return reply({error: "Il report non è disponibile. Riprova."}, 503);
  return reply({report: data, dal, al});
});
