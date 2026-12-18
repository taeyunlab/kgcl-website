import type { Metadata } from "next";
import Link from "next/link";
import SubPageLayout from "@/components/layout/SubPageLayout";
import InquiryForm from "@/components/community/InquiryForm";
import { COMPANY_INFO } from "@/data/company";

export const metadata: Metadata = {
  title: "온라인문의",
};

export default function InquiryPage() {
  return (
    <SubPageLayout
      pageTitle="온라인문의"
      activeGroupId="community"
      activeHref="/community/inquiry"
    >
      <div className="rd-inquiry-grid">
        <aside className="rd-inquiry-info">
          <h2>고객센터 안내</h2>
          <p className="rd-inquiry-info-desc">
            전화 및 이메일로도 신속하게 상담해 드립니다.
          </p>
          <div className="rd-cs-list">
            <div className="rd-cs-row">
              <span className="rd-cs-label">대표전화</span>
              <span>{COMPANY_INFO.phone}</span>
            </div>
            <div className="rd-cs-row">
              <span className="rd-cs-label">휴대전화</span>
              <span>{COMPANY_INFO.homeMobile}</span>
            </div>
            <div className="rd-cs-row">
              <span className="rd-cs-label">이메일</span>
              <span>{COMPANY_INFO.email}</span>
            </div>
            <div className="rd-cs-row">
              <span className="rd-cs-label">주소</span>
              <span>{COMPANY_INFO.addressShort}</span>
            </div>
            <div className="rd-cs-row">
              <span className="rd-cs-label">운영시간</span>
              <span>{COMPANY_INFO.hours}</span>
            </div>
          </div>

          <div style={{ marginTop: "24px" }}>
            <Link
              href="/company/location"
              className="rd-btn-ghost"
              style={{ width: "100%", justifyContent: "center" }}
            >
              <span>찾아오시는길 보기</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </aside>

        <InquiryForm />
      </div>
    </SubPageLayout>
  );
}
