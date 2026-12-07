import { describe, expect, it } from "vitest";
import { fetchJson } from "./http";

const noSleep = async () => {};

describe("fetchJson", () => {
  it("retries a GET and then returns the body", async () => {
    let calls = 0;
    const fetchFn: typeof fetch = async () => {
      calls += 1;
      if (calls < 3) return new Response("busy", { status: 503, headers: { "retry-after": "0" } });
      return Response.json({ ok: true });
    };
    await expect(fetchJson("https://api.example.test/accounts", { fetchFn, sleep: noSleep })).resolves.toEqual({ ok: true });
    expect(calls).toBe(3);
  });

  it("sends a non-idempotent POST once and omits the outbound body from the error", async () => {
    let calls = 0;
    const fetchFn: typeof fetch = async () => {
      calls += 1;
      return new Response("nope", { status: 500 });
    };
    await expect(
      fetchJson("https://api.example.test/orders", {
        method: "POST",
        body: { marker: "outbound-body-marker" },
        fetchFn,
        sleep: noSleep,
      }),
    ).rejects.toThrow(/POST \/orders returned 500/);
    expect(calls).toBe(1);
    await expect(
      fetchJson("https://api.example.test/orders", {
        method: "POST",
        body: { marker: "outbound-body-marker" },
        fetchFn,
        sleep: noSleep,
      }),
    ).rejects.not.toThrow(/outbound-body-marker/);
  });

  it("retries an idempotent POST", async () => {
    let calls = 0;
    const fetchFn: typeof fetch = async () => {
      calls += 1;
      if (calls === 1) return new Response("later", { status: 503 });
      return Response.json({ token: "ok" });
    };
    await expect(
      fetchJson("https://login.example.test/token", { method: "POST", body: { grant: "sample" }, idempotent: true, fetchFn, sleep: noSleep }),
    ).resolves.toEqual({ token: "ok" });
    expect(calls).toBe(2);
  });
});
