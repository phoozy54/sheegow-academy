import { describe, expect, it } from "bun:test";
import { createHmac } from "crypto";
import { buildIceServers, STUN_SERVERS } from "../src/lib/rtc-ice";

const NOW = 1_700_000_000_000; // fixed clock so credentials are reproducible

describe("buildIceServers", () => {
  it("offers STUN only when no TURN provider is configured", () => {
    const { iceServers, expiresIn } = buildIceServers({}, "user-1", NOW);

    expect(iceServers).toEqual(STUN_SERVERS);
    expect(iceServers.some((s) => String(s.urls).startsWith("turn:"))).toBe(false);
    expect(expiresIn).toBe(3600);
  });

  it("adds a static TURN entry (Metered/Twilio/Cloudflare style)", () => {
    const { iceServers, expiresIn } = buildIceServers(
      {
        TURN_URLS:
          "turn:relay.example.com:80?transport=tcp, turn:relay.example.com:443?transport=tcp",
        TURN_USERNAME: "acct",
        TURN_CREDENTIAL: "secret-credential",
      },
      "user-1",
      NOW
    );

    const turn = iceServers.find((s) => String(s.urls).includes("relay.example.com"));
    expect(turn).toBeDefined();
    expect(turn?.urls).toEqual([
      "turn:relay.example.com:80?transport=tcp",
      "turn:relay.example.com:443?transport=tcp",
    ]);
    expect(turn?.username).toBe("acct");
    expect(turn?.credential).toBe("secret-credential");
    expect(expiresIn).toBe(3600);
  });

  it("mints short-lived coturn REST credentials per user", () => {
    const secret = "shared-secret";
    const { iceServers, expiresIn } = buildIceServers(
      { TURN_URL: "turn:coturn.example.com:3478", TURN_SECRET: secret },
      "user-42",
      NOW
    );

    const expiry = Math.floor(NOW / 1000) + 300;
    const username = `${expiry}:user-42`;
    const credential = createHmac("sha1", secret).update(username).digest("base64");
    const turn = iceServers.find((s) => String(s.urls).includes("coturn.example.com"));

    expect(turn?.username).toBe(username);
    expect(turn?.credential).toBe(credential);
    expect(expiresIn).toBe(300);
  });

  it("ignores a partial static configuration instead of shipping it", () => {
    const { iceServers } = buildIceServers(
      { TURN_URLS: "turn:relay.example.com:443", TURN_USERNAME: "acct" },
      "user-1",
      NOW
    );

    expect(iceServers.some((s) => String(s.urls).startsWith("turn:"))).toBe(false);
  });

  it("always keeps at least one STUN server for direct paths", () => {
    const { iceServers } = buildIceServers(
      {
        TURN_URLS: "turn:relay.example.com:443",
        TURN_USERNAME: "acct",
        TURN_CREDENTIAL: "cred",
      },
      "user-1",
      NOW
    );

    expect(iceServers.some((s) => String(s.urls).startsWith("stun:"))).toBe(true);
  });
});
