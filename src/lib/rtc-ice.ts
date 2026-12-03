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
