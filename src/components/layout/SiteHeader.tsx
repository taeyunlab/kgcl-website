"use client";

import { useEffect, useState, type FormEvent } from "react";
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const sync = () => setUser(getCurrentUser());
    sync();
    return subscribeAuth(sync);
  }, []);

  const handleLogout = () => {
    logoutUser();
    router.push("/");
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (!q) return;
    if (q.includes("인사") || q.includes("대표") || q.includes("회사")) {
      router.push("/company/greeting");
    } else if (q.includes("오시") || q.includes("위치") || q.includes("지도") || q.includes("주소")) {
      router.push("/company/location");
    } else if (q.includes("시설") || q.includes("저장") || q.includes("탱크")) {
      router.push("/facility");
    } else if (q.includes("국내") || q.includes("화물") || q.includes("운송")) {
      router.push("/transport/domestic");
    } else if (q.includes("해상") || q.includes("수출") || q.includes("수입")) {
      router.push("/transport/marine");
    } else if (q.includes("공지") || q.includes("소식")) {
      router.push("/community/notice");
    } else if (q.includes("문의")) {
      router.push("/community/inquiry");
    } else {
      router.push("/products");
    }
    setSearchOpen(false);
    setQuery("");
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
            className="rd-icon-btn"
            aria-label="검색 열기"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((prev) => !prev)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>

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

      {searchOpen && (
        <div className="rd-search-bar">
          <div className="kgcl-container">
            <form className="rd-search-form" onSubmit={handleSearch}>
              <input
                type="search"
                className="rd-search-input"
                placeholder="메뉴 또는 품목 검색 (예: 시설현황, 해상수출입, 제품안내, 위치)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
              <button type="submit" className="rd-search-submit">
                이동
              </button>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
