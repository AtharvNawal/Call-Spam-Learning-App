// IDs the browser needs to open a call. They are not secrets; the key is.
export function publicConfig() {
  return {
    orgId: process.env.SARVAM_ORG_ID ?? "",
    workspaceId: process.env.SARVAM_WORKSPACE_ID ?? "",
    rohanAppId: process.env.SARVAM_APP_ID_ROHAN ?? "",
  };
}
export type PublicConfig = ReturnType<typeof publicConfig>;
