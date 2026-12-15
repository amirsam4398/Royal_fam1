import { createServerFn } from "@tanstack/react-start";

export type PublicPageRead = {
  url: string;
  title: string;
  description: string;
  h1: string;
  text: string;
};

function publicHttpUrl(raw: string) {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || host === "::1") return null;
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const parts = ipv4.slice(1).map(Number);
    const [a, b] = parts;
    if (a === 10 || a === 127 || a === 0 || (a === 192 && b === 168) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31)) {
      return null;
    }
  }
  return url;
}

function pick(html: string, pattern: RegExp) {
  const match = html.match(pattern);
  return match?.[1]?.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() ?? "";
}

export const readPublicPage = createServerFn({ method: "POST" })
  .validator((input: unknown): { url: string } => {
    if (!input || typeof input !== "object" || typeof (input as { url?: unknown }).url !== "string") {
      throw new Error("آدرس لازم است.");
    }
    return { url: (input as { url: string }).url.trim() };
  })
  .handler(async ({ data }): Promise<PublicPageRead> => {
    const url = publicHttpUrl(data.url);
    if (!url) throw new Error("فقط آدرس عمومی http یا https قبول است.");
    const response = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
      headers: { accept: "text/html" },
    });
    if (!response.ok) throw new Error(`صفحه پاسخ ${response.status} داد.`);
    const html = (await response.text()).slice(0, 200_000);
    const title = pick(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
    const description = pick(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) || pick(html, /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
    const h1 = pick(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i);
    const text = pick(html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " "), /<body[^>]*>([\s\S]*?)<\/body>/i).slice(0, 1200);
    return { url: url.toString(), title, description, h1, text };
  });
