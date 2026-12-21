import type { Metadata } from "next";
import SubPageLayout from "@/components/layout/SubPageLayout";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "로그인",
};

export default function LoginPage() {
  return (
    <SubPageLayout
      pageTitle="로그인"
      activeGroupId="member"
      activeHref="/login"
    >
      <LoginForm />
    </SubPageLayout>
  );
}
