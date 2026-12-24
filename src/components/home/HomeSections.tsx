import Link from "next/link";
import { HOME_MATERIALS, HOME_SAFETY, HOME_SERVICES, ORGANIZATION } from "@/data/home";

export default function HomeSections() {
  return (
    <>
      <section id="service" className="rd-home-section" aria-labelledby="home-service">
        <div className="kgcl-container rd-home-service">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/img/home_tanklorry.jpg"
            alt="위험물 표지를 부착한 경기화학물류 탱크로리 후면"
            width={720}
            height={540}
            loading="lazy"
          />
          <div>
            <h2 id="home-service">운송서비스</h2>
            <ul className="rd-home-service-list">
              {HOME_SERVICES.map((service) => (
                <li key={service.title}>
                  <h3>{service.title}</h3>
                  <p>{service.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="rd-home-section rd-home-materials" aria-labelledby="home-materials">
        <div className="kgcl-container">
          <div className="rd-home-head">
            <h2 id="home-materials">취급물질</h2>
            <p>
              운송 차량에 표시된 유엔번호(UN No.) 기준입니다.{" "}
              <Link href="/products">전체 제품 보기</Link>
            </p>
          </div>
          <ul className="rd-home-un-grid">
            {HOME_MATERIALS.map((material) => (
              <li key={material.un}>
                <strong>{material.un}</strong>
                <span>{material.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="rd-home-section" aria-labelledby="home-safety">
        <div className="kgcl-container">
          <div className="rd-home-head">
            <h2 id="home-safety">보관·안전관리</h2>
            <p>위험물은 울타리로 구분한 옥외저장소에 보관하고, 물질 정보와 취급 수칙을 현장에 게시합니다.</p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="rd-home-safety-img"
            src="/img/home_storage.jpg"
            alt="화기엄금 표지와 안전수칙이 게시된 위험물 옥외저장소"
            width={890}
            height={560}
            loading="lazy"
          />
          <ul className="rd-home-safety-list">
            {HOME_SAFETY.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="rd-home-section rd-home-org" aria-labelledby="home-org">
        <div className="kgcl-container">
          <div className="rd-home-head">
            <h2 id="home-org">조직도</h2>
          </div>
          <div className="rd-home-org-grid">
            {ORGANIZATION.map((division) => (
              <div key={division.name} className="rd-home-org-card">
                <h3>{division.name}</h3>
                <ul>
                  {division.teams.map((team) => (
                    <li key={team}>{team}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
