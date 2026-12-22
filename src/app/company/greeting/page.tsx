import type { Metadata } from "next";
import SubPageLayout from "@/components/layout/SubPageLayout";

export const metadata: Metadata = {
  title: "인사말",
};

export default function GreetingPage() {
  return (
    <SubPageLayout
      pageTitle="인사말"
      activeGroupId="company"
      activeHref="/company/greeting"
    >
      <div className="sub_page sub0101">
        <div className="cont_top_img">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/sub1010_top.jpg" alt="인사말 상단 이미지" />
        </div>
        <div className="sub0101_text_wrap">
          <div className="sub0101_tit">Message From CEO</div>
          <div className="sub0101_txt">
            안녕하십니까?
            <br />
            <p>
              ㈜경기화학물류는 국내 서유화학제품의 판매,유통,수출입을 전문으로 하는 회사입니다. 저희 경기화학물류는 창사이래 꾸준히 최고의 기술과 생산시설을 갖추어 안정적으로 제품을 공급하고 있습니다.
            </p>
            <br />
            일반용제류 및 모노머를 전 문으로 공급하는 회사이며, 창사이래 발전을 거듭하여 취급품목의 다양화를 통해 범용화학제품으로 그 활동 영역을 넓혀가고 있습니다. 앞으로
            <br />
            <strong>
              ㈜경기화학물류는 최고품질의 제품 공급과 서비스를 다하기 위해 최선을 다하겠습니다.
            </strong>
            <br />
            <p>대표 김종심</p>
          </div>
        </div>
      </div>
    </SubPageLayout>
  );
}

