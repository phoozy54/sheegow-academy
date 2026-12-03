import { createHmac } from "crypto";

/**
 * ICE server selection for the live classroom.
 *
 * STUN alone only works when both peers can be reached directly. Students on
 * mobile networks (CGNAT, carrier firewalls) cannot be, so their video never
 * arrives unless a TURN relay is offered. Two provider shapes are supported:
 *
 *  - static credentials (`TURN_URLS` + `TURN_USERNAME` + `TURN_CREDENTIAL`),
 *    which is what Metered, Twilio NTS and Cloudflare Calls hand out;
 *  - coturn REST credentials (`TURN_URL` + `TURN_SECRET`), where a short-lived
 *    username/credential pair is minted per user.
 *
 * The secret never reaches the browser: only the derived, expiring credential.
 */

export interface IceServer {
  urls: string | string[];
  username?: string;
  credential?: string;
}

export interface IceConfig {
  iceServers: IceServer[];
  expiresIn: number;
}

export const STUN_SERVERS: IceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun.cloudflare.com:3478" },
  { urls: "stun:global.stun.twilio.com:3478" },
];

const TURN_TTL_SECONDS = 300;
const STUN_ONLY_TTL_SECONDS = 3600;

/**
 * Metered TURN: the app subdomain is public, the API key is not, so the key is
 * read here (server-side) and the browser only ever receives the resulting
 * relay URLs and rotating credentials. Cached briefly to keep a class of
 * students from hammering the provider.
 */
const METERED_DEFAULT_APP = "sheegowacademy.metered.live";
/** Metered relay credentials are long-lived; refresh them every two hours. */
const METERED_TTL_MS = 2 * 60 * 60 * 1000;

let meteredCache: { iceServers: IceServer[]; fetchedAt: number } | null = null;

/**
 * Last Metered attempt, for the room's diagnostics: the HTTP status (or
 * "network"/"no-key"). Never the key, never the credential.
 */
let lastMeteredStatus: number | string | null = null;
/** Shape of the configured key — enough to explain a 401, never the key. */
let lastMeteredHint: string | null = null;

export function meteredStatus() {
  return { status: lastMeteredStatus, hint: lastMeteredHint };
}

function describeKey(key: string): string {
  if (/^vck_/i.test(key)) return "vercel-token";
  if (/^["'].*["']$/.test(key)) return "quoted";
  if (/\s/.test(key)) return "internal-whitespace";
  if (key.length < 20) return "too-short";
  return "api-key-shape";
}

/** Test hook: forget the cached Metered credentials. */
export function resetMeteredCache() {
  meteredCache = null;
}

type FetchLike = (
  url: string,
  init?: { signal?: AbortSignal }
) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;

function normalizeTurnServers(value: unknown): IceServer[] {
  if (!Array.isArray(value)) return [];
  const servers: IceServer[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const raw = entry as { urls?: unknown; url?: unknown; username?: unknown; credential?: unknown };
    const urls = raw.urls ?? raw.url;
    const list = Array.isArray(urls) ? urls.filter((u): u is string => typeof u === "string") : typeof urls === "string" ? [urls] : [];
    const turnUrls = list.filter((u) => u.startsWith("turn:") || u.startsWith("turns:"));
    if (!turnUrls.length) continue;
    servers.push({
      urls: turnUrls.length === 1 ? turnUrls[0] : turnUrls,
      ...(typeof raw.username === "string" ? { username: raw.username } : {}),
      ...(typeof raw.credential === "string" ? { credential: raw.credential } : {}),
    });
  }
  return servers;
}

export async function fetchMeteredIceServers(
  env: Record<string, string | undefined>,
  fetchImpl: FetchLike = fetch as unknown as FetchLike,
  nowMs: number = Date.now()
): Promise<IceServer[] | null> {
  const apiKey = env.METERED_API_KEY?.trim();
  if (!apiKey) {
    lastMeteredStatus = "no-key";
    lastMeteredHint = null;
    return null;
  }
  lastMeteredHint = describeKey(apiKey);
  if (meteredCache && nowMs - meteredCache.fetchedAt < METERED_TTL_MS) {
    return meteredCache.iceServers;
  }

  const app = (env.METERED_APP?.trim() || METERED_DEFAULT_APP)
    .replace(/^https?:\/\//, "")
    .replace(/\/+$/, "");
  const url = `https://${app}/api/v1/turn/credentials?apiKey=${encodeURIComponent(apiKey)}`;

  try {
    const res = await fetchImpl(url, {
      signal:
        typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(2000) : undefined,
    });
    lastMeteredStatus = res.status;
    if (!res.ok) return null;
    const data = await res.json();
    const list = Array.isArray(data)
      ? data
      : (data as { iceServers?: unknown } | null)?.iceServers;
    const servers = normalizeTurnServers(list);
    if (!servers.length) {
      lastMeteredStatus = "empty";
      return null;
    }
    meteredCache = { iceServers: servers, fetchedAt: nowMs };
    return servers;
  } catch {
    lastMeteredStatus = "network";
    return null;
  }
}

function splitUrls(value: string | undefined): string[] {
  return (value || "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);
}

export function buildIceServers(
  env: Record<string, string | undefined>,
  userId: string,
  nowMs: number = Date.now()
): IceConfig {
  const staticUrls = splitUrls(env.TURN_URLS);
  const staticUser = env.TURN_USERNAME?.trim();
  const staticCredential = env.TURN_CREDENTIAL?.trim();

  if (staticUrls.length && staticUser && staticCredential) {
    return {
      iceServers: [
        ...STUN_SERVERS,
        { urls: staticUrls, username: staticUser, credential: staticCredential },
      ],
      expiresIn: STUN_ONLY_TTL_SECONDS,
    };
  }

  const restUrl = env.TURN_URL?.trim();
  const restSecret = env.TURN_SECRET?.trim();

  if (restUrl && restSecret) {
    // coturn REST API: username = "<unix-expiry>:<user-id>",
    // credential = base64(HMAC-SHA1(shared-secret, username)).
    const expiry = Math.floor(nowMs / 1000) + TURN_TTL_SECONDS;
    const username = `${expiry}:${userId}`;
    const credential = createHmac("sha1", restSecret)
      .update(username)
      .digest("base64");
    return {
      iceServers: [
        ...STUN_SERVERS,
        { urls: restUrl, username, credential },
      ],
      expiresIn: TURN_TTL_SECONDS,
    };
  }

  return { iceServers: STUN_SERVERS, expiresIn: STUN_ONLY_TTL_SECONDS };
}
