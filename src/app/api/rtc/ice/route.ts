import { NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { requireAuth } from "@/lib/auth";
import { handleAuthError, jsonError } from "@/lib/api-helpers";
import { buildIceServers, fetchMeteredIceServers, meteredStatus, STUN_SERVERS } from "@/lib/rtc-ice";

/**
 * GET /api/rtc/ice
 * Return ICE servers for WebRTC. Public STUN servers are always available.
 * When a TURN provider is configured, its short-lived credentials are minted
 * server-side per authenticated user; a permanent secret never reaches the
 * browser.
 */
export async function GET() {
  try {
    const user = await requireAuth();

    // A configured TURN provider wins: without a relay, students behind
    // carrier-grade NAT never receive the video at all.
    const metered = await fetchMeteredIceServers(process.env);
    if (metered) {
      return NextResponse.json(
        { iceServers: [...STUN_SERVERS, ...metered], expiresIn: 7200, metered: meteredStatus() },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const { iceServers, expiresIn } = buildIceServers(process.env, user.id);

    return NextResponse.json(
      { iceServers, expiresIn, metered: meteredStatus() },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    const authErr = handleAuthError(e);
    if (authErr) return authErr;
    logger.error("[rtc/ice]", "request failed", e);
    return jsonError("Internal server error", 500);
  }
}
