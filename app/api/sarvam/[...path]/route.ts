import { authorize } from "@/lib/proxy";
import { guard } from "@/lib/server";

const UPSTREAM = "https://apps.sarvam.ai/api/app-runtime/";

export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const refused = guard(request);
  if (refused) return refused;
  const { path } = await params;
  const decision = authorize(path, request.headers.get("x-access-code"), process.env);
  if (!decision.ok) return Response.json({ error: decision.error }, { status: decision.status });

  const incoming = new URL(request.url).searchParams;
  const query = new URLSearchParams();
  for (const name of ["interaction_type", "version"]) {
    const value = incoming.get(name);
    if (value) query.set(name, value);
  }
  const upstream = await fetch(`${UPSTREAM}${decision.path}?${query}`, {
    headers: { "X-API-Key": decision.key },
    cache: "no-store",
  });
  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
