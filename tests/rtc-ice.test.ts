import { beforeEach, describe, expect, it } from "bun:test";
import { createHmac } from "crypto";
import {
  buildIceServers,
  fetchMeteredIceServers,
  resetMeteredCache,
  STUN_SERVERS,
} from "../src/lib/rtc-ice";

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

describe("fetchMeteredIceServers", () => {
  beforeEach(() => resetMeteredCache());

  it("returns null without an API key", async () => {
    expect(await fetchMeteredIceServers({})).toBeNull();
  });

  it("maps a Metered array response to relay servers", async () => {
    const calls: string[] = [];
    const fetchImpl = async (url: string) => {
      calls.push(url);
      return {
        ok: true,
        status: 200,
        json: async () => [
          { urls: "turn:global.relay.metered.ca:80", username: "u", credential: "c" },
          { urls: ["stun:ignored", "turn:global.relay.metered.ca:443"], username: "u", credential: "c" },
        ],
      };
    };

    const servers = await fetchMeteredIceServers({ METERED_API_KEY: "k" }, fetchImpl as never, 1_000);

    expect(servers?.length).toBe(2);
    expect(servers?.[0].urls).toBe("turn:global.relay.metered.ca:80");
    expect(servers?.[1].urls).toBe("turn:global.relay.metered.ca:443");
    expect(calls[0]).toContain("sheegowacademy.metered.live");
    expect(calls[0]).toContain("apiKey=k");
  });

  it("accepts an iceServers envelope", async () => {
    const fetchImpl = async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        iceServers: [{ url: "turn:relay.example.com:443?transport=tcp", username: "u", credential: "c" }],
      }),
    });

    const servers = await fetchMeteredIceServers({ METERED_API_KEY: "k" }, fetchImpl as never, 1_000);
    expect(servers?.[0].urls).toBe("turn:relay.example.com:443?transport=tcp");
  });

  it("caches credentials between calls", async () => {
    let hits = 0;
    const fetchImpl = async () => {
      hits += 1;
      return { ok: true, status: 200, json: async () => [{ urls: "turn:a:443", username: "u", credential: "c" }] };
    };

    await fetchMeteredIceServers({ METERED_API_KEY: "k" }, fetchImpl as never, 1_000);
    await fetchMeteredIceServers({ METERED_API_KEY: "k" }, fetchImpl as never, 2_000);

    expect(hits).toBe(1);
  });

  it("falls through when the provider rejects the key", async () => {
    const fetchImpl = async () => ({
      ok: false,
      status: 401,
      json: async () => ({ error: "Invalid API Key" }),
    });

    expect(
      await fetchMeteredIceServers({ METERED_API_KEY: "bad" }, fetchImpl as never, 1_000)
    ).toBeNull();
  });
});
