import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"posts">;

/** Published posts, newest first. */
export async function getPosts(): Promise<Post[]> {
  const all = await getCollection("posts", ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export const postUrl = (post: Post) => `/blog/${post.id}/`;

export const tagSlug = (tag: string) =>
  tag
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9+]+/g, "-")
    .replace(/^-|-$/g, "");

export const tagUrl = (tag: string) => `/blog/tags/${encodeURIComponent(tagSlug(tag))}/`;

/** Every tag in use, with how many posts carry it, most used first. */
export function tagCounts(posts: Post[]): { tag: string; slug: string; count: number }[] {
  const counts = new Map<string, { tag: string; slug: string; count: number }>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      const slug = tagSlug(tag);
      const entry = counts.get(slug) ?? { tag: tag.toLowerCase(), slug, count: 0 };
      entry.count++;
      counts.set(slug, entry);
    }
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug));
}

/** Stable 31-bit seed derived from a string (FNV-1a). */
export function hashSeed(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) % 100000 + 1;
}

export const postSeed = (post: Post) => post.data.seed ?? hashSeed(post.id);

const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const shortMonth = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });

/** "8 June 2020" */
export const formatLong = (date: Date) => longDate.format(date);

/** "Jun 08" */
export const formatShort = (date: Date) =>
  `${shortMonth.format(date)} ${String(date.getUTCDate()).padStart(2, "0")}`;

export function readingMinutes(body: string | undefined): number {
  const words = (body ?? "").replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

/** Splits a title around its emphasised phrase so it can be wrapped in <em>. */
export function splitTitle(title: string, emphasis?: string): [string, string, string] {
  if (!emphasis) return [title, "", ""];
  const at = title.indexOf(emphasis);
  if (at < 0) return [title, "", ""];
  return [title.slice(0, at), emphasis, title.slice(at + emphasis.length)];
}
