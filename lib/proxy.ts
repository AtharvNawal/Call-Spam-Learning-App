// Who may use the server, and what the browser may ask Sarvam for.
export type Env = Record<string, string | undefined>;
export type Refusal = { ok: false; status: number; error: "off" | "code" | "setup" | "notfound" };

/** `limit` is how many requests one address may make in 10 minutes. */
export function checkAccess(accessCode: string | null, env: Env): { ok: true; limit: number } | Refusal {
  const open = env.DEMO_PUBLIC === "true";
  if (env.DEMO_ENABLED === "false") return { ok: false, status: 503, error: "off" };
  if (!env.SARVAM_API_KEY || (!env.DEMO_ACCESS_CODE && !open)) return { ok: false, status: 503, error: "setup" };
  if (!accessCode && open) return { ok: true, limit: 90 };
  if (!accessCode || accessCode !== env.DEMO_ACCESS_CODE) return { ok: false, status: 403, error: "code" };
  return { ok: true, limit: 300 };
}

export function voiceIds(env: Env) {
  const ids = {
    orgId: env.SARVAM_ORG_ID ?? "",
    workspaceId: env.SARVAM_WORKSPACE_ID ?? "",
    maleAppId: env.SARVAM_APP_ID_MALE ?? "",
    femaleAppId: env.SARVAM_APP_ID_FEMALE ?? "",
  };
  return Object.values(ids).every(Boolean) ? ids : null;
}
export type VoiceIds = NonNullable<ReturnType<typeof voiceIds>>;

/** The SDK needs one request only: GET orgs/{org}/workspaces/{ws}/apps/{app}/url */
export function authorize(segments: string[], accessCode: string | null, env: Env) {
  const access = checkAccess(accessCode, env);
  if (!access.ok) return access;
  const ids = voiceIds(env);
  if (!ids) return { ok: false, status: 503, error: "setup" } as const;

  const [orgs, org, workspaces, workspace, apps, app, url, ...rest] = segments;
  const allowed =
    rest.length === 0 &&
    orgs === "orgs" &&
    org === ids.orgId &&
    workspaces === "workspaces" &&
    workspace === ids.workspaceId &&
    apps === "apps" &&
    (app === ids.maleAppId || app === ids.femaleAppId) &&
    url === "url";
  if (!allowed) return { ok: false, status: 404, error: "notfound" } as const;
  return {
    ok: true,
    key: env.SARVAM_VOICE_API_KEY || env.SARVAM_API_KEY!,
    path: segments.map(encodeURIComponent).join("/"),
  } as const;
}
