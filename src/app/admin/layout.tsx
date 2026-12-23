import { Suspense } from "react";
import type { Metadata } from "next";
import AdminNav from "@/components/admin/AdminNav";
import "@/styles/admin.css";

export const metadata: Metadata = {
  title: "관리자",
  robots: "noindex,nofollow",
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="ad-page">
      <div className="rd-sub-tabs-bar">
        <div className="kgcl-container">
          <Suspense>
            <AdminNav />
          </Suspense>
        </div>
      </div>
      <div className="kgcl-container ad-main">
        <Suspense fallback={<p className="rd-loading">불러오는 중입니다.</p>}>{children}</Suspense>
      </div>
    </div>
  );
}
