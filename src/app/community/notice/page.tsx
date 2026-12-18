import type { Metadata } from "next";
import SubPageLayout from "@/components/layout/SubPageLayout";
import NoticeBoard from "@/components/community/NoticeBoard";
import { NOTICES } from "@/data/notices";

export const metadata: Metadata = {
  title: "공지사항",
};

export default function NoticePage() {
  return (
    <SubPageLayout
      pageTitle="공지사항"
      activeGroupId="community"
      activeHref="/community/notice"
    >
      <NoticeBoard notices={NOTICES} />
    </SubPageLayout>
  );
}
