import Link from "next/link";
import { COMPANY_INFO } from "@/data/company";

interface PreparingPageProps {
  title: string;
  description?: string;
}

export default function PreparingPage({
  title,
  description = "해당 게시판 및 동적 기능은 마이그레이션 다음 단계(Phase 03)에서 이전 예정입니다.",
}: PreparingPageProps) {
  return (
    <div className="sub_page">
      <div
        style={{
          borderTop: "2px solid #00325a",
          borderBottom: "1px solid #ddd",
          background: "#f9f9f9",
          padding: "50px 20px",
          textAlign: "center",
        }}
      >
        <h3
          style={{
            fontSize: "22px",
            color: "#00325a",
            fontWeight: 500,
            marginBottom: "14px",
          }}
        >
          {title} 페이지 준비 중입니다.
        </h3>
        <p style={{ fontSize: "15px", color: "#666", lineHeight: "1.7" }}>
          {description}
        </p>
        <p style={{ fontSize: "14px", color: "#666", marginTop: "12px" }}>
          문의사항은 대표전화({COMPANY_INFO.phone}) 또는 이메일({COMPANY_INFO.email})로 연락해 주세요.
        </p>
        <div style={{ marginTop: "24px" }}>
          <Link
            href="/"
            style={{
              display: "inline-block",
              padding: "10px 24px",
              background: "#00325a",
              color: "#fff",
              fontSize: "14px",
            }}
          >
            메인으로 이동
          </Link>
        </div>
      </div>
    </div>
  );
}

