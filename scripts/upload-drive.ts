/**
 * Delivers a rendered Video (and its Post Copy) to the Google Drive "For Review" folder.
 *   npm run upload -- <id>        upload videos/<id>/video.mp4 and post-copy.md
 *   npm run upload -- --auth      one-time setup on a laptop: sign in and print the values for .env
 * Needs in .env: GDRIVE_CLIENT_ID, GDRIVE_CLIENT_SECRET, GDRIVE_REFRESH_TOKEN, and GDRIVE_REVIEW_FOLDER_ID
 * (the folder is created for you on first upload if the id is missing). See docs/setup-google-drive.md.
 */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { env, requireEnv } from "./lib/env";
import { postCopyPath, renderPath } from "./lib/paths";

const SCOPE = "https://www.googleapis.com/auth/drive.file";
const HINT = "See docs/setup-google-drive.md.";

export const driveConfigured = () =>
  Boolean(env("GDRIVE_CLIENT_ID") && env("GDRIVE_CLIENT_SECRET") && env("GDRIVE_REFRESH_TOKEN"));

const accessToken = async () => {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: requireEnv("GDRIVE_CLIENT_ID", HINT),
      client_secret: requireEnv("GDRIVE_CLIENT_SECRET", HINT),
      refresh_token: requireEnv("GDRIVE_REFRESH_TOKEN", HINT),
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) throw new Error(`Google sign-in failed (${res.status}): ${await res.text()}`);
  return ((await res.json()) as { access_token: string }).access_token;
};

const createFolder = async (token: string, name: string) => {
  const res = await fetch("https://www.googleapis.com/drive/v3/files?fields=id", {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ name, mimeType: "application/vnd.google-apps.folder" }),
  });
  if (!res.ok) throw new Error(`Could not create Drive folder (${res.status}): ${await res.text()}`);
  return ((await res.json()) as { id: string }).id;
};

const uploadFile = async (token: string, folder: string, file: string, name: string, mimeType: string) => {
  const start = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,webViewLink", {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "x-upload-content-type": mimeType },
    body: JSON.stringify({ name, parents: [folder] }),
  });
  const location = start.headers.get("location");
  if (!start.ok || !location) throw new Error(`Drive upload could not start (${start.status}): ${await start.text()}`);
  const put = await fetch(location, {
    method: "PUT",
    headers: { "content-type": mimeType, "content-length": String(statSync(file).size) },
    body: readFileSync(file),
  });
  if (!put.ok) throw new Error(`Drive upload failed (${put.status}): ${await put.text()}`);
  return ((await put.json()) as { webViewLink: string }).webViewLink;
};

export const uploadForReview = async (id: string) => {
  const video = renderPath(id);
  if (!existsSync(video)) throw new Error(`No render at videos/${id}/video.mp4`);
  const token = await accessToken();
  let folder = env("GDRIVE_REVIEW_FOLDER_ID");
  if (!folder) {
    folder = await createFolder(token, "Profech Videos – For Review");
    console.log(`Created Drive folder "Profech Videos – For Review". Add this line to .env:\nGDRIVE_REVIEW_FOLDER_ID=${folder}`);
  }
  const link = await uploadFile(token, folder, video, `${id}.mp4`, "video/mp4");
  console.log(`✓ Uploaded for Review: ${link}`);
  if (existsSync(postCopyPath(id))) await uploadFile(token, folder, postCopyPath(id), `${id} – post copy.txt`, "text/plain");
  return link;
};

/** Loopback sign-in to get a refresh token. Run once on a laptop with a browser. */
const auth = async () => {
  const clientId = requireEnv("GDRIVE_CLIENT_ID", HINT);
  const clientSecret = requireEnv("GDRIVE_CLIENT_SECRET", HINT);
  const port = 53682;
  const redirect = `http://127.0.0.1:${port}`;
  const consent = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
    client_id: clientId, redirect_uri: redirect, response_type: "code", scope: SCOPE, access_type: "offline", prompt: "consent",
  })}`;
  console.log(`Open this link, sign in with the Google account that should own the videos:\n\n${consent}\n`);
  const code = await new Promise<string>((resolve) => {
    const server = createServer((req, res) => {
      const c = new URL(req.url ?? "/", redirect).searchParams.get("code");
      res.end(c ? "Done. You can close this tab." : "No code received.");
      if (c) { server.close(); resolve(c); }
    }).listen(port);
  });
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirect, grant_type: "authorization_code" }),
  });
  const json = (await res.json()) as { refresh_token?: string };
  if (!json.refresh_token) throw new Error(`No refresh token returned: ${JSON.stringify(json)}`);
  console.log(`Add this line to .env (keep it secret):\nGDRIVE_REFRESH_TOKEN=${json.refresh_token}`);
};

if (process.argv[1]?.endsWith("upload-drive.ts")) {
  const [arg] = process.argv.slice(2);
  (arg === "--auth" ? auth() : arg ? uploadForReview(arg) : Promise.reject(new Error("Usage: npm run upload -- <id> | --auth"))).catch(
    (e) => { console.error(e.message); process.exit(1); },
  );
}
