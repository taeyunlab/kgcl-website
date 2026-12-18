import type { Metadata } from "next";
import SubPageLayout from "@/components/layout/SubPageLayout";
import KakaoRoughmap from "@/components/maps/KakaoRoughmap";
import { COMPANY_INFO } from "@/data/company";

export const metadata: Metadata = {
  title: "찾아오시는길",
};

export default function LocationPage() {
  return (
    <SubPageLayout
      pageTitle="찾아오시는길"
      activeGroupId="company"
      activeHref="/company/location"
    >
      <div className="sub_page sub0107">
        <KakaoRoughmap />

        <div className="map_info">
          <div className="map_tit">{COMPANY_INFO.name} 찾아오시는길</div>

          <div className="map_txt">
            <div className="left">
              <div>
                <b>Phone</b>
                <span>{COMPANY_INFO.phone}</span>
              </div>
              <div>
                <b>Mobile</b>
                <span>{COMPANY_INFO.locationMobile}</span>
              </div>
              <div>
                <b className="bl">Address</b>
                <span>{COMPANY_INFO.addressShort}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SubPageLayout>
  );
}

