import { voiceIds } from "@/lib/proxy";
import { guard } from "@/lib/server";

// The IDs are not secrets, but they are only handed out after the access code.
export async function GET(request: Request) {
  return guard(request) ?? Response.json({ ids: voiceIds(process.env) });
}
