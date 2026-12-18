import type { Metadata } from "next";
import SubPageLayout from "@/components/layout/SubPageLayout";
import PreparingPage from "@/components/common/PreparingPage";

export const metadata: Metadata = {
  title: "로그인",
};

export default function LoginPage() {
  return (
    <SubPageLayout
      pageTitle="로그인"
      activeGroupId="community"
      activeHref="/login"
    >
      <PreparingPage title="로그인" />
    </SubPageLayout>
  );
}

