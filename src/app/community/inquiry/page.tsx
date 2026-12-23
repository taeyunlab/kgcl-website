import { Suspense } from "react";
import type { Metadata } from "next";
import SubPageLayout from "@/components/layout/SubPageLayout";
import InquiryList from "@/components/community/InquiryList";

export const metadata: Metadata = {
  title: "온라인문의",
};

export default function InquiryPage({ searchParams }: PageProps<"/community/inquiry">) {
  return (
    <SubPageLayout
      pageTitle="온라인문의"
      activeGroupId="community"
      activeHref="/community/inquiry"
    >
      <Suspense fallback={<p className="rd-loading">불러오는 중입니다.</p>}>
        <InquiryList searchParams={searchParams} />
      </Suspense>
    </SubPageLayout>
  );
}
