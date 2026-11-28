import { Router, type IRouter } from "express";
import { XMLParser, XMLValidator } from "fast-xml-parser";
import {
  GetInstagramFeedResponse,
  type InstagramFeedPost,
  type InstagramFeedResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();
const RSS_FEED_URL =
  "https://rss2.feedspot.com/generator/37597249-8241-479a-b23e-316eb31a7db0?mode=production";
const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_FEED_LENGTH = 1_000_000;
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
});

let cachedFeed: { expiresAt: number; data: InstagramFeedResponse } | null =
  null;

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asList(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  return value === undefined || value === null ? [] : [value];
}

function asText(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  const record = asRecord(value);
  if (record["#text"] !== undefined) return asText(record["#text"]);
  return "";
}

function decodeCaption(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&#(\d+);/g, (_match, decimal: string) =>
      String.fromCodePoint(Number(decimal)),
    )
    .replace(/&#x([0-9a-f]+);/gi, (_match, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&nbsp;/gi, " ")
    .replace(/\r\n?/g, "\n")
    .trim();
}

function validInstagramPermalink(value: string): {
  id: string;
  permalink: string;
} | null {
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      !["instagram.com", "www.instagram.com"].includes(url.hostname)
    ) {
      return null;
    }

    const match = url.pathname.match(
      /^\/(?:p|reel|tv)\/([A-Za-z0-9_-]+)\/?$/,
    );
    if (!match) return null;

    return {
      id: match[1],
      permalink: `https://www.instagram.com${url.pathname}`,
    };
  } catch {
    return null;
  }
}

function getMediaUrls(value: unknown): string[] {
  const urls = asList(value)
    .map((media) => asRecord(media)["@_url"])
    .filter((url): url is string => typeof url === "string")
    .filter((url) => {
      try {
        const parsed = new URL(url);
        return (
          parsed.protocol === "https:" &&
          parsed.hostname === "feedspotsocialposts.s3.us-west-2.amazonaws.com"
        );
      } catch {
        return false;
      }
    });

  return [...new Set(urls)];
}

function parseFeed(xml: string): InstagramFeedPost[] {
  const validation = XMLValidator.validate(xml);
  if (validation !== true) {
    throw new Error("The RSS document is not valid XML");
  }

  const root = asRecord(parser.parse(xml));
  const rss = asRecord(root.rss);
  const channel = asRecord(rss.channel);
  const rawItems = asList(channel.item);

  return rawItems.flatMap((rawItem): InstagramFeedPost[] => {
    const item = asRecord(rawItem);
    const caption = decodeCaption(asText(item.description));
    const title =
      decodeCaption(asText(item.title)) ||
      caption.split(/\s{2,}|\n/)[0] ||
      "Instagram paylaşımı";
    const post = validInstagramPermalink(asText(item.link));
    const mediaGroup = asRecord(item["media:group"]);
    const mediaContent = [
      ...asList(item["media:content"]),
      ...asList(mediaGroup["media:content"]),
    ];
    const mediaItems =
      mediaContent.length > 0
        ? mediaContent
        : [
            ...asList(item["media:thumbnail"]),
            ...asList(mediaGroup["media:thumbnail"]),
          ];

    if (!post || !caption) return [];

    return [
      {
        id: post.id,
        title,
        caption,
        permalink: post.permalink,
        mediaUrls: getMediaUrls(mediaItems),
        mediaType: null,
        likeCount: null,
        commentCount: null,
        comments: null,
      },
    ];
  });
}

router.get("/instagram-feed", async (req, res): Promise<void> => {
  if (cachedFeed && cachedFeed.expiresAt > Date.now()) {
    res.json(cachedFeed.data);
    return;
  }

  try {
    const response = await fetch(RSS_FEED_URL, {
      headers: { Accept: "application/rss+xml, application/xml;q=0.9" },
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      throw new Error(`RSS provider returned HTTP ${response.status}`);
    }

    const contentLength = Number(response.headers.get("content-length") ?? 0);
    if (contentLength > MAX_FEED_LENGTH) {
      throw new Error("RSS document exceeds the allowed size");
    }

    const xml = await response.text();
    if (xml.length > MAX_FEED_LENGTH) {
      throw new Error("RSS document exceeds the allowed size");
    }

    const data = GetInstagramFeedResponse.parse({
      source: "Feedspot RSS",
      fetchedAt: new Date(),
      items: parseFeed(xml),
      dataLimitations: [
        "Beğeni sayıları, yorum sayıları ve yorum içerikleri RSS kaynağında bulunmuyor.",
        "Kaynak gönderi türünü belirtmiyor; Reels videolarını veya tüm karusel slaytlarını sağlamıyor.",
        "Görseller, yalnızca RSS kaynağının gönderi başına sunduğu medya bağlantılarıdır.",
      ],
    });

    cachedFeed = { data, expiresAt: Date.now() + CACHE_TTL_MS };
    res.json(data);
  } catch (error) {
    req.log.error({ err: error }, "Failed to load Instagram RSS feed");
    res.status(502).json({
      error: "Instagram içerik kaynağı şu anda kullanılamıyor.",
    });
  }
});

export default router;
