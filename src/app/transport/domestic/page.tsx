import type { Metadata } from "next";
import SubPageLayout from "@/components/layout/SubPageLayout";

export const metadata: Metadata = {
  title: "국내화물운송",
};

export default function DomesticTransportPage() {
  return (
    <SubPageLayout
      pageTitle="국내화물운송"
      activeGroupId="transport"
      activeHref="/transport/domestic"
    >
      <div className="sub_page sub0301">
        <div className="content">
          <div className="cont01">
            <ul>
              <li>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/img/de_01.jpg" alt="기업화물" />
              </li>
              <li>
                <h2>기업화물</h2>
                &#8226; 일정화물을 정기적으로 운송하거나 혹은 비정기적 운송이나 그 화물의 발생 연도수가 높은 경우 당사와 결제방법 및 시기, 운송수단 방법 등을 협의하신 후 계약하실 수 있습니다.
                <br />
                <span>
                  &#8226; 기업화물의 경우 일반화물에 비해 저렴한 운송이므로 화물을 운송하실 수 있는 장점이 있으며 현제 건설업체, 유통업체 및 제조사의 상품납품 등에서 적극 활용되고 있습니다.
                </span>
              </li>
            </ul>
          </div>
          <div className="cont02">
            <ul>
              <li>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/img/de_02.jpg" alt="일반화물" />
              </li>
              <li>
                <h2>일반화물</h2>
                &#8226; 비정기적이며 월간 화물운송량이 많지 않은 기업, 소규모 사업장 혹은 개인이 이용하시기에 적합한 운송형테 입니다. 운송단가는 건당 거리와 필요로 하시는 차량의 중량을 적용하여 계산되며 대략의 견적은 운임표 (서울, 경기, 전국)로 확인 하실 수 있습니다.
              </li>
            </ul>
          </div>
          <div className="cont03">
            <ul>
              <li>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/img/de_03.jpg" alt="일반이사" />
              </li>
              <li>
                <h2>일반이사</h2>
                &#8226; 개인이나 사무실의 이전 및 이사에 적합한 방식으로 동일한 도시뿐만이 아니라 타 도시의 이사에 있어서도 효율적으로 이동할 수 있는 운송형태입니다.
                <br />
                <span>
                  &#8226; 운송단가는 건당 거리와 필요로 하시는 챠량의 중량을 적용하여 계산되며 견적은 운임표 메뉴를 참조하시면 쉽게 확인하실 수 있습니다.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </SubPageLayout>
  );
}

