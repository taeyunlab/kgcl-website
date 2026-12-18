import type { Metadata } from "next";
import SubPageLayout from "@/components/layout/SubPageLayout";
import PreparingPage from "@/components/common/PreparingPage";

export const metadata: Metadata = {
  title: "회원가입",
};

export default function RegisterPage() {
  return (
    <SubPageLayout
      pageTitle="회원가입"
      activeGroupId="community"
      activeHref="/register"
    >
      <PreparingPage title="회원가입" />
    </SubPageLayout>
  );
}

