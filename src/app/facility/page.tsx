import type { Metadata } from "next";
import SubPageLayout from "@/components/layout/SubPageLayout";
import { FACILITY_GALLERY, FACILITY_SPECS } from "@/data/facilities";

export const metadata: Metadata = {
  title: "시설현황",
};

export default function FacilityPage() {
  return (
    <SubPageLayout
      pageTitle="시설현황"
      activeGroupId="facility"
      activeHref="/facility"
    >
      <div className="sub_page sub0201">
        <div className="sub0201_tit">
          <h2>시설현황</h2>
        </div>
        <div className="sub0201_hero">
          <div className="sub_cont_bg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/facility_bg.png" alt="시설현황 배경" />
          </div>
          <div className="sub0201_cont_text">
            <ul>
              {FACILITY_SPECS.map((spec) => (
                <li key={spec}>&#8226; {spec}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="sub_bom">
          <ul>
            <li>
              {FACILITY_GALLERY.map((item) => (
                <ul key={item.id}>
                  <li className={`img ${item.id}`} />
                  <li>{item.label}</li>
                </ul>
              ))}
            </li>
          </ul>
        </div>
      </div>
    </SubPageLayout>
  );
}

