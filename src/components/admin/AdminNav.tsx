"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

const MENU = [
  { segment: "inquiries", label: "문의 관리" },
  { segment: "notices", label: "공지 관리" },
  { segment: "members", label: "회원 관리" },
  { segment: "stats", label: "접속 통계" },
  { segment: "account", label: "관리자 계정" },
];

export default function AdminNav() {
  const segment = useSelectedLayoutSegment();
  return (
    <nav className="rd-sub-tabs" aria-label="관리자 메뉴">
      {MENU.map((item) => (
        <Link
          key={item.segment}
          href={`/admin/${item.segment}`}
          className={`rd-sub-tab${segment === item.segment ? " active" : ""}`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
