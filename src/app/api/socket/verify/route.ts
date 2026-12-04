import { NextResponse } from "next/server";
import { verifySocketToken } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/**
 * POST /api/socket/verify
 *
 * Server-to-server only: the Socket.io signaling service (Render) hands a
 * client's class-scoped token here and receives the identity it may trust.
 * This is why the chat service no longer needs its own copy of JWT_SECRET —
 * a drifted/rotation-mismatched secret used to reject every connection and
 * silently kill live classes for every student.
 *
 * The token is never logged. A caller who already holds a token learns nothing
 * new from this endpoint, and the response carries claims only.
 */
export async function POST(req: Request) {
  const limit = rateLimit(`socket-verify:${clientIp(req)}`, 6000, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  const body = (await req.json().catch(() => null)) as { token?: unknown } | null;
  const token = typeof body?.token === "string" ? body.token : "";
  if (!token) {
    return NextResponse.json({ error: "token is required" }, { status: 400 });
  }

  const payload = verifySocketToken(token);
  if (!payload) {
    return NextResponse.json(
      { error: "unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      identity: {
        userId: payload.userId,
        userName: payload.userName,
        role: payload.role || "student",
        classId: payload.classId,
        canBroadcast: payload.canBroadcast === true,
        canShareScreen: payload.canShareScreen === true,
        exp: payload.exp,
        ...(typeof payload.sessionVersion === "number"
          ? { sessionVersion: payload.sessionVersion }
          : {}),
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
