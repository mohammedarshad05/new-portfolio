import { SignJWT, jwtVerify } from "jose";
import type { Env } from "./cf-types";

export const SESSION_COOKIE = "monitor_session";
export const SESSION_MAX_AGE_S = 60 * 60 * 24 * 7;

function getSecretKey(env: Env): Uint8Array {
  const secret = env.MONITOR_SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("MONITOR_SESSION_SECRET must be set (16+ chars)");
  }
  return new TextEncoder().encode(secret);
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function hexToBytes(hex: string): Uint8Array | null {
  if (hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) return null;
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

export async function verifyPassword(password: string, env: Env): Promise<boolean> {
  if (env.MONITOR_PASSWORD_HASH) {
    const parts = env.MONITOR_PASSWORD_HASH.split(":");
    // Support Web Crypto format: pbkdf2:<saltHex>:<hashHex>
    if (parts[0] === "pbkdf2" && parts.length === 3) {
      const salt = hexToBytes(parts[1]);
      const expected = hexToBytes(parts[2]);
      if (!salt || !expected) return false;
      const baseKey = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(password),
        "PBKDF2",
        false,
        ["deriveBits"],
      );
      const derived = await crypto.subtle.deriveBits(
        { name: "PBKDF2", salt: salt as BufferSource, iterations: 100_000, hash: "SHA-256" },
        baseKey,
        expected.length * 8,
      );
      return timingSafeEqualBytes(new Uint8Array(derived), expected);
    }
  }

  if (env.MONITOR_PASSWORD) {
    const enc = new TextEncoder();
    const [aHash, bHash] = await Promise.all([
      crypto.subtle.digest("SHA-256", enc.encode(password)),
      crypto.subtle.digest("SHA-256", enc.encode(env.MONITOR_PASSWORD)),
    ]);
    return timingSafeEqualBytes(new Uint8Array(aHash), new Uint8Array(bHash));
  }

  return false;
}

export async function signSession(env: Env): Promise<string> {
  return new SignJWT({ role: "owner" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_S}s`)
    .sign(getSecretKey(env));
}

export function getCookieValue(request: Request, name: string): string | undefined {
  const header = request.headers.get("cookie");
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

export async function isValidSession(request: Request, env: Env): Promise<boolean> {
  const token = getCookieValue(request, SESSION_COOKIE);
  if (!token) return false;
  try {
    await jwtVerify(token, getSecretKey(env), { algorithms: ["HS256"] });
    return true;
  } catch {
    return false;
  }
}

export function buildSessionCookie(token: string, request: Request): string {
  const isHttps = new URL(request.url).protocol === "https:";
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    `Max-Age=${SESSION_MAX_AGE_S}`,
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

export function buildClearSessionCookie(request: Request): string {
  const isHttps = new URL(request.url).protocol === "https:";
  const parts = [
    `${SESSION_COOKIE}=`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}
