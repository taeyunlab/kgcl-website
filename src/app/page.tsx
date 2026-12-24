import { Suspense } from "react";
import Link from "next/link";
import HomeHero from "@/components/home/HomeHero";
import HomeSections from "@/components/home/HomeSections";
import { COMPANY_INFO } from "@/data/company";
import { getNotices } from "@/data/notices";

async function HomeNotices() {
  const notices = await getNotices(3);
  return notices.map((notice) => (
    <Link key={notice.id} href={`/community/notice/${notice.id}`} className="rd-notice-item">
      <div className="rd-notice-left">
        <span className="rd-badge">{notice.category}</span>
        <span className="rd-notice-title">{notice.title}</span>
      </div>
      <span className="rd-notice-date">{notice.date.replaceAll("-", ". ")}</span>
    </Link>
  ));
}

export default function HomePage() {
  return (
    <>
      <HomeHero />

      <section className="rd-cards-section" aria-label="주요 메뉴 바로가기">
        <div className="kgcl-container">
          <div className="rd-cards-grid">
            <Link href="/company/greeting" className="rd-feature-card rd-card-blue">
              <div className="rd-card-icon" style={{ color: "#0c2d57" }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 21h18" />
                  <path d="M5 21V7l8-4v18" />
                  <path d="M19 21V11l-6-4" />
                  <path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01" />
                </svg>
              </div>
              <div className="rd-card-body">
                <h3>회사소개</h3>
                <p>석유화학제품 판매·유통 전문기업 (주)경기화학물류의 비전과 가치를 소개합니다.</p>
              </div>
              <span className="rd-card-arrow" aria-hidden="true">→</span>
            </Link>

            <Link href="/facility" className="rd-feature-card rd-card-mint">
              <div className="rd-card-icon" style={{ color: "#0f766e" }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 2 7 12 12 22 7 12 2" />
                  <polyline points="2 17 12 22 22 17" />
                  <polyline points="2 12 12 17 22 12" />
                </svg>
              </div>
              <div className="rd-card-body">
                <h3>시설현황 · 운송사업</h3>
                <p>위험물 저장·처리시설, 국내화물운송 및 해상수출입 서비스를 안내합니다.</p>
              </div>
              <span className="rd-card-arrow" aria-hidden="true">→</span>
            </Link>

            <Link href="/products" className="rd-feature-card rd-card-indigo">
              <div className="rd-card-icon" style={{ color: "#1d4ed8" }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
                  <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
                </svg>
              </div>
              <div className="rd-card-body">
                <h3>제품안내 · 고객지원</h3>
                <p>취급 솔벤트·무기약품 품목 안내 및 고객 문의, 위치 정보를 제공합니다.</p>
              </div>
              <span className="rd-card-arrow" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <HomeSections />

      <section className="rd-notice-section" aria-label="공지사항">
        <div className="kgcl-container">
          <div className="rd-notice-wrap">
            <div className="rd-notice-head">
              <div className="rd-notice-accent" />
              <h2>공지사항</h2>
              <p>KGCL의 주요 소식을 확인하실 수 있습니다.</p>
            </div>

            <div className="rd-notice-list">
              <Suspense fallback={null}>
                <HomeNotices />
              </Suspense>
            </div>

            <Link href="/community/notice" className="rd-btn-outline">
              <span>공지사항 더보기</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="rd-contact-section" aria-label="오시는 길 및 고객센터">
        <div className="kgcl-container">
          <div className="rd-contact-grid">
            <div className="rd-map-card">
              <iframe
                src={COMPANY_INFO.googleMapEmbedUrl}
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                title="(주)경기화학물류 위치 지도"
              />
            </div>

            <div className="rd-cs-card">
              <div>
                <h3>고객센터</h3>
                <p className="rd-cs-sub">궁금하신 점이 있으시면 언제든 문의해 주세요.</p>
              </div>
              <div className="rd-cs-list">
                <div className="rd-cs-row">
                  <span className="rd-cs-label">Address</span>
                  <span>{COMPANY_INFO.addressShort}</span>
                </div>
                <div className="rd-cs-row">
                  <span className="rd-cs-label">Phone</span>
                  <span>{COMPANY_INFO.phone}</span>
                </div>
                <div className="rd-cs-row">
                  <span className="rd-cs-label">Mobile</span>
                  <span>{COMPANY_INFO.homeMobile}</span>
                </div>
                <div className="rd-cs-row">
                  <span className="rd-cs-label">Email</span>
                  <span>{COMPANY_INFO.email}</span>
                </div>
                <div className="rd-cs-row">
                  <span className="rd-cs-label">운영시간</span>
                  <span>{COMPANY_INFO.hours}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
