// Decides what the browser may ask Sarvam for. The SDK needs one request only:
// GET orgs/{org}/workspaces/{workspace}/apps/{app}/url

export type Env = Record<string, string | undefined>;

export type Decision =
  | { ok: true; path: string; key: string }
  | { ok: false; status: number; error: string };

const REQUIRED = [
  "SARVAM_ORG_ID",
  "SARVAM_WORKSPACE_ID",
  "SARVAM_APP_ID_ROHAN",
  "DEMO_ACCESS_CODE",
];

export function authorize(segments: string[], accessCode: string | null, env: Env): Decision {
  const deny = (status: number, error: string): Decision => ({ ok: false, status, error });

  if (env.DEMO_ENABLED === "false") return deny(503, "The demo is switched off.");
  const key = env.SARVAM_VOICE_API_KEY || env.SARVAM_API_KEY;
  const missing = REQUIRED.filter((name) => !env[name]);
  if (!key) missing.push("SARVAM_API_KEY");
  if (!key || missing.length) return deny(503, `Server is missing ${missing.join(", ")}`);
  if (accessCode !== env.DEMO_ACCESS_CODE) return deny(403, "Wrong or missing access code.");

  const [orgs, org, workspaces, workspace, apps, app, url, ...rest] = segments;
  const appIds = [env.SARVAM_APP_ID_ROHAN, env.SARVAM_APP_ID_MEERA].filter(Boolean);
  const allowed =
    rest.length === 0 &&
    orgs === "orgs" &&
    org === env.SARVAM_ORG_ID &&
    workspaces === "workspaces" &&
    workspace === env.SARVAM_WORKSPACE_ID &&
    apps === "apps" &&
    appIds.includes(app) &&
    url === "url";
  if (!allowed) return deny(404, "Not found.");

  return { ok: true, key, path: segments.map(encodeURIComponent).join("/") };
}
