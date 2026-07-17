import type { HighScores, PublicUser, RunResultInput, StageHighScore } from "@/lib/auth/types";
import { computeScoreClient } from "@/lib/auth/score";
import { isStageId, type StageId } from "@/lib/typing/stages";

const USERS_KEY = "vp_users";
const SESSION_KEY = "vp_session";
const PBKDF2_ITERATIONS = 100_000;

export type StoredUser = {
  username: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
  highScores: HighScores;
};

type UsersMap = Record<string, StoredUser>;

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function readUsers(): UsersMap {
  if (!canUseStorage()) return {};
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as UsersMap;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeUsers(users: UsersMap) {
  if (!canUseStorage()) return;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function toPublic(user: StoredUser): PublicUser {
  return {
    username: user.username,
    highScores: user.highScores ?? {},
  };
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

async function hashPassword(password: string, saltHex: string): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: hexToBytes(saltHex) as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    256,
  );
  return bytesToHex(new Uint8Array(bits));
}

function randomSaltHex(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function isBetter(next: StageHighScore, prev: StageHighScore | undefined): boolean {
  if (!prev) return true;
  if (next.score !== prev.score) return next.score > prev.score;
  if (next.wpm !== prev.wpm) return next.wpm > prev.wpm;
  if (next.accuracy !== prev.accuracy) return next.accuracy > prev.accuracy;
  return next.errors < prev.errors;
}

export function getSessionUser(): PublicUser | null {
  if (!canUseStorage()) return null;
  const username = localStorage.getItem(SESSION_KEY);
  if (!username) return null;
  const user = readUsers()[username];
  return user ? toPublic(user) : null;
}

export function logoutLocal(): void {
  if (!canUseStorage()) return;
  localStorage.removeItem(SESSION_KEY);
}

function setSession(username: string) {
  localStorage.setItem(SESSION_KEY, username);
}

export async function registerLocal(
  username: string,
  password: string,
): Promise<{ ok: true; user: PublicUser } | { ok: false; error: string }> {
  if (!canUseStorage()) return { ok: false, error: "Local storage unavailable." };

  const name = username.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(name)) {
    return { ok: false, error: "Username: 3–20 chars, letters/numbers/underscore only." };
  }
  if (password.length < 4 || password.length > 64) {
    return { ok: false, error: "Password must be 4–64 characters." };
  }

  const users = readUsers();
  if (users[name]) return { ok: false, error: "Username already taken on this browser." };

  const salt = randomSaltHex();
  const passwordHash = await hashPassword(password, salt);
  const user: StoredUser = {
    username: name,
    passwordHash,
    salt,
    createdAt: new Date().toISOString(),
    highScores: {},
  };
  users[name] = user;
  writeUsers(users);
  setSession(name);
  return { ok: true, user: toPublic(user) };
}

export async function loginLocal(
  username: string,
  password: string,
): Promise<{ ok: true; user: PublicUser } | { ok: false; error: string }> {
  if (!canUseStorage()) return { ok: false, error: "Local storage unavailable." };

  const name = username.trim().toLowerCase();
  const user = readUsers()[name];
  if (!user) return { ok: false, error: "Invalid username or password." };

  const hash = await hashPassword(password, user.salt);
  if (!timingSafeEqualHex(hash, user.passwordHash)) {
    return { ok: false, error: "Invalid username or password." };
  }

  setSession(name);
  return { ok: true, user: toPublic(user) };
}

export function submitHighScoreLocal(
  input: RunResultInput,
): { highScores: HighScores; updated: boolean; record: StageHighScore } | { error: string } {
  if (!canUseStorage()) return { error: "Local storage unavailable." };
  if (!isStageId(input.stageId)) return { error: "Invalid stage." };

  const username = localStorage.getItem(SESSION_KEY);
  if (!username) return { error: "Not logged in." };

  const users = readUsers();
  const user = users[username];
  if (!user) return { error: "User not found." };

  const stageId: StageId = input.stageId;
  const record: StageHighScore = {
    score: computeScoreClient(input.wpm, input.accuracy, input.correctChars),
    wpm: Math.max(0, Math.round(input.wpm)),
    accuracy: Math.min(100, Math.max(0, Math.round(input.accuracy))),
    errors: Math.max(0, Math.round(input.errors)),
    correctChars: Math.max(0, Math.round(input.correctChars)),
    elapsedMs: Math.max(0, Math.round(input.elapsedMs)),
    finishReason: input.finishReason,
    updatedAt: new Date().toISOString(),
  };

  if (!user.highScores) user.highScores = {};
  const prev = user.highScores[stageId];
  const updated = isBetter(record, prev);
  if (updated) {
    user.highScores[stageId] = record;
    users[username] = user;
    writeUsers(users);
  }

  return {
    highScores: user.highScores,
    updated,
    record: updated ? record : (prev as StageHighScore),
  };
}
