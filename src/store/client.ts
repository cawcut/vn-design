import { UsageError } from "../cli/errors.js";
import { limit } from "./archive.js";

export const origin = "https://skill.vlognow.me";
export const endpoint = `${origin}/mcp`;
export interface Receipt {
  origin: string;
  slug: string;
  version: string;
  sha256: string;
}
export interface Release extends Receipt {
  downloadUrl: string | null;
  installation: string;
  agents: string[];
}
export async function request(url: string, options: RequestInit = {}, max = 4 * 1024 * 1024) {
  const res = await fetch(url, { ...options, redirect: "error", signal: AbortSignal.timeout(60000) });
  if (!res.ok || !res.body) throw new UsageError(`Store HTTP ${res.status}`);
  let size = 0;
  const chunks = [];
  for await (const chunk of res.body) {
    size += chunk.length;
    if (size > max) throw new UsageError("Store response is too large");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
export async function tool(name?: string, args: Record<string, string> = {}) {
  const data = await request(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: name ? "tools/call" : "tools/list",
      params: name ? { name, arguments: args } : {},
    }),
  });
  const { result } = JSON.parse(data.toString());
  if (!result || result.isError) throw new UsageError(`Store request failed or skill unavailable: ${name}`);
  return result;
}
export async function release(slug: string) {
  const item: Release = (await tool("get_skill", { slug })).structuredContent;
  if (item.origin !== origin || item.slug !== slug || !item.version) throw new UsageError("Unexpected Store response");
  return item;
}
export async function download(item: Release) {
  if (
    item.installation !== "zip" ||
    !item.downloadUrl?.startsWith(`${origin}/media/`) ||
    new URL(item.downloadUrl).origin !== origin ||
    !/^[a-f0-9]{64}$/.test(item.sha256)
  )
    throw new UsageError("No verified Store ZIP. Consult the installation guide.");
  return request(item.downloadUrl, {}, limit);
}
