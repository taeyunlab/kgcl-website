"use client";

import { COMPANY_INFO } from "@/data/company";

export default function SiteFooter() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <footer className="rd-footer">
        <div className="kgcl-container rd-footer-inner">
          <div>
            <div className="rd-footer-brand">KGCL · {COMPANY_INFO.name}</div>
            <div className="rd-footer-info">
              <div>
                대표자 {COMPANY_INFO.ceo} | 사업자등록번호 {COMPANY_INFO.businessNumber}
              </div>
              <div>주소 {COMPANY_INFO.address}</div>
              <div>
                대표전화 {COMPANY_INFO.phone} | 이메일 {COMPANY_INFO.email}
              </div>
            </div>
            <div className="rd-footer-copy">{COMPANY_INFO.copyright}</div>
          </div>
        </div>
      </footer>

      <button
        type="button"
        className="rd-top-btn"
        aria-label="상단으로 이동"
        onClick={scrollToTop}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="18 15 12 9 6 15" />
        </svg>
      </button>
    </>
  );
}
