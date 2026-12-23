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

interface SiteHeaderProps {
  onOpenMobileMenu: () => void;
}

export default function SiteHeader({ onOpenMobileMenu }: SiteHeaderProps) {
  const router = useRouter();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const sync = () => setUser(getCurrentUser());
    sync();
    return subscribeAuth(sync);
  }, []);

  const handleLogout = async () => {
    await logoutUser();
    router.push("/");
  };

  return (
    <header className="rd-header">
      <div className="rd-util-bar">
        <div className="kgcl-container rd-util-inner">
          <Link href="/" className="rd-util-link">
            Home
          </Link>
          <span className="rd-util-sep" aria-hidden="true" />
          {user ? (
            <>
              <span className="rd-util-user">{user.name}님</span>
              {user.role === "admin" && (
                <>
                  <span className="rd-util-sep" aria-hidden="true" />
                  <Link href="/admin" className="rd-util-link">
                    관리자
                  </Link>
                </>
              )}
              <span className="rd-util-sep" aria-hidden="true" />
              <button
                type="button"
                className="rd-util-link"
                onClick={handleLogout}
              >
                로그아웃
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="rd-util-link">
                로그인
              </Link>
              <span className="rd-util-sep" aria-hidden="true" />
              <Link href="/register" className="rd-util-link">
                회원가입
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="kgcl-container rd-header-inner">
        <Link href="/" className="rd-brand" aria-label="(주)경기화학물류 홈">
          KGCL
        </Link>

        <nav className="rd-nav" aria-label="주 메뉴">
          <ul className="rd-nav-list">
            {MAIN_NAVIGATION.map((item) => {
              const isOpen = openMenuId === item.id;
              const hasMultiple = item.children.length > 1;
              return (
                <li
                  key={item.id}
                  className="rd-nav-item"
                  onMouseEnter={() => setOpenMenuId(item.id)}
                  onMouseLeave={() => setOpenMenuId(null)}
                  onFocus={() => setOpenMenuId(item.id)}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                      setOpenMenuId(null);
                    }
                  }}
                >
                  <Link href={item.href} className="rd-nav-link">
                    {item.label}
                  </Link>
                  {isOpen && hasMultiple && (
                    <div className="rd-dropdown">
                      {item.children.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          className="rd-dropdown-link"
                          onClick={() => setOpenMenuId(null)}
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="rd-header-actions">
          <button
            type="button"
            className="rd-icon-btn rd-mobile-toggle"
            aria-label="전체 메뉴 열기"
            onClick={onOpenMobileMenu}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
