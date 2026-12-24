import Link from "next/link";

export default function HomeHero() {
  return (
    <section className="rd-home-hero" aria-label="메인 소개">
      <div className="kgcl-container rd-home-hero-text">
        <h1>
          유해화학물질 운송,
          <br />
          안전하게 끝까지
        </h1>
        <div className="rd-home-hero-side">
          <p>유해화학용제와 탱크로리 운송부터 보관, 출하관리까지 경기화학물류가 맡습니다.</p>
          <div className="rd-hero-actions">
            <Link href="/community/inquiry" className="rd-home-btn rd-home-btn-fill">
              운송 견적 문의
            </Link>
            <a href="#service" className="rd-home-btn">
              서비스 보기
            </a>
          </div>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="rd-home-hero-img"
        src="/img/home_drums.jpg"
        alt="야적장에 정돈되어 쌓인 파란색 드럼"
        width={1280}
        height={720}
        fetchPriority="high"
      />
    </section>
  );
}
