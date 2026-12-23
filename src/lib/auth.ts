import { loginAction, logoutAction, registerAction } from "@/app/actions/auth";

// 화면(헤더, 로그인 폼)에서 쓰는 로그인 상태. 실제 확인은 서버가 세션 쿠키로 합니다.
export interface AuthUser {
  name: string;
  role: "member" | "admin";
}

const AUTH_EVENT = "kgcl-auth-change";
let currentUser: AuthUser | null = null;
let loaded: Promise<void> | null = null;

async function load(): Promise<void> {
  try {
    const response = await fetch("/api/me", { cache: "no-store" });
    currentUser = response.ok ? ((await response.json()) as AuthUser | null) : null;
  } catch {
    currentUser = null;
  }
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function refreshAuth(): Promise<void> {
  loaded = load();
  return loaded;
}

export function getCurrentUser(): AuthUser | null {
  return currentUser;
}

export function subscribeAuth(callback: () => void): () => void {
  window.addEventListener(AUTH_EVENT, callback);
  if (!loaded) void refreshAuth();
  return () => window.removeEventListener(AUTH_EVENT, callback);
}

export async function registerUser(input: Parameters<typeof registerAction>[0]) {
  const result = await registerAction(input);
  if (result.ok) await refreshAuth();
  return result;
}

export async function loginUser(username: string, password: string) {
  const result = await loginAction(username, password);
  if (result.ok) await refreshAuth();
  return result;
}

export async function logoutUser(): Promise<void> {
  await logoutAction();
  await refreshAuth();
}
