import type { Metadata } from "next";
import SubPageLayout from "@/components/layout/SubPageLayout";

export const metadata: Metadata = {
  title: "해상수출입",
};

export default function MarineTransportPage() {
  return (
    <SubPageLayout
      pageTitle="해상수출입"
      activeGroupId="transport"
      activeHref="/transport/marine"
    >
      <div className="sub_page sub0302">
        <div className="content">
          <div className="sub0302_cot_top">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/sub_cont_top01.jpg" alt="해상수출입" />
          </div>
          <div className="sub0302_cot_text">
            <ul>
              <li className="line">
                <h2>
                  상황에 따른 다양하고 최적의 경로를 통하여 화물을 운송하는 서비스입니다.
                </h2>
                <ul>
                  <li>
                    해상 운송서비스는 가격면에서 상대적으로 저렴한 해상운송과 신속함을 보장하는 항공운송 서비스의 장점을 살려 상황에 따른 다양하고도 최적의 경로를 통하여 화물을 운송하는 서비스를 제공하고 있습니다.
                  </li>
                </ul>
              </li>
              <li>
                <h2>PCL화물 예약서비스</h2>
                <ul>
                  <li>
                    수출화물의 경우 언제든지 고객 여러분들께서 지역별로 원하시는 날짜에 항시 예약을 받고 있습니다. 예약은 전화예약 또는 인터넷상으로 가능하며 이메일은 항시 열려있습니다. 수입화물의 경우 화물의 발주가 나가는 동시에 화물의 준비사항 및 현지의 스케줄을 신속하게 알려드리고 있으며 CUSTOMER관리팀에서 항시 현지의 사정 및 준비사항을 수시로 확인하여 드리고 있습니다. 또한 정기적인 수출입 스케줄을 제공하므로 고객께서는 현장의 스케줄을 보시며 선택하여 예약을 하실 수 있습니다.
                  </li>
                </ul>
              </li>
              <li>
                <h2>LCL CONSOL 서비스</h2>
                <ul>
                  <li>
                    중국화물의 경우 한국 출발 중국도착의 화물을 매주 CONSOL 하고 있습니다. LCL COLSOL을 직접 처리 하므로 보다 나은 경쟁력 있는 가격을 고객 여러분께 되돌려 드리고 있습니다.
                  </li>
                </ul>
              </li>
              <li>
                <h2>SEA&amp;AIR화물연계 서비스</h2>
                <ul>
                  <li>
                    중국출발 한국을 경유하며 미주, 유럽 등지로 수출되는 SEA&amp;AIR를 취급하고 있습니다.
                  </li>
                </ul>
              </li>
              <li>
                <h2>삼국간 운송서비스</h2>
              </li>
              <li>
                <h2>이사화물 및 개인화물 운송서비스</h2>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </SubPageLayout>
  );
}

