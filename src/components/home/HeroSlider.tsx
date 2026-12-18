"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const SLIDES = [
  {
    image: "/img/slide01.jpg",
    eyebrow: "KGCL",
    titleLine1: "신뢰를 바탕으로",
    titleLine2: "새로운 가치를 만듭니다",
    desc: "석유화학제품 판매·유통·수출입 전문기업 (주)경기화학물류가 고객과 함께 성장하며, 지속 가능한 가치를 창출하기 위해 노력합니다.",
  },
  {
    image: "/img/slide02.jpg",
    eyebrow: "KGCL LOGISTICS",
    titleLine1: "안전한 화학물류,",
    titleLine2: "최적의 운송 파트너",
    desc: "위험물 저장·처리시설과 국내화물운송, 해상수출입까지 체계적인 물류 인프라로 최고품질의 서비스를 제공합니다.",
  },
];

export default function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const current = SLIDES[activeIndex];

  return (
    <section className="rd-hero" aria-label="메인 히어로">
      {SLIDES.map((slide, idx) => (
        <div
          key={slide.image}
          className="rd-hero-slide"
          style={{
            backgroundImage: `url(${slide.image})`,
            opacity: activeIndex === idx ? 1 : 0,
            zIndex: activeIndex === idx ? 1 : 0,
          }}
          aria-hidden={activeIndex !== idx}
        />
      ))}

      <div className="rd-hero-overlay" />

      <div className="kgcl-container rd-hero-content">
        <div className="rd-hero-eyebrow">{current.eyebrow}</div>
        <h1 className="rd-hero-title">
          {current.titleLine1}
          <br />
          {current.titleLine2}
        </h1>
        <p className="rd-hero-desc">{current.desc}</p>
        <div className="rd-hero-actions">
          <Link href="/company/greeting" className="rd-btn-primary">
            <span>회사소개</span>
            <span aria-hidden="true">→</span>
          </Link>
          <Link href="/community/inquiry" className="rd-btn-ghost">
            <span>문의하기</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      <div className="rd-hero-dots" role="tablist" aria-label="슬라이드 선택">
        {SLIDES.map((slide, idx) => (
          <button
            key={slide.image}
            type="button"
            role="tab"
            aria-selected={activeIndex === idx}
            aria-label={`${idx + 1}번 슬라이드`}
            className={`rd-hero-dot${activeIndex === idx ? " active" : ""}`}
            onClick={() => setActiveIndex(idx)}
          />
        ))}
      </div>
    </section>
  );
}
