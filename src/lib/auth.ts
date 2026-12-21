export interface AuthUser {
  username: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  createdAt: string;
}

interface StoredUser extends AuthUser {
  passwordHash: string;
}

const USERS_KEY = "kgcl_users_v1";
const SESSION_KEY = "kgcl_session_v1";
const AUTH_EVENT = "kgcl-auth-change";

async function hashPassword(raw: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const data = new TextEncoder().encode(raw);
    const digest = await window.crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return btoa(unescape(encodeURIComponent(raw)));
}

function readUsers(): StoredUser[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as StoredUser[]) : [];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]): void {
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function notifyAuthChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_EVENT));
  }
}

export function getCurrentUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function subscribeAuth(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(AUTH_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(AUTH_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export async function registerUser(input: {
  username: string;
  password: string;
  name: string;
  company: string;
  phone: string;
  email: string;
}): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const username = input.username.trim().toLowerCase();
  const users = readUsers();

  if (users.some((u) => u.username === username)) {
    return { ok: false, error: "이미 사용 중인 아이디입니다." };
  }

  const passwordHash = await hashPassword(input.password);
  const newUser: StoredUser = {
    username,
    name: input.name.trim(),
    company: input.company.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    createdAt: new Date().toISOString(),
    passwordHash,
  };

  writeUsers([...users, newUser]);

  const sessionUser: AuthUser = {
    username: newUser.username,
    name: newUser.name,
    company: newUser.company,
    phone: newUser.phone,
    email: newUser.email,
    createdAt: newUser.createdAt,
  };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
  notifyAuthChange();

  return { ok: true, user: sessionUser };
}

export async function loginUser(
  usernameInput: string,
  password: string
): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const username = usernameInput.trim().toLowerCase();
  const users = readUsers();
  const found = users.find((u) => u.username === username);
  if (!found) {
    return { ok: false, error: "아이디 또는 비밀번호가 올바르지 않습니다." };
  }

  const passwordHash = await hashPassword(password);
  if (found.passwordHash !== passwordHash) {
    return { ok: false, error: "아이디 또는 비밀번호가 올바르지 않습니다." };
  }

  const sessionUser: AuthUser = {
    username: found.username,
    name: found.name,
    company: found.company,
    phone: found.phone,
    email: found.email,
    createdAt: found.createdAt,
  };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
  notifyAuthChange();

  return { ok: true, user: sessionUser };
}

export function logoutUser(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_KEY);
  notifyAuthChange();
}

