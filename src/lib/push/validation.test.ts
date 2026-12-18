import { describe, expect, it } from "vitest";
import { isAllowedPushHost, parseExtraHosts, parsePushSubscription } from "./validation";

const keys = {
  p256dh: "BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM",
  auth: "tBHItJI5svbpez7KI4CCXg",
};

describe("suscripciones push", () => {
  it("acepta servicios push conocidos", () => {
    const sub = { endpoint: "https://web.push.apple.com/QGuQyavXutnMH", expirationTime: null, keys };
    expect(parsePushSubscription(sub)).toEqual(sub);
    expect(isAllowedPushHost("fcm.googleapis.com")).toBe(true);
    expect(isAllowedPushHost("updates.push.services.mozilla.com")).toBe(true);
  });

  it("rechaza destinos arbitrarios (evita usar el servidor como proxy)", () => {
    expect(parsePushSubscription({ endpoint: "https://evil.example/push", keys })).toBeNull();
    expect(parsePushSubscription({ endpoint: "http://fcm.googleapis.com/x", keys })).toBeNull();
    expect(parsePushSubscription({ endpoint: "https://fcm.googleapis.com.evil.example/x", keys })).toBeNull();
    expect(parsePushSubscription({ endpoint: "https://fcm.googleapis.com:8443/x", keys })).toBeNull();
    expect(isAllowedPushHost("notapple-push.apple.com.example")).toBe(false);
  });

  it("valida las claves", () => {
    const endpoint = "https://fcm.googleapis.com/fcm/send/abc";
    expect(parsePushSubscription({ endpoint, keys: { ...keys, auth: "x" } })).toBeNull();
    expect(parsePushSubscription({ endpoint, keys: { ...keys, p256dh: "no válida" } })).toBeNull();
  });

  it("permite añadir servicios desde la configuración", () => {
    const extra = parseExtraHosts(" push.example.org , no valido ,");
    expect(extra).toEqual(["push.example.org"]);
    expect(parsePushSubscription({ endpoint: "https://push.example.org/a", keys }, extra)).not.toBeNull();
  });
});
