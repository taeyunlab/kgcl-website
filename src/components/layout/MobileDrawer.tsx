"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MAIN_NAVIGATION } from "@/data/navigation";
import {
  getCurrentUser,
  logoutUser,
  subscribeAuth,
  type AuthUser,
} from "@/lib/auth";

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileDrawer({ isOpen, onClose }: MobileDrawerProps) {
  const [expandedId, setExpandedId] = useState<string | null>("company");
  const [user, setUser] = useState<AuthUser | null>(null);
  const router = useRouter();

  useEffect(() => {
    const sync = () => setUser(getCurrentUser());
    sync();
    return subscribeAuth(sync);
  }, []);

  if (!isOpen) return null;

  return (
    <>
      <div className="rd-drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <aside className="rd-drawer" aria-label="모바일 메뉴">
        <div className="rd-drawer-head">
          <Link href="/" className="rd-brand" onClick={onClose}>
            KGCL
          </Link>
          <button
            type="button"
            className="rd-icon-btn"
            aria-label="메뉴 닫기"
            onClick={onClose}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="rd-drawer-auth">
          {user ? (
            <>
              <span style={{ flex: 1, fontSize: "14px", fontWeight: 600, color: "#0c2d57" }}>
                {user.name}님
              </span>
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className="rd-drawer-auth-btn"
                  style={{ flex: "0 0 auto", padding: "8px 14px" }}
                  onClick={onClose}
                >
                  관리자
                </Link>
              )}
              <button
                type="button"
                className="rd-drawer-auth-btn"
                style={{ flex: "0 0 auto", padding: "8px 14px" }}
                onClick={async () => {
                  await logoutUser();
                  onClose();
                  router.push("/");
                }}
              >
                로그아웃
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="rd-drawer-auth-btn" onClick={onClose}>
                로그인
              </Link>
              <Link
                href="/register"
                className="rd-drawer-auth-btn primary"
                onClick={onClose}
              >
                회원가입
              </Link>
            </>
          )}
        </div>

        <div className="rd-drawer-body">
          {MAIN_NAVIGATION.map((group) => {
            const isExpanded = expandedId === group.id;
            return (
              <div key={group.id} className="rd-drawer-group">
                <button
                  type="button"
                  className="rd-drawer-trigger"
                  onClick={() =>
                    setExpandedId(isExpanded ? null : group.id)
                  }
                >
                  <span>{group.label}</span>
                  <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                    {isExpanded ? "▲" : "▼"}
                  </span>
                </button>
                {isExpanded && (
                  <div className="rd-drawer-sublist">
                    {group.children.map((sub) => (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        className="rd-drawer-sublink"
                        onClick={onClose}
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </aside>
    </>
  );
}
