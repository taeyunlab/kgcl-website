import { Suspense } from "react";
import type { Metadata } from "next";
import SubPageLayout from "@/components/layout/SubPageLayout";
import NoticeBoard from "@/components/community/NoticeBoard";
import { getNotices } from "@/data/notices";

export const metadata: Metadata = {
  title: "공지사항",
};

async function Notices() {
  return <NoticeBoard notices={await getNotices()} />;
}

export default function NoticePage() {
  return (
    <SubPageLayout
      pageTitle="공지사항"
      activeGroupId="community"
      activeHref="/community/notice"
    >
      <Suspense fallback={<p className="rd-loading">불러오는 중입니다.</p>}>
        <Notices />
      </Suspense>
    </SubPageLayout>
  );
}
