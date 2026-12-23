import type { Metadata } from "next";
import SubPageLayout from "@/components/layout/SubPageLayout";
import { COMPANY_INFO } from "@/data/company";

export const metadata: Metadata = {
  title: "고객센터",
};

export default function CustomerCenterPage() {
  return (
    <SubPageLayout pageTitle="고객센터" activeGroupId="community" activeHref="/community/center">
      <section className="rd-inquiry-info">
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
      </section>
    </SubPageLayout>
  );
}
