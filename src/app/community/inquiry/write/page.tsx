import { Suspense } from "react";
import type { Metadata } from "next";
import SubPageLayout from "@/components/layout/SubPageLayout";
import InquiryForm from "@/components/community/InquiryForm";
import { getSessionMember } from "@/lib/session";

export const metadata: Metadata = {
  title: "온라인문의 작성",
};

async function WriteForm() {
  const member = await getSessionMember();
  return (
    <InquiryForm
      member={member && { nickname: member.nickname || member.name, email: member.email }}
      turnstileSiteKey={process.env.TURNSTILE_SITE_KEY ?? ""}
    />
  );
}

export default function InquiryWritePage() {
  return (
    <SubPageLayout
      pageTitle="온라인문의"
      activeGroupId="community"
      activeHref="/community/inquiry"
    >
      <Suspense fallback={<p className="rd-loading">불러오는 중입니다.</p>}>
        <WriteForm />
      </Suspense>
    </SubPageLayout>
  );
}
