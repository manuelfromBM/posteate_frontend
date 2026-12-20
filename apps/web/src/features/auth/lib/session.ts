"use client";

import { useEffect, useSyncExternalStore } from "react";

import { AuthApiError, authRequest, type ApiSession, type ApiUser } from "./authApi";

// Browser session store.
//
// - The access token (15 min) lives only in memory: it is never written to
//   storage, so a script on the page cannot read it after a reload.
// - The refresh token is an HttpOnly cookie set by the API. On a full page
//   load the session is restored with POST /refresh.
// - A non-sensitive hint in localStorage remembers that this browser has a
//   session, so anonymous visitors (most of them) never call /refresh. The
//   auth endpoints are rate limited to 10 req/min.

export interface SessionUser {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  profileImageUrl: string | null;
  isVerified: boolean;
}

export type SessionState =
  { status: "loading" } | { status: "anonymous" } | { status: "authenticated"; user: SessionUser };

const LOADING: SessionState = { status: "loading" };
const ANONYMOUS: SessionState = { status: "anonymous" };

// Renew the access token a bit before it expires.
const EXPIRY_MARGIN_MS = 30_000;
const SESSION_HINT_KEY = "posteate:has-session";

let state: SessionState = LOADING;
let accessToken: string | null = null;
let accessTokenExpiresAt = 0;
let refreshing: Promise<boolean> | null = null;
let restoreStarted = false;

const listeners = new Set<() => void>();

function setState(next: SessionState) {
  state = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getSnapshot = () => state;
const getServerSnapshot = () => LOADING;

function toSessionUser(user: ApiUser): SessionUser {
  return {
    id: user.id,
    firstName: user.first_name,
    lastName: user.last_name,
    username: user.username,
    email: user.email,
    profileImageUrl: user.profile_image_url,
    isVerified: user.is_verified,
  };
}

function writeSessionHint(present: boolean) {
  try {
    if (present) localStorage.setItem(SESSION_HINT_KEY, "1");
    else localStorage.removeItem(SESSION_HINT_KEY);
  } catch {
    // Storage blocked (private mode): the session still works for this tab.
  }
}

function readSessionHint(): boolean {
  try {
    return localStorage.getItem(SESSION_HINT_KEY) === "1";
  } catch {
    return false;
  }
}

// Called after login, email verification or refresh.
export function startSession(session: ApiSession) {
  accessToken = session.access_token;
  accessTokenExpiresAt = Date.now() + session.expires_in * 1000 - EXPIRY_MARGIN_MS;
  writeSessionHint(true);
  setState({ status: "authenticated", user: toSessionUser(session.user) });
}

export function clearSession() {
  accessToken = null;
  accessTokenExpiresAt = 0;
  writeSessionHint(false);
  setState(ANONYMOUS);
}

// Rotates the refresh cookie and gets a new access token. Concurrent callers
// share one request, because the refresh token rotates on every use.
export function refreshSession(): Promise<boolean> {
  refreshing ??= authRequest<ApiSession>("/refresh")
    .then((session) => {
      if (!session) throw new AuthApiError(500, "EMPTY_RESPONSE", "Empty refresh response");
      startSession(session);
      return true;
    })
    .catch((error: unknown) => {
      if (error instanceof AuthApiError && error.status === 401) {
        clearSession();
      } else if (state.status === "loading") {
        // API unreachable while restoring: show the site as anonymous but
        // keep the hint so the next page load tries again.
        setState(ANONYMOUS);
      }
      return false;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

// Access token for authenticated API calls, renewed when needed.
// Null when there is no session.
export async function getAccessToken(): Promise<string | null> {
  if (accessToken && Date.now() < accessTokenExpiresAt) return accessToken;
  if (state.status === "anonymous") return null;
  return (await refreshSession()) ? accessToken : null;
}

export async function signOut(): Promise<void> {
  try {
    await authRequest("/logout");
  } catch {
    // Clear the local session anyway; the cookie expires on its own.
  } finally {
    clearSession();
  }
}

function restoreSessionOnce() {
  if (restoreStarted) return;
  restoreStarted = true;
  if (state.status !== "loading") return;
  if (readSessionHint()) void refreshSession();
  else setState(ANONYMOUS);
}

// Current session. "loading" during SSR and until the first restore finishes.
export function useSession(): SessionState {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useEffect(restoreSessionOnce, []);
  return snapshot;
}
