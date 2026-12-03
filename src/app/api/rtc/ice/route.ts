import { NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { requireAuth } from "@/lib/auth";
import { handleAuthError, jsonError } from "@/lib/api-helpers";
import { buildIceServers } from "@/lib/rtc-ice";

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
    const { iceServers, expiresIn } = buildIceServers(process.env, user.id);

    return NextResponse.json(
      { iceServers, expiresIn },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    const authErr = handleAuthError(e);
    if (authErr) return authErr;
    logger.error("[rtc/ice]", "request failed", e);
    return jsonError("Internal server error", 500);
  }
}
